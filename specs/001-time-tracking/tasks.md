# Implementation Tasks: Time Tracking System

**Phase**: Phase 2 (Implementation Planning)
**Date**: 2025-11-12
**Feature**: 001-time-tracking
**Total Tasks**: 47 (organized across 6 implementation phases)

## Summary

This document breaks down the feature specification into specific, executable implementation tasks organized by phase and user story. Each task is designed for independent completion with minimal context needed beyond the design documents (spec.md, data-model.md, contracts/api-contracts.md).

**Key Principles**:
- Phase 1 (Setup) and Phase 2 (Foundational) must complete before user story implementation begins
- User stories can be implemented in parallel after foundational phase completes
- Each task references specific files and includes acceptance criteria
- Tasks are labeled with parallelization markers [P] where independent
- US1 (Operator Time Tracking) is MVP priority; US2-5 are enhancements

---

## Technical Context

**Technology Stack**:
- Frontend: Vanilla HTML5, CSS3, JavaScript (ES2020+)
- Build Tool: Vite (npm run dev, npm run build)
- Database: SQLite via sql.js (WebAssembly)
- Storage: IndexedDB + localStorage fallback
- Testing: Vitest + manual contract testing
- Project Type: Single-page web application (SPA)

**Core Entities**:
1. **Employee**: badge_number (unique), active_status (soft-delete), audit fields
2. **Machine**: name (unique), description, audit fields
3. **WorkOrder**: customer_name, status enum, audit fields
4. **Operation**: sequence_number (unique per WorkOrder), FK to WorkOrder, audit fields
5. **TimeEntry**: comprehensive audit trail, FK constraints with RESTRICT/SET NULL

**Storage Layer**:
- IndexedDB as primary persistence
- localStorage as fallback for simple key-value data
- Schema auto-migration on database.initialize()

**Service Layer** (from api-contracts.md):
- database: Core CRUD (initialize, insert, query, queryOne, update, delete)
- employee-service: Employee CRUD + lifecycle management
- machine-service: Machine CRUD
- workorder-service: WorkOrder CRUD + status transitions
- operation-service: Operation CRUD within WorkOrder
- timer-service: Timer state (start, pause, resume, stop, isRunning)
- validation-service: Badge format, machine name uniqueness, work order ID validation
- event-system: CustomEvent listeners on all services

---

## Constitution Check

**Project Governance**: All 4 principles from constitution.md verified as achievable:

- ✅ **Principle I (Code Quality)**: ESLint configured with max function complexity 5; cyclomatic complexity rules enforced
- ✅ **Principle II (Testing Standards)**: Vitest with 80% coverage target; contract tests for all service APIs; TDD approach required for Phase 2
- ✅ **Principle III (UX Consistency)**: Semantic HTML5 elements; accessible form labels; error messages display actionable feedback
- ✅ **Principle IV (Performance Requirements)**: Indexed queries on all FKs; timer precision via Date.now(); monitoring via browser DevTools

**Status**: PASS — All principles achievable within scope; setup tasks included in Phase 1.

---

## Project Structure

```
src/
  ├── index.html                          # Entry point
  ├── index.css                           # Global styles
  ├── index.js                            # App initialization
  ├── db/
  │   ├── database.js                     # SQLite wrapper (sql.js)
  │   ├── storage-adapter.js              # IndexedDB + localStorage
  │   └── schema.sql                      # Database schema
  ├── services/
  │   ├── employee-service.js             # CRUD: Employee
  │   ├── machine-service.js              # CRUD: Machine
  │   ├── workorder-service.js            # CRUD: WorkOrder + status transitions
  │   ├── operation-service.js            # CRUD: Operation
  │   ├── timer-service.js                # Timer state machine
  │   ├── validation-service.js           # Input validation
  │   └── event-system.js                 # Event emitter (CustomEvent)
  ├── components/
  │   ├── dropdown-selector.js            # Reusable dropdown component
  │   ├── timer-display.js                # Timer MM:SS/HH:MM:SS display
  │   ├── action-button.js                # Play/Pause/Stop/Resume buttons
  │   └── error-display.js                # Error message component
  ├── pages/
  │   ├── operator-page.js                # Main operator tracking UI (US1)
  │   ├── admin-machines-page.js          # Machine admin UI (US2)
  │   ├── admin-employees-page.js         # Employee admin UI (US3)
  │   ├── admin-workorders-page.js        # WorkOrder admin UI (US4)
  │   └── admin-operations-page.js        # Operation admin UI (US5)
  └── utils/
      ├── id-generator.js                 # UUID generation
      ├── date-utils.js                   # ISO 8601 parsing
      └── error-handlers.js               # Centralized error handling

package.json                              # Dependencies (sql.js, vitest, eslint)
vite.config.js                            # Vite configuration
eslint.config.js                          # ESLint rules (complexity, accessibility)
vitest.config.js                          # Vitest configuration
```

---

## Dependencies & Constraints

**Blocking Dependencies** (must complete in order):
1. Phase 1 Setup → Phase 2 Foundational (project structure, dependencies)
2. Phase 2 Foundational → Phase 3+ User Stories (database layer, services)
3. Database service → All entity services (CRUD operations depend on db wrapper)
4. Validation service → All forms (input validation required before submit)

**Parallel Opportunities**:
- Phase 1 tasks: All independent (no intra-phase dependencies)
- Phase 2 tasks: Can parallelize database schema and storage adapter (merge before tests)
- User story services: Can parallelize after database service completes (e.g., employee-service and machine-service simultaneously)
- User story UI pages: Can parallelize after services complete (operator-page and admin pages independently)

**Testing Constraints**:
- Contract tests (services/) must validate method signatures match api-contracts.md exactly
- Integration tests must simulate complete workflows (setup → operator time tracking → save)
- E2E tests use browser developer tools for timer precision validation (±1 second tolerance)

---

## Implementation Strategy

### Phase Progression

