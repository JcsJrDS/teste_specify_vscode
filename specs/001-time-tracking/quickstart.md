# Quick Start Guide: Time Tracking System

**Phase**: Phase 1 (Design)
**Date**: 2025-11-12
**Feature**: 001-time-tracking

## Overview

This guide provides everything needed to build, run, and test the time tracking system locally. The application is a self-contained web SPA (Single Page Application) with no backend dependencies.

---

## Prerequisites

- **Node.js**: v18+ (for Vite and tooling)
- **npm** or **pnpm**: Package manager
- **Modern browser**: Chrome 90+, Firefox 88+, Safari 14+, or Edge 90+
- **Git**: For version control

---

## Project Setup

### 1. Initialize Project Structure

```bash
# From repository root
mkdir -p time-tracking-app
cd time-tracking-app

# Create directory structure
mkdir -p src/{pages,components,services,utils,styles}
mkdir -p tests/{unit,integration,contract}
mkdir -p public
```

### 2. Install Dependencies

```bash
# Initialize package.json
npm init -y

# Install dev dependencies
npm install --save-dev vite vitest jsdom @vitest/ui

# Install production dependencies
npm install sql.js
```

### 3. Configure Vite

**vite.config.js**:
```javascript
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 5173,
    open: true
  },
  build: {
    target: 'ES2020',
    minify: 'terser'
  }
});
```

### 4. Configure Vitest

**vitest.config.js**:
```javascript
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      all: true,
      lines: 80,
      statements: 80
    }
  }
});
```

### 5. Configure ESLint

**.eslintrc.json**:
```json
{
  "env": {
    "browser": true,
    "es2021": true,
    "node": true
  },
  "extends": "eslint:recommended",
  "parserOptions": {
    "ecmaVersion": 12,
    "sourceType": "module"
  },
  "rules": {
    "max-len": ["warn", { "code": 100 }],
    "complexity": ["warn", 5],
    "no-console": "warn",
    "no-unused-vars": ["error", { "argsIgnorePattern": "^_" }]
  }
}
```

### 6. Update package.json Scripts

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "coverage": "vitest --coverage",
    "lint": "eslint src tests"
  }
}
```

---

## Project Structure

```
time-tracking-app/
├── index.html                   # Entry point
├── vite.config.js              # Vite configuration
├── vitest.config.js            # Test configuration
├── .eslintrc.json              # Linting configuration
├── package.json
├── package-lock.json
│
├── src/
│   ├── main.js                 # App initialization
│   ├── styles/
│   │   └── app.css             # Global styles
│   ├── pages/
│   │   ├── operator-page.js    # Operator timer interface
│   │   ├── admin-machines.js   # Machine management
│   │   ├── admin-employees.js  # Employee management
│   │   ├── admin-workorders.js # Work order management
│   │   ├── admin-operations.js # Operation management
│   │   └── login-page.js       # Employee login
│   ├── components/
│   │   ├── timer-display.js    # Timer UI
│   │   ├── form-builder.js     # Dynamic form generator
│   │   ├── table-view.js       # Reusable table component
│   │   ├── dropdown-selector.js # Dropdown component
│   │   ├── nav-bar.js          # Navigation
│   │   └── notification.js     # Toast notifications
│   ├── services/
│   │   ├── database.js         # SQLite wrapper (sql.js + IndexedDB)
│   │   ├── timer-service.js    # Timer logic
│   │   ├── validation.js       # Form validation
│   │   ├── time-entry.js       # Time entry CRUD
│   │   ├── machine.js          # Machine CRUD
│   │   ├── employee.js         # Employee CRUD
│   │   ├── workorder.js        # Work order CRUD
│   │   └── operation.js        # Operation CRUD
│   └── utils/
│       ├── format-time.js      # Time formatting
│       ├── storage.js          # IndexedDB wrapper
│       └── constants.js        # App constants
│
├── tests/
│   ├── unit/
│   │   ├── timer-service.test.js
│   │   ├── format-time.test.js
│   │   └── validation.test.js
│   ├── integration/
│   │   ├── database.integration.test.js
│   │   ├── time-entry.integration.test.js
│   │   └── crud-operations.integration.test.js
│   └── contract/
│       └── database-schema.contract.test.js
│
└── public/
    └── favicon.ico
