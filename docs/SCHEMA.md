# Database Schema Documentation

## Entity Relationship Diagram (ERD)

```
┌──────────────────────────┐
│      Employee           │
├──────────────────────────┤
│ id (PK)                  │
│ name                     │
│ badge_number (UNIQUE)    │
│ role                     │
│ department               │
│ active_status            │
│ created_at               │
│ updated_at               │
└──────────────────────────┘
          │
          │ (1..N)
          │
          └──────────┐
                     │ (FK)
                     ▼
         ┌──────────────────────────┐
         │     TimeEntry           │
         ├──────────────────────────┤
         │ id (PK)                  │
         │ employee_id (FK)         │
         │ machine_id (FK)          │
         │ work_order_id (FK)       │
         │ operation_id (FK)        │
         │ start_time               │
         │ end_time                 │
         │ elapsed_time_seconds     │
         │ created_at (immutable)   │
         └──────────────────────────┘
          ▲          ▲          ▲
          │          │          │
     (FK) │     (FK) │     (FK) │
          │          │          │
┌─────────┴───┐  ┌──┴────────┬─┴──────────┐
│   Machine   │  │ WorkOrder │ Operation  │
├─────────────┤  ├───────────┤────────────┤
│ id (PK)     │  │ id (PK)   │ id (PK)    │
│ name (UNIQ) │  │ customer  │ name       │
│ description │  │ _name     │ sequence_# │
│ active_stat │  │ description           
│ created_at  │  │ status    │ estimated  │
│ updated_at  │  │ (enum)    │ duration   │
└─────────────┘  │ created_at│ description
                 │ updated_at│ work_order_│
                 └───────────┤ id (FK)    │
                             │ created_at │
                             └────────────┘
```

---

## Data Dictionary

### Entity: Employee

**Purpose**: Track individual workers who perform time tracking

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | TEXT | PRIMARY KEY | Format: `emp-XXXXXXXX` (UUID prefix) |
| name | TEXT | NOT NULL | Employee full name, max 100 chars |
| badge_number | TEXT | NOT NULL, UNIQUE | Unique badge identifier, 3-10 alphanumeric chars |
| role | TEXT | | Job title (optional), max 50 chars |
| department | TEXT | | Department name (optional), max 50 chars |
| active_status | INTEGER | NOT NULL, CHECK (0 or 1) | 1=active, 0=inactive (soft-delete) |
| created_at | TEXT | NOT NULL | ISO 8601 timestamp, set on creation |
| updated_at | TEXT | NOT NULL | ISO 8601 timestamp, updated on each change |

**Indexes**:
```sql
CREATE INDEX idx_employee_badge ON Employee(badge_number);
CREATE INDEX idx_employee_active ON Employee(active_status);
```

**Example**:
```
id: 'emp-1a2b3c4d'
name: 'João Silva'
badge_number: 'E001'
role: 'CNC Operator'
department: 'Manufacturing'
active_status: 1
created_at: '2025-11-12T10:30:00Z'
updated_at: '2025-11-12T10:30:00Z'
```

---

### Entity: Machine

**Purpose**: Track physical equipment/resources used for work

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | TEXT | PRIMARY KEY | Format: `cnc-XXXXXXXX` (UUID prefix) |
| name | TEXT | NOT NULL, UNIQUE | Machine identifier (e.g., "CNC-5"), max 50 chars |
| description | TEXT | | Purpose/specs (optional), max 200 chars |
| active_status | INTEGER | NOT NULL, CHECK (0 or 1) | 1=active, 0=inactive |
| created_at | TEXT | NOT NULL | ISO 8601 timestamp |
| updated_at | TEXT | NOT NULL | ISO 8601 timestamp |

**Indexes**:
```sql
CREATE INDEX idx_machine_name ON Machine(name);
CREATE INDEX idx_machine_active ON Machine(active_status);
```

**Example**:
```
id: 'cnc-5e6f7g8h'
name: 'CNC-5'
description: '5-axis CNC, max workpiece 10x10 inches'
active_status: 1
created_at: '2025-11-12T09:00:00Z'
updated_at: '2025-11-12T09:00:00Z'
```

---

### Entity: WorkOrder