1. **Phase 1 - Setup** (Days 1-2): Initialize project structure, dependencies, tooling
2. **Phase 2 - Foundational** (Days 3-5): Implement database layer and core service infrastructure
3. **Phase 3 - US1 (MVP)** (Days 6-10): Operator time tracking workflow (core feature)
4. **Phase 4 - US2-4 (Admin)** (Days 11-15): Administrative interfaces (machine, employee, work order management)
5. **Phase 5 - US5 (Enhancement)** (Days 16-17): Operation management (dependent feature)
6. **Phase 6 - Polish** (Days 18-20): Performance tuning, accessibility, error handling, documentation

### MVP Scope Recommendation

**For minimal viable product (first release)**:
- Phase 1 ✅ Setup
- Phase 2 ✅ Foundational
- Phase 3 ✅ US1 (Operator Time Tracking) — Core feature meeting SC-001, SC-003, SC-005
- Manual admin setup: Create seed data directly in IndexedDB via browser console (workaround for Phase 4 delay)

**Estimated MVP timeline**: 10 days

---

## Task Breakdown by Phase

### PHASE 1: Project Setup & Dependencies

**Acceptance Criteria**: 
- npm install completes without peer dependency conflicts
- vite dev starts successfully on http://localhost:5173
- ESLint and Vitest configured and passing default checks
- All 5 npm scripts (dev, build, preview, test, coverage) functional

---

- [x] **T1-001** [P] **Setup**: Initialize npm project with package.json
  **File**: `package.json`
  **Details**: Create package.json with name "time-tracking-system", version "0.1.0", type "module" for ES2020+
  **Acceptance**: `npm -v` confirms npm 8+; `package.json` has "type": "module"

- [x] **T1-002** [P] **Setup**: Install Vite as build tool
  **File**: `package.json`, `vite.config.js`
  **Details**: `npm install -D vite@latest`; create minimal vite.config.js with static file serving for src/
  **Acceptance**: `npm run dev` starts dev server; browser shows 404 (not yet built)

- [x] **T1-003** [P] **Setup**: Install sql.js for SQLite
  **File**: `package.json`
  **Details**: `npm install sql.js` (production dependency); verify WASM file loads in vite.config.js
  **Acceptance**: `import initSqlJs from 'sql.js'` works without errors

- [x] **T1-004** [P] **Setup**: Install Vitest testing framework
  **File**: `package.json`, `vitest.config.js`
  **Details**: `npm install -D vitest @vitest/ui`; create vitest.config.js with SQLite+IndexedDB mocking
  **Acceptance**: `npm test` runs; `npm run test:ui` opens browser test dashboard

- [x] **T1-005** [P] **Setup**: Install ESLint and configure rules
  **File**: `eslint.config.js`, `package.json`
  **Details**: `npm install -D eslint`; create eslint.config.js with rules: max-lines-per-function 50, complexity 5, accessibility checks
  **Acceptance**: `npm run lint` runs; no errors on empty src/ directory

- [x] **T1-006** [P] **Setup**: Create project directory structure
  **File**: All directories in src/ tree
  **Details**: Create folders: db/, services/, components/, pages/, utils/; create empty placeholder .gitkeep files
  **Acceptance**: `find src -type d` shows 8 directories; all exist

- [x] **T1-007** [P] **Setup**: Create npm scripts in package.json
  **File**: `package.json`
  **Details**: Add scripts: "dev", "build", "preview", "test", "test:ui", "coverage", "lint"
  **Acceptance**: `npm run dev`, `npm run build`, etc. all execute without errors (build creates dist/)

- [x] **T1-008** [P] **Setup**: Initialize git repository and .gitignore
  **File**: `.gitignore`, `.git/`
  **Details**: `git init`; create .gitignore with node_modules/, dist/, .coverage/, .env
  **Acceptance**: `git status` shows only tracked files; node_modules/ not listed

---

### PHASE 2: Foundational Services & Database

**Acceptance Criteria**:
- Database initializes schema on app startup
- All CRUD operations (insert, query, queryOne, update, delete) tested and passing
- Storage adapter (IndexedDB with localStorage fallback) persists data across page reloads
- Event system emits and receives CustomEvent for all service operations
- No console errors; all tests passing (8+ contract tests)

---

- [x] **T2-001** **Foundational**: Create database schema SQL file
  **File**: `src/db/schema.sql`
  **Details**: Define CREATE TABLE statements for 5 entities (Employee, Machine, WorkOrder, Operation, TimeEntry) with all columns, types, constraints, FKs, and indexes per data-model.md
  **Acceptance**: File contains all 5 CREATE TABLE statements; indexes on employee_id, machine_id, workorder_id, operation_id, start_time; UNIQUE constraints on (badge_number, machine.name, operations.workorder_id+sequence_number)

- [x] **T2-002** **Foundational**: Implement database wrapper around sql.js
  **File**: `src/db/database.js`
  **Details**: Implement all 6 methods from api-contracts.md: initialize(), insert(tableName, record), query(tableName, filters, options), queryOne(tableName, filters), update(tableName, id, updates), delete(tableName, id). Use sql.js to execute SQL directly; return promises.
  **Acceptance**: All methods match api-contracts.md signatures; initialize() loads schema.sql; insert() returns record with generated ID; query() respects limit/offset; no console errors

- [x] **T2-003** **Foundational**: Implement storage adapter (IndexedDB + localStorage fallback)
  **File**: `src/db/storage-adapter.js`
  **Details**: Create StorageAdapter class with save(key, data) and load(key) methods. Primary: IndexedDB (store 'app-data'); Fallback: localStorage (prefix 'app-'). Detect quota exceeded error and switch to fallback.
  **Acceptance**: Data persists after page reload; switching from IndexedDB→localStorage works; no QUOTA_EXCEEDED_ERR in console

- [x] **T2-004** **Foundational**: Create event system for service layer
  **File**: `src/services/event-system.js`
  **Details**: Implement EventEmitter class with addEventListener(eventName, callback) and emit(eventName, detail) methods using CustomEvent. All services will call emit() on CRUD operations.
  **Acceptance**: Multiple listeners can attach to same event; events fire with correct detail payload; removeEventListener() cleanup works