```

---

## Running the Application

### Development Mode

```bash
npm run dev
```

Opens browser at `http://localhost:5173/` with hot-module reloading.

**First Run**:
1. Browser initializes SQLite database in IndexedDB
2. Login page appears (choose "Admin" or "Operator" mode for testing)
3. Admin mode: Configure machines, employees, work orders
4. Operator mode: Select configured items and start tracking time

### Building for Production

```bash
npm run build
```

Outputs optimized bundle to `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

Serves production build locally at `http://localhost:4173/`.

---

## Testing

### Unit Tests

```bash
npm test -- tests/unit/
```

Tests utility functions, validation, timer logic in isolation.

**Coverage targets**: 80%+ for new modules

### Integration Tests

```bash
npm test -- tests/integration/
```

Tests complete workflows:
- Create employee → Login → Start timer → Save entry
- Lookup operations by work order
- Query active timers

### Contract Tests

```bash
npm test -- tests/contract/
```

Verifies database schema:
- All tables exist with correct columns
- All indexes present
- Foreign key constraints active

### All Tests with Coverage

```bash
npm run coverage
```

Generates HTML coverage report in `coverage/` directory.

---

## Database Initialization

### First Application Load

1. Database service checks if schema exists in IndexedDB
2. If not, executes `CREATE TABLE` statements
3. Seeds indexes
4. Stores schema version in `schema_versions` table

### Manual Schema Reset (Development Only)

```javascript
// In browser console
await database.reset(); // Deletes all tables and data
await database.initialize(); // Recreates schema
```

---

## User Workflows

### Admin: Setup

1. **Login**: Select "Admin" mode
2. **Create Machines**:
   - Navigate to "Machines" section
   - Click "Add Machine"
   - Enter name (e.g., "CNC-001"), description
   - Save
3. **Create Employees**:
   - Navigate to "Employees"
   - Click "Add Employee"
   - Enter name, badge number, role, department
   - Save
4. **Create Work Orders**:
   - Navigate to "Work Orders"
   - Click "Add"
   - Enter ID (e.g., "OS-2025-001"), customer name, description
   - Save
5. **Create Operations**:
   - Navigate to "Operations"
   - Select a work order
   - Click "Add Operation"
   - Enter name (e.g., "Drilling"), sequence, estimated minutes
   - Save

### Operator: Time Tracking

1. **Login**: Select "Operator" mode
2. **Select Machine**: From dropdown, choose active machine (e.g., "CNC-001")
3. **Select Work Order**: From dropdown, choose work order (e.g., "OS-2025-001")
4. **Select Operation**: Dropdown populates operations for selected work order
5. **Start Timer**: Click "Play" button
   - Timer displays MM:SS format
   - Updates every second
6. **Pause** (optional): Click "Pause" to temporarily stop timer
   - Timer freezes
7. **Resume** (optional): Click "Play" again to continue from paused time
8. **Stop**: Click "Stop" to finalize time entry
   - Saves to database
   - Shows confirmation
   - Timer resets
9. **New Entry**: Repeat from step 2 for another work order/operation

---

## Architecture Overview

```
┌─────────────────────────────────────────────────┐
│           index.html (Entry Point)              │
└──────────────────┬──────────────────────────────┘
                   │
                   ↓
┌──────────────────────────────────────────────────┐
│   main.js (App Initialization)                  │
│   - Load pages based on route                    │
│   - Initialize services                          │
└──────────────────┬───────────────────────────────┘
                   │
        ┌──────────┴──────────┐
        ↓                     ↓
┌──────────────────┐  ┌───────────────────┐
│  Pages/          │  │  Services/        │
│  (UI Layers)     │  │  (Business Logic) │
│  - operator-page │  │  - database.js    │
│  - admin-*       │  │  - timer-service  │
│  - login-page    │  │  - CRUD services  │
└─────────┬────────┘  │  - validation     │
          │           └────────┬──────────┘
          ↓                    ↓
     ┌────────────────────────────────┐
     │  Components/ (UI Components)   │
     │  - timer-display               │
     │  - form-builder                │
     │  - table-view                  │
     │  - dropdown-selector           │
     └────────────┬───────────────────┘
                  │
                  ↓
     ┌────────────────────────────────┐
     │  Utils/ & Storage/             │
     │  - format-time                 │
     │  - storage.js (IndexedDB)      │
     │  - constants                   │
     └────────────┬───────────────────┘
                  │
                  ↓
     ┌────────────────────────────────┐
     │  sql.js (SQLite)               │
     │  ↓                             │
     │  IndexedDB (Browser Storage)   │
     └────────────────────────────────┘
```

