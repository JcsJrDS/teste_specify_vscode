-- Database Schema: Time Tracking System
-- Created: 2025-11-12
-- All timestamps stored in ISO 8601 format (UTC)

CREATE TABLE IF NOT EXISTS employees (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    badge_number TEXT NOT NULL UNIQUE,
    role TEXT,
    department TEXT,
    active_status INTEGER DEFAULT 1,
    created_date TEXT DEFAULT (datetime('now')),
    last_updated TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS machines (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    created_date TEXT DEFAULT (datetime('now')),
    last_updated TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS work_orders (
    id TEXT PRIMARY KEY,
    customer_name TEXT NOT NULL,
    project_description TEXT,
    status TEXT DEFAULT 'active',
    created_date TEXT DEFAULT (datetime('now')),
    completion_date TEXT,
    last_updated TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS operations (
    id TEXT PRIMARY KEY,
    work_order_id TEXT NOT NULL,
    name TEXT NOT NULL,
    sequence_number INTEGER NOT NULL,
    estimated_duration_minutes INTEGER,
    description TEXT,
    created_date TEXT DEFAULT (datetime('now')),
    last_updated TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (work_order_id) REFERENCES work_orders(id) ON DELETE RESTRICT,
    UNIQUE(work_order_id, sequence_number)
);

CREATE TABLE IF NOT EXISTS time_entries (
    id TEXT PRIMARY KEY,
    employee_id TEXT NOT NULL,
    machine_id TEXT NOT NULL,
    work_order_id TEXT NOT NULL,
    operation_id TEXT,
    start_time TEXT NOT NULL,
    end_time TEXT,
    elapsed_time_seconds INTEGER,
    created_timestamp TEXT DEFAULT (datetime('now')),
    notes TEXT,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE RESTRICT,
    FOREIGN KEY (machine_id) REFERENCES machines(id) ON DELETE RESTRICT,
    FOREIGN KEY (work_order_id) REFERENCES work_orders(id) ON DELETE RESTRICT,
    FOREIGN KEY (operation_id) REFERENCES operations(id) ON DELETE SET NULL
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_time_entries_employee ON time_entries(employee_id);
CREATE INDEX IF NOT EXISTS idx_time_entries_machine ON time_entries(machine_id);
CREATE INDEX IF NOT EXISTS idx_time_entries_workorder ON time_entries(work_order_id);
CREATE INDEX IF NOT EXISTS idx_time_entries_operation ON time_entries(operation_id);
CREATE INDEX IF NOT EXISTS idx_time_entries_start_time ON time_entries(start_time);
CREATE INDEX IF NOT EXISTS idx_operations_workorder ON operations(work_order_id);