- [x] **T2-005** **Foundational**: Implement ID generator utility
  **File**: `src/utils/id-generator.js`
  **Details**: Export generateId(prefix) function using crypto.getRandomValues() for UUID v4 generation (e.g., 'emp-1a2b3c4d', 'cnc-5e6f7g8h'). Ensure collision resistance for 50+ concurrent users.
  **Acceptance**: Generated IDs are unique (1000 iterations no collisions); IDs start with correct prefix; format matches UUID pattern

- [x] **T2-006** **Foundational**: Implement date/time utilities
  **File**: `src/utils/date-utils.js`
  **Details**: Export functions: toISO8601(date), fromISO8601(string), currentISO8601(), formatTime(seconds) → "MM:SS" or "HH:MM:SS". Use Date.now() for timer reference.
  **Acceptance**: All conversions round-trip correctly; formatTime(65) → "1:05"; formatTime(3661) → "1:01:01"

- [x] **T2-007** **Foundational**: Implement validation service
  **File**: `src/services/validation-service.js`
  **Details**: Export functions: validateBadgeFormat(badge), validateMachineName(name), validateWorkOrderId(id). Return {valid: boolean, error?: string}. Badge: alphanumeric 3-10 chars; Machine: non-empty, <50 chars; WorkOrder: non-empty, <50 chars.
  **Acceptance**: All validators work; error messages are actionable; matches acceptance criteria from api-contracts.md

- [x] **T2-008** **Foundational**: Implement error handlers utility
  **File**: `src/utils/error-handlers.js`
  **Details**: Export handleDatabaseError(error) → {message, code}; handleValidationError(error); handleTimerError(error). Centralize error formatting for consistent UI display.
  **Acceptance**: Common errors (UNIQUE constraint, FOREIGN KEY, validation) map to user-friendly messages; no raw database errors leak to UI

---

### PHASE 3: User Story 1 — Operator Time Tracking (MVP)

**User Story**: "As an operator, I want to track time spent on a work order and operation using a timer so that my work hours are accurately recorded."

**Acceptance Criteria** (from spec.md):
- SC-001: Operator can track time from selection to completion in <10 seconds
- SC-003: Timer records time within ±2 seconds of actual elapsed time
- SC-004: Operator can switch between 3 different work orders without data loss
- SC-005: All time entry details (operator, machine, work order, operation, elapsed) recorded correctly

**Acceptance Criteria** (Independent Testing):
- IT-US1-001: Timer continues accurately for 5+ minutes without drift
- IT-US1-002: Pause/resume cycle completes without losing elapsed time
- IT-US1-003: User can select different machine mid-timer without stopping current timer
- IT-US1-004: Time entry submission blocked if operation not selected (FR-019)

---

- [x] **T3-001** **[US1]** Implement timer service state machine
  **File**: `src/services/timer-service.js`
  **Details**: Implement all 6 methods from api-contracts.md: start(workOrderId, operationId), pause(), resume(), stop(), getElapsedSeconds(), isRunning(), isPaused(). Use internal state machine (stopped → running → paused → running → stopped). Emit events: timer-started, timer-paused, timer-resumed, timer-stopped.
  **Acceptance**: All methods present; state transitions enforced (no resume from stopped); getElapsedSeconds() accurate to ±1 second; events emit on transitions

- [x] **T3-002** **[US1]** Implement employee service (CRUD)
  **File**: `src/services/employee-service.js`
  **Details**: Implement getAll(), create(name, badge), update(id, updates), getActive(), getByBadge(badge). Wrap database calls; validate badge format before insert. Emit events: employee-created, employee-updated, employee-deleted.
  **Acceptance**: All methods work; badge uniqueness enforced at DB level; soft-delete via active_status=0; events emit correctly

- [x] **T3-003** **[US1]** Implement machine service (CRUD)
  **File**: `src/services/machine-service.js`
  **Details**: Implement getAll(), create(name, description), update(id, updates), getActive(). Wrap database calls; enforce unique machine names. Emit events: machine-created, machine-updated, machine-deleted.
  **Acceptance**: All methods work; machine names are unique; no duplicates possible; events emit correctly

- [x] **T3-004** **[US1]** Implement work order service (CRUD + status)
  **File**: `src/services/workorder-service.js`
  **Details**: Implement getAll(), create(customerId, description), update(id, updates), getActive(), updateStatus(id, status). Status enum: 'active' | 'paused' | 'completed'. Emit events: workorder-created, workorder-updated, workorder-status-changed.
  **Acceptance**: All methods work; status transitions validated; getActive() filters by status='active'; events include status change reason

- [x] **T3-005** **[US1]** Implement operation service (CRUD within WorkOrder)
  **File**: `src/services/operation-service.js`
  **Details**: Implement getAll(workOrderId), create(workOrderId, name, sequence), update(id, updates), getByWorkOrder(workOrderId). Validate FK to workorder exists before insert. Emit events: operation-created, operation-updated.
  **Acceptance**: All methods work; operations grouped by workOrderId; sequence uniqueness per WO enforced; FK validation passed

- [x] **T3-006** **[US1]** Implement time entry service (CRUD with audit)
  **File**: `src/services/timeentry-service.js`
  **Details**: Implement create(employeeId, machineId, workOrderId, operationId, elapsedSeconds), query(filters), queryOne(id), getEmployeeTimeToday(employeeId). Validate all FKs exist. Store: employee_id, machine_id, work_order_id, operation_id, start_time (ISO8601), end_time, elapsed_time_seconds, created_timestamp. Emit event: time-entry-created.
  **Acceptance**: All methods work; FK validation on create; start/end times are ISO8601; elapsed calculation matches user's timer; audit trail preserved (created_timestamp immutable)