---

## Performance Tuning (Development)

### Optimize Slow Queries

Use browser DevTools Timeline:
1. Open DevTools (F12)
2. Go to "Performance" tab
3. Record while interacting with app
4. Look for slow database operations
5. Add indexes to frequently-queried fields

### Monitor Memory Usage

1. Open DevTools
2. Go to "Memory" tab
3. Take heap snapshot before and after operations
4. Compare for leaks

### Profile CPU

1. Open DevTools
2. Go to "Performance" tab
3. Record user interaction
4. Identify functions with high self-time
5. Optimize or split into smaller functions (complexity < 5)

---

## Troubleshooting

### "Database initialization failed"
- Check browser IndexedDB quota (DevTools → Storage → IndexedDB)
- Try manual reset: `await database.reset()`
- Clear browser cache and reload

### "Timer not updating"
- Check if page is in focus (browsers throttle inactive tabs)
- Verify timer-service instance is not null
- Check browser console for errors

### "Can't create employee / machine / work order"
- Verify unique constraints (badge_number, machine name, work order ID)
- Check error message in notification
- Check validation in browser console

### "Dropdown is empty"
- Verify admin created items first
- Check database indexes: Run `npm run coverage` and inspect database.test.js
- Manually verify data: `await machineService.getAll()` in console

### "Time entry not saved"
- Check elapsed time > 0 seconds
- Verify work order and operation selected
- Check browser storage quota
- Review database integration tests for reference

---

## Next Steps

1. **Phase 2**: Generate task breakdown (`tasks.md`) for implementation
2. **Development**: Start with setup tasks (project structure, dependencies, Vite config)
3. **TDD Workflow**: Write tests first (contract tests for schema, unit tests for utilities)
4. **Implementation**: Build services, then UI pages
5. **Validation**: Run all tests; confirm coverage > 80%
6. **Performance**: Execute performance baseline tests
7. **Deployment**: Build and serve from static host (no backend required)

---

## File Templates

### Page Template (src/pages/example-page.js)

```javascript
export class ExamplePage {
  constructor(container, services) {
    this.container = container;
    this.services = services;
  }

  async render() {
    this.container.innerHTML = `
      <div class="page-header">
        <h1>Page Title</h1>
      </div>
      <div class="page-content" id="content">
        <!-- Content here -->
      </div>
    `;
    
    this.attachEventListeners();
  }

  attachEventListeners() {
    // Add event handlers
  }

  async cleanup() {
    // Cleanup if needed
  }
}
```

### Service Template (src/services/example-service.js)

```javascript
export class ExampleService extends EventTarget {
  constructor(database) {
    super();
    this.db = database;
  }

  async create(data) {
    try {
      const result = await this.db.insert('table_name', data);
      this.dispatchEvent(new CustomEvent('example-created', { detail: result }));
      return result;
    } catch (error) {
      this.dispatchEvent(new CustomEvent('error', { detail: { message: error.message } }));
      throw error;
    }
  }

  async getAll() {
    return await this.db.query('table_name', {}, { orderBy: 'name' });
  }
}
```

### Component Template (src/components/example-component.js)

```javascript
export function createExampleComponent(data, onAction) {
  const element = document.createElement('div');
  element.className = 'example-component';
  element.innerHTML = `
    <div class="component-header">${data.title}</div>
    <div class="component-body">${data.content}</div>
    <button class="btn" id="actionBtn">Action</button>
  `;

  element.querySelector('#actionBtn').addEventListener('click', onAction);

  return element;
}
```

---

## Additional Resources

- **SQL.js Docs**: https://sql.js.org/
- **Vite Docs**: https://vitejs.dev/
- **IndexedDB MDN**: https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API
- **Vitest Docs**: https://vitest.dev/

---

**Status**: ✅ Phase 1 Design Complete

Ready for Phase 2 task breakdown (`/speckit.tasks` command).
