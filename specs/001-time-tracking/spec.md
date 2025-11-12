# Feature Specification: Time Tracking System

**Feature Branch**: `001-time-tracking`  
**Created**: 2025-11-12  
**Status**: Draft  
**Input**: User description: "Sistema de apontamento de horas com admin para máquinas, funcionários, OS e operações. Usuário seleciona OS e operação, clica play para iniciar, pause para pausar, stop para finalizar. Um operador pode apontar em várias máquinas simultaneamente."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Operator Time Tracking (Priority: P1)

An operator logs into the time tracking interface, selects a Work Order (OS), then selects a specific operation within that Work Order, and starts tracking time with a single-click play button. The operator can pause the timer if they need to break from the task, resume it later, and stop when finished. The tracked time is automatically recorded with the operator, machine, Work Order, and operation details. An operator can switch between multiple machines and Work Orders during their shift, maintaining independent timers for each context.

**Why this priority**: This is the core user-facing feature that delivers immediate value. Without this capability, the time tracking system is non-functional. This is the MVP baseline.

**Independent Test**: Operator can select a Work Order, select an operation, start tracking time, pause, resume, and stop. The recorded time entry shows correct elapsed time and is linked to the correct operator, Work Order, and operation. Can be tested end-to-end without admin features.

**Acceptance Scenarios**:

1. **Given** an operator is logged in and machines/Work Orders/operations are configured, **When** operator selects a Work Order and operation, **Then** play button is enabled
2. **Given** play button is clicked, **When** operator waits 5 minutes, **Then** timer displays 5 minutes elapsed
3. **Given** timer is running at 5 minutes, **When** pause button is clicked, **Then** timer stops at 5 minutes and pause button becomes disabled
4. **Given** timer is paused at 5 minutes, **When** resume/play button is clicked, **Then** timer continues from 5 minutes
5. **Given** timer is running or paused, **When** stop button is clicked, **Then** time entry is saved with total elapsed time
6. **Given** operator finishes tracking on Work Order A, **When** operator selects Work Order B, **Then** separate time entry is created for Work Order B (no bleed-over from previous session)

---

### User Story 2 - Machine Administration (Priority: P2)

An administrator can create, update, and list machines in the system. Each machine has a name/identifier (e.g., "CNC-001", "Lathe-02") and optional description. Machines are the context in which operators track time; operators select a machine before or alongside selecting a Work Order to specify where the work is being performed.

**Why this priority**: Required foundational data before operators can track time meaningfully. Without configured machines, operators have no context for their work. Blocks operator workflow if not complete.

**Independent Test**: Admin can create a machine with a name, view it in a list, update its details, and the system persists the changes. Can be tested independently of operator tracking and Work Order management.

**Acceptance Scenarios**:

1. **Given** admin is in the machine management interface, **When** admin enters machine name "CNC-001", **Then** system allows saving
2. **Given** machine "CNC-001" is created, **When** admin lists machines, **Then** "CNC-001" appears in the list
3. **Given** machine "CNC-001" exists, **When** admin updates name to "CNC-002", **Then** list reflects new name
4. **Given** machine exists, **When** operator views machine selection, **Then** machine appears in dropdown/list

---

### User Story 3 - Employee Administration (Priority: P2)

An administrator can create, update, and list employees in the system. Each employee has a name, identifier/badge number, and optional role or department. Employees represent the operators who log time. Time tracking records are linked to specific employees to track productivity and hours per employee.

**Why this priority**: Foundational data required for tracking who performed work. Without employees configured, time entries cannot be properly attributed. Blocks operator workflow if incomplete.

**Independent Test**: Admin can create an employee record, view it in a list, update details, and the system links the employee to login sessions. Can be tested independently of Work Order and machine management.

**Acceptance Scenarios**:

1. **Given** admin is in employee management, **When** admin enters employee name "João Silva" and badge "E001", **Then** system allows saving
2. **Given** employee "João Silva" is created, **When** admin lists employees, **Then** "João Silva" appears with badge "E001"
3. **Given** employee exists, **When** admin updates role to "Senior Operator", **Then** list reflects updated role
4. **Given** employee is created, **When** operator logs in as this employee, **Then** system associates time entries to this employee

---

### User Story 4 - Work Order Administration (Priority: P2)

An administrator can create, update, and list Work Orders (OS - Ordem de Serviço) in the system. Each Work Order has a unique identifier, customer name, project/product being manufactured, and optional notes. Work Orders are the main organizational unit for time tracking; operators select a Work Order to indicate what project/product they are working on.

**Why this priority**: Foundational data for organizing work. Work Orders group operations and allow tracking of time per project. Required for operators to have meaningful context when tracking time.

**Independent Test**: Admin can create a Work Order with identifier and details, view in list, update, and operators can select it for time tracking. Can be tested independently of operation management.

**Acceptance Scenarios**:

1. **Given** admin is in Work Order management, **When** admin enters Work Order ID "OS-2025-001" and customer "ACME Corp", **Then** system allows saving
2. **Given** Work Order "OS-2025-001" is created, **When** admin lists Work Orders, **Then** "OS-2025-001" appears
3. **Given** Work Order exists, **When** admin updates customer to "ACME Corp Updated", **Then** list reflects change
4. **Given** Work Order is created, **When** operator views Work Order selection, **Then** Work Order appears in dropdown

---

### User Story 5 - Work Order Operation Administration (Priority: P3)

An administrator can create, update, and list operations within each Work Order. Each operation has a name (e.g., "Drilling", "Assembly", "Quality Check"), sequence number, and estimated duration. Operations are discrete tasks within a Work Order; operators select an operation to specify the exact task they are working on when they start tracking time.