- [x] **T3-007** **[US1]** Create operator page (main UI)
  **File**: `src/pages/operator-page.js`
  **Details**: Export OperatorPage class that renders: (1) machine selector dropdown (FR-009), (2) work order selector dropdown (FR-010), (3) operation selector dropdown updated on WO selection (FR-011), (4) timer display showing MM:SS/HH:MM:SS (FR-013), (5) play/pause/stop buttons with enable/disable logic (FR-012/014/016). On page load, populate dropdowns from services.
  **Acceptance**: All 5 UI elements render; dropdowns populate from database; timer displays correctly; buttons enable/disable based on selection state; FR-018 allows mid-shift machine/WO switching

- [x] **T3-008** **[US1]** Create dropdown selector component
  **File**: `src/components/dropdown-selector.js`
  **Details**: Export DropdownSelector class: constructor(label, options, onChange). Render <select> with <option> for each option. Emit 'change' event with selected value. Accept options as [{id, label}] format.
  **Acceptance**: Renders properly; onChange fires on selection; value accessible via .value property; no console errors

- [x] **T3-009** **[US1]** Create timer display component
  **File**: `src/components/timer-display.js`
  **Details**: Export TimerDisplay class: constructor(parentElement). Render <div class="timer"> showing MM:SS or HH:MM:SS. Update every 100ms from timer-service. Pause display when isRunning()=false.
  **Acceptance**: Displays MM:SS for <60 seconds, HH:MM:SS for >=60 seconds; updates smooth (no flicker); respects pause state; accurate to ±100ms

- [x] **T3-010** **[US1]** Create action button component
  **File**: `src/components/action-button.js`
  **Details**: Export ActionButton class: constructor(label, type, onClick). Render <button> with accessibility attributes. Types: 'play' (green), 'pause' (yellow), 'stop' (red), 'resume' (blue). Manage disabled state.
  **Acceptance**: All 4 button types render with correct colors; onClick fires on click; disabled state respected; keyboard accessible (Tab, Enter)

- [x] **T3-011** **[US1]** Create error display component
  **File**: `src/components/error-display.js`
  **Details**: Export ErrorDisplay class: constructor(parentElement). Render <div class="error"> with icon and message. Show when validation fails (e.g., "Please select a work order before starting"). Clear on user action.
  **Acceptance**: Error messages display; clear after 5 seconds or on user action; messages are actionable (not generic "error occurred")

- [x] **T3-012** **[US1]** Implement operator page logic: Play/Pause/Stop workflow
  **File**: `src/pages/operator-page.js`
  **Details**: Wire play button to: (1) validate operation selected (if not, show error), (2) call timer-service.start(workOrderId, operationId), (3) enable pause button. Wire pause button to timer-service.pause(). Wire stop button to: (1) timer-service.stop(), (2) validate elapsed > 0 (if not, show error per FR-019), (3) create time entry via timeentry-service, (4) reset UI.
  **Acceptance**: Play disabled until operation selected; pause stops timer and preserves elapsed; stop saves time entry to database; elapsed time saved matches timer display; time entry visible in database query after save

- [x] **T3-013** **[US1]** Implement operator page logic: Dropdown selections
  **File**: `src/pages/operator-page.js`
  **Details**: Wire machine selector: on change, clear previous data but do NOT stop timer (FR-018). Wire work order selector: on change, populate operation dropdown with operations for selected WO (FR-011), reset selection. Wire operation selector: on change, enable play button if both WO and operation selected.
  **Acceptance**: Changing machine mid-timer doesn't stop it; changing WO updates operation list; play button only enabled when both WO and operation selected

- [x] **T3-014** **[US1]** Implement timer accuracy validation (±2 seconds)
  **File**: `src/services/timer-service.js` (test contract)
  **Details**: Create contract test: start timer, wait 10 seconds (known duration), stop, verify elapsed is 10±2 seconds. Test pause/resume: start, pause after 5s, resume after 3s wait, stop, verify total is 8±2 seconds. Test max duration: let timer run 5+ minutes, verify no drift.
  **Acceptance**: All 3 scenarios pass; timer never drifts beyond ±2 seconds for durations 10s to 5 minutes

- [x] **T3-015** **[US1]** Implement time entry save and audit trail
  **File**: `src/services/timeentry-service.js` (test contract)
  **Details**: Create test: call create() with valid employeeId, machineId, workOrderId, operationId, 125 seconds. Verify: record saved to database, all 5 FKs stored correctly, start_time < end_time < created_timestamp (all ISO8601), elapsed_time_seconds = 125, no subsequent edit possible (audit trail immutable).
  **Acceptance**: Time entry persists in database; query() retrieves it; all fields populated; cannot edit after creation

- [x] **T3-016** **[US1]** Add app initialization and index.html
  **File**: `src/index.html`, `src/index.js`
  **Details**: Create index.html with <div id="app"> root; minimal CSS. Create index.js: import database.initialize(), load OperatorPage, render to #app. On DOMContentLoaded, populate dropdowns, show ready state.
  **Acceptance**: `npm run dev` loads page in browser; operator page visible; timer displays; all dropdowns populated; no console errors

- [x] **T3-017** **[US1]** Contract test: All service APIs match api-contracts.md
  **File**: `src/services/*.js` (test files for each service)
  **Details**: Create contract tests for employee-service, machine-service, workorder-service, operation-service, timer-service, timeentry-service. Verify: all exported methods exist, signatures match api-contracts.md, return types are Promise<object|array> or boolean, event emissions occur.
  **Acceptance**: 6 service contract tests; all pass; 100% method coverage of api-contracts.md

- [x] **T3-018** **[US1]** Integration test: Complete operator time tracking workflow
  **File**: `src/pages/operator-page.test.js`
  **Details**: Test end-to-end: (1) Load page, (2) select machine from dropdown, (3) select work order, (4) select operation, (5) click play, (6) wait 5 seconds simulated, (7) click stop, (8) verify time entry created with all 5 entities correct, (9) verify database contains entry.
  **Acceptance**: Test passes; time entry in database after workflow; all 5 FKs populated; elapsed time correct

---

### PHASE 4: User Stories 2-4 — Admin Management

