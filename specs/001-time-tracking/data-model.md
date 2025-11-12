# Data Model: Time Tracking System

**Phase**: Phase 1 (Design)
**Date**: 2025-11-12
**Feature**: 001-time-tracking

## Entity Relationships

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  EMPLOYEES                    MACHINES                      │
│  ├─ id (PK)                   ├─ id (PK)                   │
│  ├─ name                       ├─ name (UNIQUE)             │
│  ├─ badge_number              ├─ description               │
│  ├─ role                       └─ timestamps                │
│  ├─ department                                              │
│  └─ active_status                                           │
│                                                             │
│              ↓ (1:M)              ↓ (1:M)                   │
│        ┌────────────────────────────────┐                   │
│        │                                │                   │
│        │     TIME_ENTRIES (FK refs)     │                   │
│        │     ├─ id (PK)                 │                   │
│        │     ├─ employee_id (FK)        │                   │
│        │     ├─ machine_id (FK)         │                   │
│        │     ├─ work_order_id (FK)      │                   │
│        │     ├─ operation_id (FK, NULL) │                   │
│        │     ├─ start_time              │                   │
│        │     ├─ end_time                │                   │
│        │     ├─ elapsed_time_seconds    │                   │
│        │     └─ timestamps              │                   │
│        │                                │                   │
│        └────────────────────────────────┘                   │
│              ↑                    ↑                          │
│          (1:M)              (1:M, nullable)                 │
│                                                             │
│  WORK_ORDERS         OPERATIONS                            │
│  ├─ id (PK)          ├─ id (PK)                            │
│  ├─ customer_name    ├─ work_order_id (FK)                 │
│  ├─ project_desc     ├─ name                               │
│  ├─ status           ├─ sequence_number                    │
│  └─ timestamps       ├─ estimated_duration_minutes         │
│                      └─ timestamps                         │
│                      (UNIQUE: work_order_id + sequence)    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Entity Definitions

### 1. Employee

**Purpose**: Represents an operator who tracks time.

**Fields**:
- `id` (TEXT, PRIMARY KEY): Unique identifier (UUID v4)
- `name` (TEXT, NOT NULL): Full name or display name
- `badge_number` (TEXT, UNIQUE, NOT NULL): Badge ID for quick lookup
- `role` (TEXT, OPTIONAL): Job title (e.g., "Senior Operator", "Trainee")
- `department` (TEXT, OPTIONAL): Department assignment (e.g., "CNC", "Assembly")
- `active_status` (INTEGER, DEFAULT 1): 1=active, 0=inactive (soft delete)
- `created_date` (TEXT, DEFAULT NOW): ISO timestamp
- `last_updated` (TEXT, DEFAULT NOW): ISO timestamp

**Validation Rules**:
- name: 1-100 characters, non-empty
- badge_number: 1-20 characters, alphanumeric + underscore/dash
- role, department: 0-50 characters or null
- active_status: 0 or 1

**State Transitions**:
- New employee created in active state (1)
- Admin can toggle active_status (0 = inactive; appears grayed in UI)
- Inactive employees: Cannot log in; past time entries preserved

**Relationships**:
- time_entries: 1 Employee → many TimeEntries

---

### 2. Machine

**Purpose**: Represents a physical resource where work is performed.

**Fields**:
- `id` (TEXT, PRIMARY KEY): Unique identifier (UUID v4 or manual ID)
- `name` (TEXT, NOT NULL, UNIQUE): Machine name/identifier (e.g., "CNC-001", "Lathe-02")
- `description` (TEXT, OPTIONAL): Machine specifications or location
- `created_date` (TEXT, DEFAULT NOW): ISO timestamp
- `last_updated` (TEXT, DEFAULT NOW): ISO timestamp

**Validation Rules**:
- name: 1-50 characters, unique, non-empty
- description: 0-200 characters or null

**State Transitions**:
- Created in active state
- No soft-delete: machine ID linked to time entries; deletion prevented by FK constraint

**Relationships**:
- time_entries: 1 Machine → many TimeEntries

---

### 3. Work Order (OS - Ordem de Serviço)

**Purpose**: Represents a customer project or job that groups operations.

**Fields**:
- `id` (TEXT, PRIMARY KEY): Unique identifier (e.g., "OS-2025-001")
- `customer_name` (TEXT, NOT NULL): Customer or project name
- `project_description` (TEXT, OPTIONAL): Work order scope or notes
- `status` (TEXT, DEFAULT 'active'): 'active' | 'paused' | 'completed'
- `created_date` (TEXT, DEFAULT NOW): ISO timestamp
- `completion_date` (TEXT, OPTIONAL): ISO timestamp when marked complete
- `last_updated` (TEXT, DEFAULT NOW): ISO timestamp

**Validation Rules**:
- id: 1-20 characters, unique, non-empty
- customer_name: 1-100 characters, non-empty
- project_description: 0-500 characters or null
- status: one of ['active', 'paused', 'completed']
- completion_date: ISO timestamp or null