**Purpose**: Group operations/tasks for a customer/project

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | TEXT | PRIMARY KEY | Format: `wo-XXXXXXXX` (UUID prefix) |
| customer_name | TEXT | NOT NULL | Who is the work for?, max 100 chars |
| description | TEXT | | Project details (optional), max 500 chars |
| status | TEXT | NOT NULL, CHECK (enum) | 'active' \| 'paused' \| 'completed' |
| created_at | TEXT | NOT NULL | ISO 8601 timestamp |
| updated_at | TEXT | NOT NULL | ISO 8601 timestamp |

**Indexes**:
```sql
CREATE INDEX idx_workorder_status ON WorkOrder(status);
CREATE INDEX idx_workorder_created ON WorkOrder(created_at);
```

**Status Transitions**:
- `active` → `paused`: Temporary hold
- `paused` → `active`: Resume
- `active` → `completed`: Mark finished
- `completed` → `active`: Restart if needed

**Example**:
```
id: 'wo-9i0j1k2l'
customer_name: 'ACME Corporation'
description: 'Rush batch of 100 widgets'
status: 'active'
created_at: '2025-11-11T14:00:00Z'
updated_at: '2025-11-12T10:30:00Z'
```

---

### Entity: Operation

**Purpose**: Break down work orders into specific tasks

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | TEXT | PRIMARY KEY | Format: `op-XXXXXXXX` (UUID prefix) |
| work_order_id | TEXT | NOT NULL, FK→WorkOrder | Which work order? |
| name | TEXT | NOT NULL | Task name (e.g., "Drilling"), max 100 chars |
| sequence_number | INTEGER | NOT NULL | Order within WO (1, 2, 3...) |
| estimated_duration_minutes | INTEGER | | Estimated time to complete (optional) |
| description | TEXT | | Task details (optional), max 200 chars |
| created_at | TEXT | NOT NULL | ISO 8601 timestamp |
| updated_at | TEXT | NOT NULL | ISO 8601 timestamp |

**Constraints**:
```sql
UNIQUE (work_order_id, sequence_number)  -- Same WO can't have two seq #1
FOREIGN KEY (work_order_id) REFERENCES WorkOrder(id) ON DELETE CASCADE
```

**Indexes**:
```sql
CREATE INDEX idx_operation_workorder ON Operation(work_order_id);
CREATE INDEX idx_operation_sequence ON Operation(work_order_id, sequence_number);
```

**Example**:
```
id: 'op-3m4n5o6p'
work_order_id: 'wo-9i0j1k2l'
name: 'Drilling'
sequence_number: 1
estimated_duration_minutes: 120
description: 'Drill 10mm holes every 5cm'
created_at: '2025-11-11T15:30:00Z'
updated_at: '2025-11-11T15:30:00Z'
```

---

### Entity: TimeEntry

**Purpose**: Immutable audit trail of work performed

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | TEXT | PRIMARY KEY | Format: `te-XXXXXXXX` (UUID prefix) |
| employee_id | TEXT | NOT NULL, FK→Employee | Who worked? |
| machine_id | TEXT | NOT NULL, FK→Machine | What machine? |
| work_order_id | TEXT | NOT NULL, FK→WorkOrder | For what work order? |
| operation_id | TEXT | NOT NULL, FK→Operation | Which operation? |
| start_time | TEXT | NOT NULL | ISO 8601 timestamp when timer started |
| end_time | TEXT | NOT NULL | ISO 8601 timestamp when timer stopped |
| elapsed_time_seconds | INTEGER | NOT NULL | Total seconds worked (end_time - start_time) |
| created_at | TEXT | NOT NULL | ISO 8601 timestamp (immutable audit field) |

**Constraints**:
```sql
-- Immutable: Once created, never modified
-- All foreign keys required (NOT NULL)
FOREIGN KEY (employee_id) REFERENCES Employee(id) ON DELETE RESTRICT
FOREIGN KEY (machine_id) REFERENCES Machine(id) ON DELETE RESTRICT
FOREIGN KEY (work_order_id) REFERENCES WorkOrder(id) ON DELETE RESTRICT
FOREIGN KEY (operation_id) REFERENCES Operation(id) ON DELETE RESTRICT
```

**Indexes**:
```sql
CREATE INDEX idx_timeentry_employee ON TimeEntry(employee_id);
CREATE INDEX idx_timeentry_machine ON TimeEntry(machine_id);
CREATE INDEX idx_timeentry_workorder ON TimeEntry(work_order_id);
CREATE INDEX idx_timeentry_operation ON TimeEntry(operation_id);
CREATE INDEX idx_timeentry_created ON TimeEntry(created_at);
CREATE INDEX idx_timeentry_date ON TimeEntry(DATE(start_time));
```