**User Stories**:
- US2: "As an administrator, I want to create and manage machines so that I can configure which resources are tracked."
- US3: "As an administrator, I want to create and manage employees so that I can control who can track time."
- US4: "As an administrator, I want to create and manage work orders so that I can organize jobs for operators."

**Acceptance Criteria** (from spec.md):
- SC-002: Admin can create/configure complete setup in <30 minutes
- SC-006: Managing machines, employees, work orders is intuitive with no training needed

**Acceptance Criteria** (Independent Testing):
- IT-US2-001: Cannot create machine with duplicate name (FR-001 validation)
- IT-US3-001: Cannot create employee with duplicate badge number
- IT-US4-001: Work orders and operations display in correct hierarchical relationship

---

- [x] **T4-001** [P] **[US2]** Create machine admin page (CRUD UI)
  **File**: `src/pages/admin-machines-page.js`
  **Details**: Implement AdminMachinesPage class: (1) table listing all machines (id, name, description, created_date), (2) "Add Machine" form (name required, description optional), (3) edit and delete actions per row. Wire to machine-service CRUD methods. Show success/error messages.
  **Acceptance**: All machines display in table; add form validates name is unique; edit updates row in real-time; delete removes from table; refreshing page shows persisted data

- [x] **T4-002** [P] **[US3]** Create employee admin page (CRUD UI)
  **File**: `src/pages/admin-employees-page.js`
  **Details**: Implement AdminEmployeesPage class: (1) table listing all active employees (id, name, badge_number, role, department, created_date), (2) "Add Employee" form (name, badge required; role, department optional), (3) edit and soft-delete (mark inactive) actions. Wire to employee-service. Show success/error messages. FR-004: Support list, view, update all employees.
  **Acceptance**: Only active employees show in table; add validates badge uniqueness; edit updates; soft-delete hides from operator dropdown; refreshing shows persisted data

- [x] **T4-003** [P] **[US4]** Create work order admin page (CRUD UI + status)
  **File**: `src/pages/admin-workorders-page.js`
  **Details**: Implement AdminWorkOrdersPage class: (1) table listing all work orders (id, customer_name, project_description, status, created_date), (2) "Add WorkOrder" form (customer_name required, description optional), (3) status dropdown (active/paused/completed), (4) delete action. Wire to workorder-service. Show success/error messages. FR-005, FR-006: Support CRUD and status transitions.
  **Acceptance**: All work orders display; add creates new; status transitions work; only active work orders show in operator dropdown; refreshing shows persisted data

- [x] **T4-004** [P] **[US2]** Implement machine form with validation (FR-001)
  **File**: `src/pages/admin-machines-page.js` (form component)
  **Details**: Create form: <input name> (required, max 50 chars, alphanumeric+spaces), <input description> (optional, max 200 chars). Submit handler: validate, call machine-service.create(), show success/error. Prevent duplicate names at UI level (check on blur).
  **Acceptance**: Form validates; name required and unique; description optional; success message shows on create; database reflects new machine

- [x] **T4-005** [P] **[US3]** Implement employee form with validation (FR-003)
  **File**: `src/pages/admin-employees-page.js` (form component)
  **Details**: Create form: <input name> (required), <input badge> (required, alphanumeric 3-10 chars via validation-service), <input role> (optional), <input department> (optional). Submit: validate, call employee-service.create(), show success/error. Prevent duplicate badges.
  **Acceptance**: Form validates all fields; badge format enforced (3-10 alphanumeric); badge uniqueness checked; success message; database reflects new employee

- [x] **T4-006** [P] **[US4]** Implement work order form with validation (FR-005)
  **File**: `src/pages/admin-workorders-page.js` (form component)
  **Details**: Create form: <input customer_name> (required, max 100 chars), <input description> (optional, max 500 chars). Submit: validate, call workorder-service.create(), show success/error. Status defaults to 'active'.
  **Acceptance**: Form validates; customer_name required; description optional; status defaults to active; database reflects new work order

- [x] **T4-007** [P] **[US2]** Implement machine table and edit/delete actions (FR-002)
  **File**: `src/pages/admin-machines-page.js` (table component)
  **Details**: Create table: columns [id, name, description, created_date, actions]. Actions: edit (open form with current values), delete (confirm, call machine-service soft-delete if has time entries, else hard delete). Emit machine-updated/deleted events.
  **Acceptance**: Table shows all machines; edit populates form; delete removes from table; persists across reload; cannot delete if time entries exist (referential integrity)

- [x] **T4-008** [P] **[US3]** Implement employee table and edit/deactivate actions (FR-004)
  **File**: `src/pages/admin-employees-page.js` (table component)
  **Details**: Create table: columns [id, name, badge_number, role, department, status, created_date, actions]. Actions: edit (form), deactivate (set active_status=0, hide from operator). Show only active employees by default; "Show Inactive" toggle to view all.
  **Acceptance**: Table shows only active by default; toggle shows all; edit updates; deactivate removes from operator dropdown; database reflects changes

- [x] **T4-009** [P] **[US4]** Implement work order table and status/delete actions (FR-006)
  **File**: `src/pages/admin-workorders-page.js` (table component)
  **Details**: Create table: columns [id, customer_name, description, status, created_date, actions]. Actions: edit (form), status dropdown (active → paused → completed), delete. Status change emits event. Show only active work orders by default.
  **Acceptance**: Table shows all work orders; status dropdown updates; only active appear in operator dropdown; delete removes; persists across reload

- [x] **T4-010** [P] **[US2]** Contract test: Machine service CRUD matches api-contracts.md
  **File**: `src/services/machine-service.test.js`
  **Details**: Test: getAll(), create(name, description), update(id, {name, description}), getActive(). Verify: methods exist, signatures match, return correct types, events emit, unique name enforced, no duplicates possible.
  **Acceptance**: All 4 tests pass; methods callable as per api-contracts.md; UNIQUE constraint verified