**Why this priority**: Provides granular work breakdown and cost allocation per task. Without operations, tracking is only at Work Order level. Enables detailed productivity analytics but not strictly required for MVP—time can be tracked at Work Order level initially. P3 allows MVPs to ship without this.

**Independent Test**: Admin can create operations under a Work Order, list them, update, and operators can select an operation for time tracking. Can be tested independently of employee/machine management.

**Acceptance Scenarios**:

1. **Given** admin is in operations management for Work Order "OS-2025-001", **When** admin creates operation "Drilling" with sequence "1", **Then** system allows saving
2. **Given** operation "Drilling" exists under "OS-2025-001", **When** admin lists operations, **Then** "Drilling" appears with sequence "1"
3. **Given** operation exists, **When** admin updates name to "Precision Drilling", **Then** list reflects change
4. **Given** operations exist for a Work Order, **When** operator selects the Work Order, **Then** operator can select from available operations

---

### Edge Cases

- What happens when an operator has multiple timers running simultaneously (selected different machines/Work Orders)?
  → System maintains independent timers per machine/Work Order context; operator must explicitly stop one before starting another for different contexts, or timers run concurrently if system supports it.

- What happens if an operator starts a timer and loses network connection before stopping?
  → [NEEDS CLARIFICATION: Should the timer continue locally and sync when reconnected, or should it stop immediately?]

- What happens if an operator attempts to delete a machine/Work Order/employee that has associated time entries?
  → System should prevent deletion or mark as inactive to preserve historical data integrity.

- What happens if the system time is changed (manual adjustment or timezone change)?
  → Server-side timestamps MUST be used for accuracy; client-side timestamps for display only.

## Requirements *(mandatory)*

### Functional Requirements

**Admin Management Features:**

- **FR-001**: System MUST allow administrators to create machines with at least a name/identifier field
- **FR-002**: System MUST allow administrators to list, update, and view all configured machines
- **FR-003**: System MUST allow administrators to create employees with at least a name and badge/identifier field
- **FR-004**: System MUST allow administrators to list, update, and view all employees
- **FR-005**: System MUST allow administrators to create Work Orders with at least an ID and customer name
- **FR-006**: System MUST allow administrators to list, update, and view all Work Orders
- **FR-007**: System MUST allow administrators to create operations within a Work Order with at least a name and sequence
- **FR-008**: System MUST allow administrators to list, update, and view operations for each Work Order

**Operator Time Tracking Features:**

- **FR-009**: System MUST display a machine selector dropdown showing all configured machines
- **FR-010**: System MUST display a Work Order selector showing all available Work Orders
- **FR-011**: System MUST display an operation selector that updates based on selected Work Order (showing operations for that Work Order)
- **FR-012**: System MUST provide a play button that starts a timer when clicked; play button MUST be disabled if no Work Order or operation is selected
- **FR-013**: System MUST display elapsed time in MM:SS or HH:MM:SS format while timer is running
- **FR-014**: System MUST provide a pause button that halts the timer without losing elapsed time
- **FR-015**: System MUST provide a resume/play button after pause that continues the timer from the paused time
- **FR-016**: System MUST provide a stop button that finalizes the time entry and saves it to the system
- **FR-017**: System MUST record time entries with: operator ID, machine, Work Order ID, operation, start time, end time, total elapsed time, and timestamp
- **FR-018**: System MUST allow an operator to select a different machine or Work Order mid-shift without stopping the current timer (independent context switching)
- **FR-019**: System MUST prevent time entry submission if elapsed time is 0 or operation/Work Order is not selected

### Key Entities

- **Machine**: Represents a physical or logical resource. Attributes: ID, name, description (optional), created_date, last_updated
- **Employee**: Represents an operator. Attributes: ID, name, badge_number, role (optional), department (optional), active_status
- **Work Order (OS)**: Represents a customer project or job. Attributes: ID, customer_name, project_description, status, created_date, completion_date (optional)
- **Operation**: Represents a task within a Work Order. Attributes: ID, work_order_id (foreign key), name, sequence_number, estimated_duration (optional), description (optional)
- **Time Entry**: Represents a tracked work session. Attributes: ID, employee_id, machine_id, work_order_id, operation_id, start_time, end_time, elapsed_time_seconds, created_timestamp, notes (optional)

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Operator can track time on a Work Order from selection to completion in under 10 seconds (measure UI responsiveness and workflow steps)
- **SC-002**: Administrator can create and configure a complete set of machines, employees, and Work Orders with operations in under 30 minutes (measure admin interface efficiency)
- **SC-003**: Time entries are recorded accurately within ±2 seconds of actual elapsed time (measure timer precision)
- **SC-004**: An operator can successfully switch between 3 different Work Orders/machines and resume tracking on each without data loss or confusion (measure context-switching reliability)
- **SC-005**: System records and displays 100% of time entry details (operator, machine, Work Order, operation, elapsed time) correctly in audit records (measure data capture completeness)
- **SC-006**: Administrators report that managing machines, employees, and Work Orders is intuitive with no training required (measure admin UX quality via user feedback)
- **SC-007**: The system supports at least 50 concurrent operators tracking time without noticeable performance degradation (measure scalability)

## Assumptions

- Authentication and authorization are handled externally or assumed to be in place; this spec focuses on the time tracking logic after user is authenticated
- Operators are assigned to specific machines or have access to all machines (access control model not specified in requirements; assuming all operators can select any configured machine)
- Work Orders and operations follow a hierarchical relationship (one-to-many: one Work Order has many operations)
- System operates with a stable server-side clock; client clock drift is acceptable and corrected server-side
- Pause/resume feature allows pausing indefinitely (no automatic timeout on paused timers assumed unless specified otherwise)
- Time entries are immutable once submitted (no editing of past entries without audit trail assumed)
