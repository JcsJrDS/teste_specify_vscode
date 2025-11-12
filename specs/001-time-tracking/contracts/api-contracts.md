# API Contracts: Time Tracking System

**Phase**: Phase 1 (Design)
**Date**: 2025-11-12
**Feature**: 001-time-tracking

## Overview

This document defines the service layer contracts (JavaScript module APIs) for the time tracking system. All operations are client-side (no HTTP; direct SQLite via IndexedDB).

---

## Database Service

### `database.js`

Core SQLite wrapper providing CRUD operations on all entities.

#### Methods

##### `async initialize()`
Initialize SQLite database and create schema if not exists.

**Returns**: Promise<void>

**Throws**: Error if schema creation fails

```javascript
await db.initialize();
```

---

##### `async insert(tableName, record)`
Insert a record into the database.

**Parameters**:
- `tableName` (string): Table name (e.g., 'employees', 'machines')
- `record` (object): Record with fields matching table schema

**Returns**: Promise<object> - Inserted record with generated ID if applicable

**Throws**: Error if validation fails or constraint violated

```javascript
const newEmployee = await db.insert('employees', {
  name: 'João Silva',
  badge_number: 'E001',
  role: 'Senior Operator'
});
// Returns: { id: 'uuid-...', name: 'João Silva', badge_number: 'E001', ... }
```

---

##### `async query(tableName, filters, options)`
Query records with filtering and sorting.

**Parameters**:
- `tableName` (string): Table name
- `filters` (object, optional): WHERE clause filters (key-value pairs, AND combined)
- `options` (object, optional):
  - `orderBy` (string): Column to sort by (default: 'id')
  - `direction` (string): 'ASC' or 'DESC' (default: 'ASC')
  - `limit` (number): Max results (default: no limit)
  - `offset` (number): Skip N records (default: 0)

**Returns**: Promise<array> - Array of matching records

```javascript
// Get all active employees
const employees = await db.query('employees', { active_status: 1 }, { orderBy: 'name' });

// Get operations for a work order
const ops = await db.query('operations', { work_order_id: 'os-001' }, { orderBy: 'sequence_number' });

// Paginated time entries
const entries = await db.query('time_entries', 
  { employee_id: 'emp-001' },
  { orderBy: 'start_time', direction: 'DESC', limit: 20, offset: 0 }
);
```

---

##### `async queryOne(tableName, filters)`
Query a single record (convenience method).

**Parameters**:
- `tableName` (string): Table name
- `filters` (object): WHERE clause filters

**Returns**: Promise<object|null> - First matching record or null

```javascript
const machine = await db.queryOne('machines', { id: 'cnc-001' });
```

---

##### `async update(tableName, id, updates)`
Update a record by ID.

**Parameters**:
- `tableName` (string): Table name
- `id` (string): Record ID
- `updates` (object): Fields to update

**Returns**: Promise<object> - Updated record

**Throws**: Error if record not found or constraint violated

```javascript
const updated = await db.update('employees', 'emp-001', {
  role: 'Lead Operator'
});
```

---

##### `async delete(tableName, id)`
Delete a record by ID (hard delete).

**Parameters**:
- `tableName` (string): Table name
- `id` (string): Record ID

**Returns**: Promise<void>

**Throws**: Error if record not found or FK constraint prevents deletion

```javascript
await db.delete('operations', 'op-001');
// Will throw if any time_entries reference this operation (but op will be SET NULL, so no error)
```

---

##### `async raw(sql, params)`
Execute raw SQL query for complex operations.

**Parameters**:
- `sql` (string): SQL statement with ? placeholders
- `params` (array, optional): Parameters to bind

**Returns**: Promise<array> - Raw query results

**Warning**: Use sparingly; prefer typed methods above

```javascript
const result = await db.raw(
  'SELECT SUM(elapsed_time_seconds) / 3600.0 as hours FROM time_entries WHERE employee_id = ? AND date(start_time) = date(?)',
  ['emp-001', '2025-11-12']
);
```

---

## Employee Service

### `employee.js`

CRUD operations for employees.

#### Methods

##### `async create(name, badgeNumber, role, department)`
Create a new employee.

**Returns**: Promise<Employee>

**Throws**: Error if badge_number not unique

```javascript
const emp = await employeeService.create('João Silva', 'E001', 'Senior Operator', 'CNC');
```

---

##### `async getAll(activeOnly = true)`
Get all employees.

**Parameters**:
- `activeOnly` (boolean): Filter to active_status = 1 (default: true)

**Returns**: Promise<Employee[]>

```javascript
const employees = await employeeService.getAll();
```

---

##### `async getById(id)`
Get employee by ID.

**Returns**: Promise<Employee|null>

```javascript
const emp = await employeeService.getById('emp-001');
```

---

##### `async update(id, updates)`
Update employee details.