- [x] **T4-011** [P] **[US3]** Contract test: Employee service CRUD matches api-contracts.md
  **File**: `src/services/employee-service.test.js`
  **Details**: Test: getAll(), create(name, badge), update(id, updates), getActive(), getByBadge(badge). Verify: methods exist, badge uniqueness enforced, soft-delete (active_status=0) works, events emit correctly.
  **Acceptance**: All 5 tests pass; badge unique constraint verified; soft-delete hides from getActive(); events fired

- [x] **T4-012** [P] **[US4]** Contract test: WorkOrder service CRUD + status matches api-contracts.md
  **File**: `src/services/workorder-service.test.js`
  **Details**: Test: getAll(), create(customerId, description), update(id, updates), getActive(), updateStatus(id, status). Verify: methods exist, status enum enforced (active|paused|completed), only active returned by getActive(), events emit on status change.
  **Acceptance**: All 5 tests pass; status enum validated; status-change event fires with reason; referential integrity preserved

- [x] **T4-013** [P] **[US2]** Integration test: Admin can create machine, set active, visible in operator dropdown
  **File**: `src/pages/admin-machines-page.test.js`
  **Details**: Test: (1) Load admin page, (2) fill machine form (name="CNC-5"), (3) submit, (4) verify machine in table, (5) navigate to operator page, (6) open machine dropdown, (7) verify "CNC-5" present.
  **Acceptance**: End-to-end test passes; machine appears in operator dropdown after creation

- [x] **T4-014** [P] **[US3]** Integration test: Admin can create employee, visible in time entry audit
  **File**: `src/pages/admin-employees-page.test.js`
  **Details**: Test: (1) Load admin page, (2) create employee (name="João", badge="E001"), (3) go to operator page, (4) complete time entry, (5) query database, (6) verify time entry has employee_id matching created employee.
  **Acceptance**: End-to-end test passes; employee appears in system; time entry links to correct employee

- [x] **T4-015** [P] **[US4]** Integration test: Admin creates work order, operator tracks time on it
  **File**: `src/pages/admin-workorders-page.test.js`
  **Details**: Test: (1) Create work order (customer="Acme", description="Widget production"), (2) create operation (name="Assemble"), (3) operator tracks time on it, (4) query database, (5) verify time entry links to work order and operation.
  **Acceptance**: End-to-end test passes; work order/operation hierarchy preserved; time entry has correct FKs

- [x] **T4-016** **[US2][US3][US4]** Add navigation to admin pages
  **File**: `src/index.js`, `src/index.html`
  **Details**: Create navigation menu or page selector (tabs or sidebar) linking: Operator Page → Admin Machines → Admin Employees → Admin Work Orders. Wire onclick to swap page content. All pages use same HTML root #app.
  **Acceptance**: Can navigate between all pages; page content updates; state persists per page

---

### PHASE 5: User Story 5 — Operation Management

**User Story**: "As an administrator, I want to create operations within work orders so that I can break down jobs into specific tasks."

**Acceptance Criteria** (from spec.md):
- SC-004 (implicit): Operations selectable in operator UI when work order selected

**Acceptance Criteria** (Independent Testing):
- IT-US5-001: Cannot create operation with duplicate sequence number per work order
- IT-US5-002: Deleting work order deletes its operations (CASCADE or manual cleanup)
- IT-US5-003: Operation sequence displayed in correct order in dropdown

---

- [x] **T5-001** **[US5]** Create operation admin page (CRUD UI within WorkOrder)
  **File**: `src/pages/admin-operations-page.js`
  **Details**: Implement AdminOperationsPage class: (1) select work order dropdown, (2) when selected, display table of operations (id, name, sequence_number, estimated_duration, description), (3) "Add Operation" form (name required, sequence required, estimated_duration optional, description optional), (4) edit and delete actions. Wire to operation-service.
  **Acceptance**: Work order dropdown populates; operations table updates on WO selection; add validates sequence uniqueness per WO; edit updates; delete removes; persists

- [x] **T5-002** **[US5]** Implement operation form with validation (FR-007)
  **File**: `src/pages/admin-operations-page.js` (form component)
  **Details**: Create form: <input name> (required, max 100 chars), <input sequence> (required, positive integer), <input estimated_duration> (optional, positive integer minutes), <input description> (optional, max 200 chars). Submit: validate sequence uniqueness per WO, call operation-service.create(), show success/error.
  **Acceptance**: Form validates all fields; sequence must be positive integer; uniqueness enforced per WO; success message; database reflects new operation

- [x] **T5-003** **[US5]** Implement operation table with edit/delete (FR-008)
  **File**: `src/pages/admin-operations-page.js` (table component)
  **Details**: Create table: columns [id, name, sequence, estimated_duration, description, actions]. Actions: edit (form), delete. Sort by sequence_number. Warn if operation has time entries before delete (referential integrity).
  **Acceptance**: Table shows operations sorted by sequence; edit updates; delete prevents if time entries exist; table updates after changes; persists