**Example**:
```
id: 'te-7q8r9s0t'
employee_id: 'emp-1a2b3c4d'
machine_id: 'cnc-5e6f7g8h'
work_order_id: 'wo-9i0j1k2l'
operation_id: 'op-3m4n5o6p'
start_time: '2025-11-12T10:30:00Z'
end_time: '2025-11-12T11:35:00Z'
elapsed_time_seconds: 3900
created_at: '2025-11-12T11:35:00Z'
```

---

## SQL Schema

```sql
-- Employee Table
CREATE TABLE Employee (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  badge_number TEXT NOT NULL UNIQUE,
  role TEXT,
  department TEXT,
  active_status INTEGER NOT NULL CHECK (active_status IN (0, 1)) DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX idx_employee_badge ON Employee(badge_number);
CREATE INDEX idx_employee_active ON Employee(active_status);

-- Machine Table
CREATE TABLE Machine (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  active_status INTEGER NOT NULL CHECK (active_status IN (0, 1)) DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX idx_machine_name ON Machine(name);
CREATE INDEX idx_machine_active ON Machine(active_status);

-- WorkOrder Table
CREATE TABLE WorkOrder (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL CHECK (status IN ('active', 'paused', 'completed')) DEFAULT 'active',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX idx_workorder_status ON WorkOrder(status);
CREATE INDEX idx_workorder_created ON WorkOrder(created_at);

-- Operation Table
CREATE TABLE Operation (
  id TEXT PRIMARY KEY,
  work_order_id TEXT NOT NULL,
  name TEXT NOT NULL,
  sequence_number INTEGER NOT NULL,
  estimated_duration_minutes INTEGER,
  description TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (work_order_id) REFERENCES WorkOrder(id) ON DELETE CASCADE,
  UNIQUE (work_order_id, sequence_number)
);

CREATE INDEX idx_operation_workorder ON Operation(work_order_id);
CREATE INDEX idx_operation_sequence ON Operation(work_order_id, sequence_number);

-- TimeEntry Table (Immutable Audit Trail)
CREATE TABLE TimeEntry (
  id TEXT PRIMARY KEY,
  employee_id TEXT NOT NULL,
  machine_id TEXT NOT NULL,
  work_order_id TEXT NOT NULL,
  operation_id TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  elapsed_time_seconds INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (employee_id) REFERENCES Employee(id) ON DELETE RESTRICT,
  FOREIGN KEY (machine_id) REFERENCES Machine(id) ON DELETE RESTRICT,
  FOREIGN KEY (work_order_id) REFERENCES WorkOrder(id) ON DELETE RESTRICT,
  FOREIGN KEY (operation_id) REFERENCES Operation(id) ON DELETE RESTRICT
);

CREATE INDEX idx_timeentry_employee ON TimeEntry(employee_id);
CREATE INDEX idx_timeentry_machine ON TimeEntry(machine_id);
CREATE INDEX idx_timeentry_workorder ON TimeEntry(work_order_id);
CREATE INDEX idx_timeentry_operation ON TimeEntry(operation_id);
CREATE INDEX idx_timeentry_created ON TimeEntry(created_at);
CREATE INDEX idx_timeentry_date ON TimeEntry(DATE(start_time));
```

---

## Query Examples

### Operators

**Get all active machines**:
```sql
SELECT * FROM Machine 
WHERE active_status = 1
ORDER BY name;
```

**Get all active work orders**:
```sql
SELECT * FROM WorkOrder 
WHERE status = 'active'
ORDER BY created_at DESC;
```

**Get operations for a specific work order (sorted by sequence)**:
```sql
SELECT * FROM Operation 
WHERE work_order_id = 'wo-9i0j1k2l'
ORDER BY sequence_number;
```

### Administrators

**Get employee by badge**:
```sql
SELECT * FROM Employee 
WHERE badge_number = 'E001';
```

**Get all active employees**:
```sql
SELECT * FROM Employee 
WHERE active_status = 1
ORDER BY name;
```

**Get all time entries for an employee (today)**:
```sql
SELECT * FROM TimeEntry 
WHERE employee_id = 'emp-1a2b3c4d'
  AND DATE(start_time) = DATE('now')
ORDER BY start_time;
```