**Parameters**:
- `id` (string): Employee ID
- `updates` (object): { name?, badgeNumber?, role?, department?, active_status? }

**Returns**: Promise<Employee>

**Throws**: Error if ID not found

```javascript
await employeeService.update('emp-001', { role: 'Lead Operator' });
```

---

##### `async setActive(id, active)`
Activate or deactivate employee (soft delete).

**Returns**: Promise<Employee>

```javascript
await employeeService.setActive('emp-001', false); // Deactivate
```

---

## Machine Service

### `machine.js`

CRUD operations for machines.

#### Methods

##### `async create(name, description)`
Create a new machine.

**Returns**: Promise<Machine>

**Throws**: Error if name not unique

```javascript
const machine = await machineService.create('CNC-001', 'CNC cutting machine, floor 2');
```

---

##### `async getAll()`
Get all machines.

**Returns**: Promise<Machine[]>

```javascript
const machines = await machineService.getAll();
```

---

##### `async getById(id)`
Get machine by ID.

**Returns**: Promise<Machine|null>

```javascript
const machine = await machineService.getById('mach-001');
```

---

##### `async update(id, updates)`
Update machine details.

**Parameters**:
- `updates` (object): { name?, description? }

**Returns**: Promise<Machine>

**Throws**: Error if name not unique (if changed)

```javascript
await machineService.update('mach-001', { description: 'Updated location' });
```

---

## Work Order Service

### `workorder.js`

CRUD operations for work orders.

#### Methods

##### `async create(id, customerName, projectDescription)`
Create a new work order.

**Returns**: Promise<WorkOrder>

**Throws**: Error if id not unique

```javascript
const wo = await woService.create('OS-2025-001', 'ACME Corp', 'Batch processing job');
```

---

##### `async getAll(statusFilter = ['active', 'paused'])`
Get work orders filtered by status.

**Parameters**:
- `statusFilter` (string[]): Status values to include

**Returns**: Promise<WorkOrder[]>

```javascript
const activeWOs = await woService.getAll();
const completed = await woService.getAll(['completed']);
```

---

##### `async getById(id)`
Get work order by ID.

**Returns**: Promise<WorkOrder|null>

```javascript
const wo = await woService.getById('OS-2025-001');
```

---

##### `async update(id, updates)`
Update work order details.

**Parameters**:
- `updates` (object): { customerName?, projectDescription?, status? }

**Returns**: Promise<WorkOrder>

```javascript
await woService.update('OS-2025-001', { status: 'completed' });
```

---

## Operation Service

### `operation.js`

CRUD operations for operations within work orders.

#### Methods

##### `async create(workOrderId, name, sequenceNumber, estimatedMinutes)`
Create a new operation.

**Returns**: Promise<Operation>

**Throws**: Error if (work_order_id, sequence_number) not unique

```javascript
const op = await opService.create('OS-2025-001', 'Drilling', 1, 30);
```

---

##### `async getByWorkOrder(workOrderId)`
Get all operations for a work order.

**Returns**: Promise<Operation[]>

```javascript
const ops = await opService.getByWorkOrder('OS-2025-001');
```

---

##### `async getById(id)`
Get operation by ID.

**Returns**: Promise<Operation|null>

```javascript
const op = await opService.getById('op-001');
```

---

##### `async update(id, updates)`
Update operation details.

**Parameters**:
- `updates` (object): { name?, estimatedMinutes?, description? }

**Returns**: Promise<Operation>

**Throws**: Error if operation not found

```javascript
await opService.update('op-001', { name: 'Precision Drilling' });
```

---

##### `async delete(id)`
Delete operation.

**Returns**: Promise<void>

**Note**: Time entries referencing this operation will have operation_id set to null

```javascript
await opService.delete('op-001');
```

---

## Timer Service

### `timer-service.js`

Client-side timer management (in-memory, no database interaction until stop).

#### Methods

##### `start()`
Start a new timer.

**Returns**: void

**State Change**: Sets reference time to Date.now(); clears paused state

```javascript
timerService.start();
```

---

##### `pause()`
Pause the running timer.

**Returns**: void

**State Change**: Records pause time; timer stops updating

```javascript
timerService.pause();
```

---

##### `resume()`
Resume a paused timer.

**Returns**: void

**State Change**: Accumulates pause duration; timer resumes

```javascript
timerService.resume();
```

---

##### `getElapsedSeconds()`
Get current elapsed time in seconds.

**Returns**: number - Seconds elapsed (integer)

**Precision**: ±1 second

```javascript
const elapsed = timerService.getElapsedSeconds();
// Returns: 1234 (for 20:34 elapsed)
```

---

##### `stop()`
Stop the timer and calculate final elapsed time.

**Returns**: object
```javascript
{
  startTime: ISO8601 string,
  endTime: ISO8601 string,
  elapsedSeconds: number
}
```