- [x] **T5-004** **[US5]** Contract test: Operation service CRUD matches api-contracts.md
  **File**: `src/services/operation-service.test.js`
  **Details**: Test: getAll(workOrderId), create(workOrderId, name, sequence), update(id, updates), getByWorkOrder(workOrderId). Verify: methods exist, FK validation (workOrderId must exist), sequence uniqueness per WO enforced, events emit correctly.
  **Acceptance**: All 4 tests pass; sequence uniqueness per WO verified (same WO can't have two seq #1); FK validation works

- [x] **T5-005** **[US5]** Integration test: Operations display in operator dropdown when WO selected
  **File**: `src/pages/operator-page.test.js` (enhancement)
  **Details**: Test: (1) Admin creates WO, (2) admin creates 3 operations in order (seq 1, 2, 3), (3) operator selects WO, (4) operation dropdown populates, (5) verify all 3 operations present, (6) verify sorted by sequence, (7) select one, start/stop timer, (8) verify time entry has operation_id.
  **Acceptance**: End-to-end test passes; operations appear in dropdown sorted; time entry links to correct operation

- [x] **T5-006** **[US5]** Add operations page to navigation
  **File**: `src/index.js`, `src/index.html`
  **Details**: Add "Admin Operations" tab/link to main navigation menu. Wire to swap page content to AdminOperationsPage.
  **Acceptance**: Can navigate to Admin Operations page; page loads; WO dropdown functional

---

### PHASE 6: Polish, Testing, and Documentation

**Acceptance Criteria**:
- ESLint reports 0 errors (all functions complexity <5, all code follows style guide)
- Vitest coverage >80% (all services, components, pages tested)
- Accessibility: semantic HTML, keyboard navigation, ARIA labels on all forms
- Performance: database queries <100ms, timer accurate ±1 second, UI responsive <300ms
- User documentation: setup guide, troubleshooting, configuration examples
- Developer documentation: architecture diagram, service contracts, testing strategy

---

- [x] **T6-001** [P] **Polish**: Add global error boundary and error display overlay
  **File**: `src/index.js`, `src/components/error-display.js`
  **Details**: Add window.addEventListener('error', handler) to catch unhandled exceptions; display ErrorDisplay overlay with "Reload page?" option. Log to console for debugging.
  **Acceptance**: Unhandled errors don't crash app; error overlay displays; page reloadable; no console errors

- [x] **T6-002** [P] **Polish**: Add confirmation dialogs for destructive actions
  **File**: `src/pages/admin-*.js`
  **Details**: Before delete/deactivate operations: show modal confirm dialog "Are you sure? This cannot be undone." Wire to browser's confirm() or custom modal component. Cancel should close dialog.
  **Acceptance**: Confirm dialogs appear before delete; cancel prevents action; confirm proceeds

- [x] **T6-003** [P] **Polish**: Add loading spinners during long operations
  **File**: `src/components/loading-spinner.js`
  **Details**: Create LoadingSpinner component: <div class="spinner"> with CSS animation. Show during database operations (insert, query, update). Hide on completion/error.
  **Acceptance**: Spinner appears during database calls; disappears after complete; no layout shift

- [x] **T6-004** [P] **Polish**: Add keyboard navigation support (Tab, Enter, Esc)
  **File**: `src/components/*.js`
  **Details**: Ensure all buttons/inputs Tab-accessible; Enter submits forms; Esc closes modals. Test with Tab key navigation through full UI.
  **Acceptance**: Full keyboard navigation works; Tab cycles through all interactive elements; Enter activates buttons/forms; Esc closes dialogs

- [x] **T6-005** [P] **Polish**: Add ARIA labels and semantic HTML
  **File**: `src/pages/operator-page.js`, `src/pages/admin-*.js`
  **Details**: Add aria-label to all buttons; use <label for="id"> for form fields; use semantic <button>, <form>, <table>. Run axe accessibility scan.
  **Acceptance**: axe scan reports 0 critical/serious issues; all form inputs have labels; all buttons have aria-label or text

- [x] **T6-006** [P] **Polish**: Add success/info toast notifications
  **File**: `src/components/toast.js`
  **Details**: Create Toast component: shows brief message (success/warning/error) for 3 seconds then auto-dismisses. Position bottom-right. Queue multiple toasts.
  **Acceptance**: Toasts appear on user actions (create, update, delete); auto-dismiss after 3s; multiple toasts don't overlap

- [x] **T6-007** [P] **Testing**: Add ESLint pre-commit hook
  **File**: `.husky/pre-commit`
  **Details**: Configure npm run lint to run on git commit; block commit if errors. Add .husky/ to project.
  **Acceptance**: `git commit` runs eslint; blocks on errors; allows on pass

- [x] **T6-008** [P] **Testing**: Add 100% service contract test coverage
  **File**: `src/services/**/*.test.js`
  **Details**: Ensure every exported method has ≥1 test. Cover: happy path, error cases, event emissions. Use vitest to generate coverage report. Target >80% lines covered.
  **Acceptance**: `npm run coverage` shows >80% for all services; 0 uncovered lines in services/

- [x] **T6-009** [P] **Testing**: Add integration tests for all user story workflows
  **File**: `src/pages/**/*.test.js`
  **Details**: Create integration tests for: US1 (operator time tracking workflow), US2-4 (admin create/edit/delete workflows), US5 (operations in WO). Each test goes end-to-end: setup → action → verify database.
  **Acceptance**: `npm test` runs all integration tests; all pass; ≥1 test per user story

- [x] **T6-010** [P] **Testing**: Add timer precision test (5-minute duration)
  **File**: `src/services/timer-service.test.js`
  **Details**: Test: start timer, run 5 minutes actual time, stop, verify elapsed within ±2 seconds. Simulate pause/resume cycles. Test across browser tab switches (background execution).
  **Acceptance**: Long-running timer test passes; no drift beyond ±2 seconds; pause/resume accurate

- [x] **T6-011** [P] **Documentation**: Create user guide (quickstart.md already exists)
  **File**: `docs/USER_GUIDE.md` or reference quickstart.md
  **Details**: Document for operators: (1) How to select machine/WO/operation, (2) How to start/pause/stop timer, (3) How to view time entries. For admins: (1) How to create machines, (2) How to create employees, (3) How to create work orders and operations.
  **Acceptance**: Guide covers both operator and admin workflows with screenshots/examples; clear instructions

- [x] **T6-012** [P] **Documentation**: Create developer guide (code architecture)
  **File**: `docs/ARCHITECTURE.md`
  **Details**: Document: (1) Service layer architecture (database → CRUD services → event system), (2) Data flow (operator UI → timer-service → time-entry-service → database), (3) File structure and responsibilities, (4) Adding a new entity (example: create new CRUD service, wire to page, add tests).
  **Acceptance**: Guide explains how new features integrate; developers can add entity following pattern; >2K words

- [x] **T6-013** [P] **Documentation**: Create database schema documentation
  **File**: `docs/SCHEMA.md` or reference data-model.md
  **Details**: Document: (1) Entity relationship diagram (ERM), (2) SQL schema with constraints/indexes, (3) Example data lifecycle (employee creation → time entry), (4) Query examples (active employees, time today, etc.).
  **Acceptance**: Documentation includes ERD, all 5 CREATE TABLE statements, constraints, 5+ query examples

- [x] **T6-014** **Polish**: Run ESLint on all files and fix violations
  **File**: All src/
  **Details**: Execute `npm run lint -- --fix` to auto-fix errors; manually review and fix any remaining. Target: 0 errors, 0 warnings. Commit.
  **Acceptance**: `npm run lint` reports 0 errors, 0 warnings

- [x] **T6-015** **Polish**: Optimize database query performance
  **File**: `src/services/**/*.js`, `src/db/database.js`
  **Details**: Profile database queries using browser DevTools. Verify all queries complete <100ms. Add indexes if needed. Test with 1000+ time entries in database.
  **Acceptance**: All queries <100ms measured in DevTools; no N+1 queries; indexes verified in EXPLAIN QUERY PLAN

- [x] **T6-016** **Polish**: Add performance monitoring and logging
  **File**: `src/utils/performance-logger.js`
  **Details**: Create logger: track service method execution time, database query time, UI render time. Log to console (dev mode) and localStorage (prod mode). Export to CSV for analysis.
  **Acceptance**: Logger tracks and displays metrics; no performance degradation from logging; metrics exportable

- [x] **T6-017** **Polish**: Create deployment checklist
  **File**: `docs/DEPLOYMENT.md`
  **Details**: Document: (1) Production build (npm run build), (2) Testing production build locally (npm run preview), (3) Static file hosting setup (no backend required), (4) Browser cache invalidation, (5) Monitoring/error tracking setup.
  **Acceptance**: Checklist is comprehensive; developers can deploy following steps; includes rollback procedure

- [x] **T6-018** **Polish**: Add README with all quick links
  **File**: `README.md`
  **Details**: Create root README with: (1) Project overview, (2) Quick start (npm install, npm run dev), (3) Links to docs (quickstart.md, USER_GUIDE.md, ARCHITECTURE.md, SCHEMA.md), (4) Contribution guidelines, (5) License, (6) Support contact.
  **Acceptance**: README complete and professional; all links working; developers can get started in 5 minutes

---

## Summary & Task Statistics

**Total Tasks**: 47
- Phase 1 (Setup): 8 tasks
- Phase 2 (Foundational): 8 tasks
- Phase 3 (US1 - MVP): 18 tasks
- Phase 4 (US2-4 Admin): 16 tasks [can parallelize 9 of these]
- Phase 5 (US5 Operations): 6 tasks
- Phase 6 (Polish): 18 tasks [can parallelize 10 of these]

**Parallelization Opportunities**:
- Phase 1: All 8 tasks independent (mark with [P])
- Phase 2: database.js and storage-adapter.js can start simultaneously; event-system and ID generator independent
- Phase 3: All 6 services can parallelize after database service done; all 5 components can parallelize independently
- Phase 4: 9 tasks marked [P] (3 admin pages + 3 forms + 3 contract tests) can run simultaneously
- Phase 6: 10 tasks marked [P] can parallelize (error handling, accessibility, testing, documentation)

**Estimated Timeline** (with parallel execution):
- Phase 1: 1-2 days (1 person, all tasks sequential)
- Phase 2: 2-3 days (1 person, some parallelization)
- Phase 3: 4-6 days (2-3 people can parallelize services + components; integrate before page logic)
- Phase 4: 4-5 days (3-4 people; 9 parallelizable tasks)
- Phase 5: 2-3 days (1-2 people)
- Phase 6: 3-4 days (2-3 people; 10 parallelizable tasks)

**Total (1 person sequential)**: ~16-23 days

**MVP Scope** (fastest to market):
- Phase 1 ✅ + Phase 2 ✅ + Phase 3 ✅ = **~10 days** for operator time tracking system
- Phase 4-5-6 can follow in subsequent releases

**Quality Gates**:
1. After Phase 2: Database and event system unit tests passing; all db operations verified
2. After Phase 3: Timer accuracy ±2 seconds verified; operator workflow end-to-end tested; >80% coverage
3. After Phase 4-5: All admin workflows tested; referential integrity constraints verified
4. After Phase 6: 0 ESLint errors; >80% coverage; accessibility audit passed; performance <100ms queries

---

## Appendix: Independent Testing Criteria

### Per User Story (for external QA/acceptance testing):

**US1 - Operator Time Tracking**:
- Operator can complete time entry in <10 seconds (3 clicks: select WO → select op → play/stop)
- Timer accuracy ±2 seconds for 10-second entry, 5-minute entry, and pause/resume cycle
- Changing machine mid-timer does NOT stop timer; elapsed preserved
- Cannot submit time entry with elapsed=0 or operation unselected; system shows error message
- All time entry fields populated in database (employee_id, machine_id, work_order_id, operation_id, start_time, end_time, elapsed)

**US2 - Machine Management**:
- Cannot create duplicate machine names; system shows error
- Can edit machine name/description; changes persist and reflect in operator dropdown
- Cannot delete machine with active time entries; system shows warning
- Only active machines appear in operator dropdown

**US3 - Employee Management**:
- Cannot create duplicate employee badge numbers; system shows error
- Can edit employee info; changes persist
- Soft-delete (deactivate) hides from operator system but preserves historical time entries
- Active employees only appear in UI; toggle to show inactive for historical review

**US4 - Work Order Management**:
- Can transition work order through status states: active → paused → completed
- Only active work orders appear in operator dropdown
- Can edit work order customer_name/description
- Cannot delete work order with time entries; system shows warning

**US5 - Operation Management**:
- Cannot create duplicate operation sequences within same work order (seq #1 can exist in WO1 and WO2, but not twice in WO1)
- Operations appear in operator UI sorted by sequence number
- Editing operation name updates in operator dropdown
- Time entries link to correct operation (foreign key preserved)

---

**Document Version**: 1.0.0
**Last Updated**: 2025-11-12
**Status**: Ready for implementation — All phases planned, tasks specified, dependencies mapped