**State Transitions**:
- Created in 'active' state
- Admin can change to 'paused' (temporarily halt work)
- Admin can mark 'completed' with completion_date
- Time entries can reference active or paused work orders (allows historical entries)

**Relationships**:
- operations: 1 WorkOrder → many Operations (1:M)
- time_entries: 1 WorkOrder → many TimeEntries (1:M)

---

### 4. Operation

**Purpose**: Represents a discrete task within a Work Order.

**Fields**:
- `id` (TEXT, PRIMARY KEY): Unique identifier (UUID v4)
- `work_order_id` (TEXT, NOT NULL, FK): Reference to parent Work Order
- `name` (TEXT, NOT NULL): Operation name (e.g., "Drilling", "Assembly", "Quality Check")
- `sequence_number` (INTEGER, NOT NULL): Order within the Work Order (1, 2, 3, ...)
- `estimated_duration_minutes` (INTEGER, OPTIONAL): Expected time in minutes
- `description` (TEXT, OPTIONAL): Detailed work description
- `created_date` (TEXT, DEFAULT NOW): ISO timestamp
- `last_updated` (TEXT, DEFAULT NOW): ISO timestamp

**Validation Rules**:
- work_order_id: must reference existing WorkOrder (FK constraint)
- name: 1-100 characters, non-empty
- sequence_number: positive integer ≥ 1
- estimated_duration_minutes: positive integer or null
- description: 0-500 characters or null
- Constraint: (work_order_id, sequence_number) is UNIQUE

**State Transitions**:
- Created when admin adds operation to Work Order
- Sequence immutable (delete and recreate if reordering needed)
- Deletion: SET NULL in time_entries (allows referential integrity)

**Relationships**:
- work_order: many Operations → 1 WorkOrder (FK)
- time_entries: 1 Operation → many TimeEntries (1:M, nullable)

---

### 5. Time Entry

**Purpose**: Represents a tracked work session linking operator, machine, work order, and operation.

**Fields**:
- `id` (TEXT, PRIMARY KEY): Unique identifier (UUID v4)
- `employee_id` (TEXT, NOT NULL, FK): Reference to operator
- `machine_id` (TEXT, NOT NULL, FK): Reference to machine
- `work_order_id` (TEXT, NOT NULL, FK): Reference to Work Order
- `operation_id` (TEXT, NULLABLE, FK): Reference to Operation (null if not selected)
- `start_time` (TEXT, NOT NULL): ISO timestamp when tracking started
- `end_time` (TEXT, NULLABLE): ISO timestamp when tracking stopped (null if active)
- `elapsed_time_seconds` (INTEGER, NULLABLE): Total seconds tracked (null if active)
- `created_timestamp` (TEXT, DEFAULT NOW): ISO timestamp when record created
- `notes` (TEXT, OPTIONAL): Operator notes or comments

**Validation Rules**:
- employee_id: must reference active Employee (FK constraint)
- machine_id: must reference Machine (FK constraint)
- work_order_id: must reference WorkOrder (FK constraint)
- operation_id: optional; if provided, must reference Operation for same work_order
- start_time: ISO timestamp, required, ≤ end_time
- end_time: ISO timestamp, optional (null = active timer)
- elapsed_time_seconds: positive integer or null; if populated, must equal (end_time - start_time) in seconds
- notes: 0-500 characters or null

**State Transitions**:
- Created in "active" state: start_time set, end_time & elapsed_time null
- Paused: remains in-memory in TimerService; database unchanged
- Stopped: end_time & elapsed_time calculated and saved (immutable post-save)
- No edit after save: audit trail preservation (MUST NOT modify past entries)

**Relationships**:
- employee: many TimeEntries → 1 Employee (FK)
- machine: many TimeEntries → 1 Machine (FK)
- work_order: many TimeEntries → 1 WorkOrder (FK)
- operation: many TimeEntries → 1 Operation (1:M, nullable)

---

## Indexes (Performance)

```sql
CREATE INDEX idx_time_entries_employee ON time_entries(employee_id);
CREATE INDEX idx_time_entries_machine ON time_entries(machine_id);
CREATE INDEX idx_time_entries_workorder ON time_entries(work_order_id);
CREATE INDEX idx_time_entries_operation ON time_entries(operation_id);
CREATE INDEX idx_time_entries_start_time ON time_entries(start_time);
CREATE INDEX idx_operations_workorder ON operations(work_order_id);
```

**Rationale**:
- Employee/machine/workorder indexes: Speed up time entry filtering and CRUD
- Start_time index: Enable date-range queries for reports
- operations.work_order_id index: Fast operation lookup when populating dropdowns

---

## Query Patterns

### Dropdown Populations (Admin & Operator)