**Get total hours per employee (this week)**:
```sql
SELECT 
  e.name,
  SUM(t.elapsed_time_seconds) / 3600.0 as total_hours
FROM TimeEntry t
JOIN Employee e ON t.employee_id = e.id
WHERE DATE(t.start_time) >= DATE('now', '-7 days')
GROUP BY t.employee_id
ORDER BY total_hours DESC;
```

**Get work order progress (time logged vs estimated)**:
```sql
SELECT 
  wo.customer_name,
  wo.status,
  SUM(op.estimated_duration_minutes) as estimated_minutes,
  SUM(t.elapsed_time_seconds) / 60.0 as actual_minutes,
  COUNT(DISTINCT t.id) as entries
FROM WorkOrder wo
LEFT JOIN Operation op ON wo.id = op.work_order_id
LEFT JOIN TimeEntry t ON op.id = t.operation_id
WHERE wo.id = 'wo-9i0j1k2l'
GROUP BY wo.id;
```

**Get machine utilization (hours used per machine)**:
```sql
SELECT 
  m.name,
  COUNT(t.id) as time_entries,
  SUM(t.elapsed_time_seconds) / 3600.0 as total_hours
FROM Machine m
LEFT JOIN TimeEntry t ON m.id = t.machine_id
WHERE t.created_at >= DATE('now', '-30 days')
GROUP BY m.id
ORDER BY total_hours DESC;
```

---

## Data Lifecycle Examples

### Example 1: Complete Time Tracking Workflow

**Day 1 - Setup**:
```sql
-- Admin creates employee
INSERT INTO Employee VALUES (
  'emp-1a2b3c4d', 'João Silva', 'E001', 'CNC Operator', 'Manufacturing', 
  1, '2025-11-11T08:00:00Z', '2025-11-11T08:00:00Z'
);

-- Admin creates machines
INSERT INTO Machine VALUES (
  'cnc-5e6f7g8h', 'CNC-5', '5-axis CNC machine', 1,
  '2025-11-11T08:30:00Z', '2025-11-11T08:30:00Z'
);

-- Admin creates work order
INSERT INTO WorkOrder VALUES (
  'wo-9i0j1k2l', 'ACME Corp', 'Batch of 100 widgets', 'active',
  '2025-11-11T09:00:00Z', '2025-11-11T09:00:00Z'
);

-- Admin creates operations
INSERT INTO Operation VALUES (
  'op-3m4n5o6p', 'wo-9i0j1k2l', 'Drilling', 1, 120, 'Drill holes',
  '2025-11-11T09:30:00Z', '2025-11-11T09:30:00Z'
);
```

**Day 2 - Operator works**:
```sql
-- Operator logs time
INSERT INTO TimeEntry VALUES (
  'te-7q8r9s0t', 'emp-1a2b3c4d', 'cnc-5e6f7g8h', 'wo-9i0j1k2l', 'op-3m4n5o6p',
  '2025-11-12T10:30:00Z', '2025-11-12T11:35:00Z', 3900,
  '2025-11-12T11:35:00Z'
);
-- Result: 65 minutes logged
```

### Example 2: Soft-Delete Employee

**Before**:
```sql
SELECT * FROM Employee WHERE badge_number = 'E001';
-- Result: John Doe with active_status = 1
```

**Admin deactivates employee**:
```sql
UPDATE Employee 
SET active_status = 0, updated_at = '2025-11-12T15:00:00Z'
WHERE id = 'emp-1a2b3c4d';
```

**After**:
```sql
-- Employee hidden from operator queries
SELECT * FROM Employee WHERE active_status = 1 AND badge_number = 'E001';
-- Result: (no rows)

-- But historical data preserved
SELECT * FROM Employee WHERE badge_number = 'E001';
-- Result: John Doe with active_status = 0

SELECT COUNT(*) FROM TimeEntry WHERE employee_id = 'emp-1a2b3c4d';
-- Result: 47 (all historical entries preserved)
```

---

## Performance Considerations

| Query Type | Performance Target | Optimization |
|-----------|------------------|----------------|
| Get all active machines | <50ms | Index on active_status |
| Get operations for WO | <50ms | Index on work_order_id + sequence |
| Search employee by badge | <30ms | Index on badge_number (UNIQUE) |
| Get today's time entries | <100ms | Index on start_time DATE |
| Sum hours by employee | <200ms | Aggregate on indexed columns |
| Machine utilization report | <300ms | Batch query with JOINs on indexes |

All queries should complete in **<100ms** on typical modern hardware with 1000+ time entries.

---

**Last Updated**: November 12, 2025  
**Version**: 1.0.0