**State Change**: Resets timer to null state (ready for next start)

```javascript
const result = timerService.stop();
// Returns: { startTime: '2025-11-12T10:00:00Z', endTime: '2025-11-12T10:20:34Z', elapsedSeconds: 1234 }
```

---

##### `isRunning()`
Check if timer is active.

**Returns**: boolean

```javascript
if (timerService.isRunning()) {
  // Show pause button
}
```

---

##### `isPaused()`
Check if timer is paused.

**Returns**: boolean

```javascript
if (timerService.isPaused()) {
  // Show resume button
}
```

---

## Time Entry Service

### `time-entry.js`

CRUD and querying for time entries.

#### Methods

##### `async create(employeeId, machineId, workOrderId, operationId)`
Create a new time entry (starts timer).

**Returns**: Promise<TimeEntry>

**Throws**: Error if employee/machine/work order not found

```javascript
const entry = await timeEntryService.create('emp-001', 'mach-001', 'os-001', 'op-001');
```

---

##### `async stop(entryId, elapsedSeconds, endTime)`
Finalize a time entry (stop timer and save).

**Parameters**:
- `entryId` (string): Time entry ID
- `elapsedSeconds` (number): Total seconds elapsed
- `endTime` (string): ISO8601 timestamp

**Returns**: Promise<TimeEntry>

**Throws**: Error if entry not found or already stopped

```javascript
const stopped = await timeEntryService.stop('entry-001', 1234, '2025-11-12T10:20:34Z');
```

---

##### `async getByEmployee(employeeId, date)`
Get time entries for an employee on a specific date.

**Parameters**:
- `employeeId` (string): Employee ID
- `date` (string, optional): ISO date string (default: today)

**Returns**: Promise<TimeEntry[]>

```javascript
const today = await timeEntryService.getByEmployee('emp-001');
const specific = await timeEntryService.getByEmployee('emp-001', '2025-11-10');
```

---

##### `async getActive()`
Get all currently active time entries (end_time IS NULL).

**Returns**: Promise<TimeEntry[]>

```javascript
const active = await timeEntryService.getActive();
```

---

##### `async getTotalHours(employeeId, days = 30)`
Get total hours worked by employee (last N days).

**Returns**: Promise<number> - Hours as decimal (e.g., 34.5)

```javascript
const hours = await timeEntryService.getTotalHours('emp-001', 30);
```

---

## Validation Service

### `validation.js`

Common validation functions.

#### Methods

##### `validateBadgeNumber(badge)`
Validate employee badge format.

**Returns**: boolean

**Rules**: 1-20 characters, alphanumeric + underscore/dash

```javascript
if (!validation.validateBadgeNumber(userInput)) {
  showError('Invalid badge format');
}
```

---

##### `validateMachineName(name)`
Validate machine name format.

**Returns**: boolean

**Rules**: 1-50 characters, non-empty

```javascript
if (!validation.validateMachineName(nameInput)) {
  showError('Invalid machine name');
}
```

---

##### `validateWorkOrderId(id)`
Validate work order ID format.

**Returns**: boolean

**Rules**: 1-20 characters, unique check via database query

```javascript
const isValid = await validation.validateWorkOrderId('OS-2025-001');
```

---

## Event System

All service objects extend EventTarget and emit custom events:

```javascript
// Listen for time entry saved
timeEntryService.addEventListener('time-entry-saved', (event) => {
  console.log('Entry saved:', event.detail);
});

// Listen for validation error
timeEntryService.addEventListener('error', (event) => {
  console.error('Error:', event.detail.message);
});
```

---

## Usage Example: Complete Flow

```javascript
// 1. Initialize database
await database.initialize();

// 2. Create setup data
const emp = await employeeService.create('João', 'E001', 'Op', 'CNC');
const mach = await machineService.create('CNC-001', 'Floor 2');
const wo = await woService.create('OS-2025-001', 'ACME', 'Job');
const op = await opService.create(wo.id, 'Drilling', 1, 30);

// 3. Operator starts tracking time
const entry = await timeEntryService.create(emp.id, mach.id, wo.id, op.id);

// 4. Timer running
timerService.start();
await sleep(5000);
console.log(timerService.getElapsedSeconds()); // ~5

// 5. Pause timer
timerService.pause();
await sleep(2000);
console.log(timerService.getElapsedSeconds()); // ~5 (no change)

// 6. Resume timer
timerService.resume();
await sleep(3000);
console.log(timerService.getElapsedSeconds()); // ~8

// 7. Stop and save
const result = timerService.stop();
const saved = await timeEntryService.stop(entry.id, result.elapsedSeconds, result.endTime);

console.log(saved); // Full time entry with elapsed_time_seconds = 8
```

---

**Next**: Quick-start guide and testing strategy in Phase 1 completion.