```javascript
// Get all active machines (on page load, cache in memory)
SELECT * FROM machines ORDER BY name ASC;

// Get all active employees
SELECT * FROM employees WHERE active_status = 1 ORDER BY name ASC;

// Get all active work orders
SELECT * FROM work_orders WHERE status IN ('active', 'paused') ORDER BY id ASC;

// Get operations for a specific work order (when user selects WO)
SELECT * FROM operations 
WHERE work_order_id = ? 
ORDER BY sequence_number ASC;
```

### Time Entry Queries

```javascript
// Get today's time entries for an operator
SELECT * FROM time_entries 
WHERE employee_id = ? AND date(start_time) = date('now')
ORDER BY start_time DESC;

// Get total hours worked by operator (last 30 days)
SELECT SUM(elapsed_time_seconds) / 3600.0 as total_hours
FROM time_entries 
WHERE employee_id = ? AND date(start_time) >= date('now', '-30 days');

// Get active timers (end_time IS NULL)
SELECT * FROM time_entries 
WHERE end_time IS NULL 
ORDER BY start_time DESC;
```

---

## Referential Integrity

### Constraints Applied

**Employee**:
- time_entries.employee_id → employees.id: ON DELETE RESTRICT
  - Prevents deletion of employee with time entries
  - Admin must mark employee as inactive instead

**Machine**:
- time_entries.machine_id → machines.id: ON DELETE RESTRICT
  - Prevents deletion of machine with time entries

**Work Order**:
- operations.work_order_id → work_orders.id: ON DELETE RESTRICT
  - Prevents deletion of work order with operations
  
- time_entries.work_order_id → work_orders.id: ON DELETE RESTRICT
  - Prevents deletion of work order with time entries

**Operation**:
- time_entries.operation_id → operations.id: ON DELETE SET NULL
  - Allows deletion of operation; time entries retain reference data but operation becomes null
  - Preserves audit trail; allows operation cleanup without losing history

---

## Migration Strategy (Post-MVP)

If schema changes needed (new fields, new entities):

1. **Version tracking**: Add schema_version table
   ```sql
   CREATE TABLE schema_versions (
     version INTEGER PRIMARY KEY,
     applied_date TEXT DEFAULT (datetime('now')),
     description TEXT
   );
   ```

2. **Migration script**: Executed on app startup
   ```javascript
   async migrateSchema(currentVersion, targetVersion) {
     for (let v = currentVersion + 1; v <= targetVersion; v++) {
       const migration = await loadMigration(v);
       await db.exec(migration.sql);
       await db.insert('schema_versions', { version: v, description: migration.description });
     }
   }
   ```

3. **Backwards compatibility**: Older app versions gracefully downgrade (read-only mode) if schema newer

---

## Design Notes

### Why No Soft-Delete for Machines/Operations?
- Machines and operations can change; tracking which version was used adds complexity
- Solution: RESTRICT FK constraint prevents deletion of in-use items
- Machines/operations are metadata; not sensitive to historical accuracy like employee records

### Why Immutable Time Entries?
- Audit trail: Operator never knowingly commits fraud
- Simplicity: No edit/delete endpoints needed
- Compliance: Total hours tracked are source-of-truth

### Why Nullable operation_id?
- P3 feature (not MVP): Operations optional for first release
- Allows time tracking at Work Order level without operations configured
- Future: Require operation_id when operations exist for a work order (validation logic)

---

## Entity Lifecycle Example: Happy Path

```
1. Admin creates Machine "CNC-001"
   → machines.insert(id, "CNC-001", null)

2. Admin creates Employee "João Silva", badge "E001"
   → employees.insert(id, "João Silva", "E001", null, null, 1)

3. Admin creates Work Order "OS-2025-001", customer "ACME"
   → work_orders.insert(id, "OS-2025-001", "ACME", null, 'active')

4. Admin creates Operation "Drilling", sequence 1
   → operations.insert(id, "OS-2025-001", "Drilling", 1)

5. Operator João logs in; selects CNC-001 machine
   → UI populates work order dropdown with OS-2025-001

6. Operator selects OS-2025-001
   → UI populates operation dropdown with "Drilling"

7. Operator selects "Drilling" and clicks Play
   → timer-service.start()
   → TimerService records Date.now() as reference

8. Operator waits 30 minutes, clicks Stop
   → timer-service.stop() returns { start, end, elapsed: 1800 }
   → time_entries.insert(id, "João", "CNC-001", "OS-2025-001", "Drilling", start, end, 1800)

9. Time entry saved successfully; UI shows confirmation
   → Operator can select new work order and repeat
```

---

## Testing Strategy for Data Model

**Unit Tests** (tests/unit/):
- Entity validation functions (badge_number format, status enum values)
- Query result mapping (SQLite row → Entity object)

**Integration Tests** (tests/integration/):
- CRUD operations per entity (create, read, update, delete)
- Referential integrity (FK constraints)
- Unique constraints (machine name, badge number)
- Soft-delete logic (active_status toggle)

**Contract Tests** (tests/contract/):
- Schema validation: All tables/indexes exist
- Schema evolution: Future migrations compatibility

---

**Next**: API contracts and quick-start guide in Phase 1 completion.
