/**
 * Database Service
 * SQLite wrapper using sql.js with IndexedDB persistence
 */

import initSqlJs from 'sql.js';
import { storage } from './storage-adapter.js';
import schema from './schema.sql?raw';

let SQL = null;
let db = null;

const DB_DATA_KEY = 'db-data';

/**
 * Initialize SQLite database and create schema
 * @returns {Promise<void>}
 */
export async function initialize() {
  if (db) {
    return; // Already initialized
  }

  try {
    if (!SQL) {
      SQL = await initSqlJs({
        locateFile: (filename) => {
          if (filename.endsWith('.wasm')) {
            return `https://sql.js.org/dist/${filename}`;
          }
          return filename;
        },
      });
    }

    await storage.initialize();
    await initializeDatabase();
    console.info('Database initialized successfully');
  } catch (error) {
    console.error('Database initialization failed:', error);
    throw error;
  }
}

/**
 * Helper to initialize database (load or create)
 * @returns {Promise<void>}
 */
async function initializeDatabase() {
  const savedData = await storage.load(DB_DATA_KEY);

  if (savedData) {
    const binaryArray = new Uint8Array(Object.values(savedData));
    db = new SQL.Database(binaryArray);
  } else {
    db = new SQL.Database();
    const schema = await loadSchema();
    if (schema) {
      db.run(schema);
      await saveDatabase();
    }
  }
}

/**
 * Load database schema from schema.sql file
 * @returns {Promise<string>}
 */
async function loadSchema() {
  try {
    if (schema) {
      return schema;
    }
    throw new Error('Schema not loaded');
  } catch (error) {
    console.error('Failed to load schema:', error);
    return getDefaultSchema();
  }
}

/**
 * Get default schema as fallback
 * @returns {string} SQL schema
 */
function getDefaultSchema() {
  return getSchemaPart1() + getSchemaPart2();
}

/**
 * Get first part of schema (employees, machines)
 * @returns {string} SQL schema
 */
function getSchemaPart1() {
  return `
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
  `;
}

/**
 * Get second part of schema (operations, time_entries, indexes)
 * @returns {string} SQL schema
 */
function getSchemaPart2() {
  return `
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
    
    CREATE INDEX IF NOT EXISTS idx_time_entries_employee ON time_entries(employee_id);
    CREATE INDEX IF NOT EXISTS idx_time_entries_machine ON time_entries(machine_id);
    CREATE INDEX IF NOT EXISTS idx_time_entries_workorder ON time_entries(work_order_id);
    CREATE INDEX IF NOT EXISTS idx_time_entries_operation ON time_entries(operation_id);
    CREATE INDEX IF NOT EXISTS idx_time_entries_start_time ON time_entries(start_time);
    CREATE INDEX IF NOT EXISTS idx_operations_workorder ON operations(work_order_id);
  `;
}

/**
 * Save database to persistent storage
 * @returns {Promise<void>}
 */
async function saveDatabase() {
  if (!db) {
    throw new Error('Database not initialized');
  }

  try {
    const data = db.export();
    const dataArray = Array.from(data);
    await storage.save(DB_DATA_KEY, dataArray);
  } catch (error) {
    console.error('Failed to save database:', error);
    throw error;
  }
}

/**
 * Insert a record into a table
 * @param {string} tableName - Table name
 * @param {object} record - Record object
 * @returns {Promise<object>} Inserted record
 */
export async function insert(tableName, record) {
  if (!db) {
    throw new Error('Database not initialized');
  }

  try {
    const columns = Object.keys(record);
    const values = Object.values(record);
    const placeholders = columns.map(() => '?').join(',');

    const sql = `
      INSERT INTO ${tableName} (${columns.join(',')})
      VALUES (${placeholders})
    `;

    db.run(sql, values);
    await saveDatabase();

    return record;
  } catch (error) {
    console.error(`Insert failed for ${tableName}:`, error);
    throw error;
  }
}

/**
 * Query records with filtering and options
 * @param {string} tableName - Table name
 * @param {object} filters - WHERE clause filters
 * @param {object} options - Query options (orderBy, direction, limit, offset)
 * @returns {Promise<array>} Array of records
 */
export async function query(tableName, filters = {}, options = {}) {
  if (!db) {
    throw new Error('Database not initialized');
  }

  try {
    const sql = buildQuerySql(tableName, filters, options);
    const filterValues = Object.values(filters);

    const stmt = db.prepare(sql);
    if (filterValues.length > 0) {
      stmt.bind(filterValues);
    }

    const results = [];
    while (stmt.step()) {
      results.push(stmt.getAsObject());
    }

    stmt.free();
    return results;
  } catch (error) {
    console.error(`Query failed for ${tableName}:`, error);
    throw error;
  }
}

/**
 * Helper to build SELECT query
 * @param {string} tableName - Table name
 * @param {object} filters - WHERE clause filters
 * @param {object} options - Query options
 * @returns {string} SQL query
 */
function buildQuerySql(tableName, filters, options) {
  let sql = `SELECT * FROM ${tableName}`;
  sql = applyWhereClause(sql, filters);
  sql = applyOrderByClause(sql, options);
  sql = applyLimitClause(sql, options);
  return sql;
}

/**
 * Apply WHERE clause to SQL
 * @param {string} sql - Base SQL
 * @param {object} filters - Filters
 * @returns {string} SQL with WHERE clause
 */
function applyWhereClause(sql, filters) {
  const filterKeys = Object.keys(filters);
  if (filterKeys.length > 0) {
    const whereClauses = filterKeys.map((key) => `${key} = ?`);
    return `${sql} WHERE ${whereClauses.join(' AND ')}`;
  }
  return sql;
}

/**
 * Apply ORDER BY clause to SQL
 * @param {string} sql - Base SQL
 * @param {object} options - Options
 * @returns {string} SQL with ORDER BY clause
 */
function applyOrderByClause(sql, options) {
  if (options.orderBy) {
    const direction = options.direction === 'DESC' ? 'DESC' : 'ASC';
    return `${sql} ORDER BY ${options.orderBy} ${direction}`;
  }
  return sql;
}

/**
 * Apply LIMIT and OFFSET to SQL
 * @param {string} sql - Base SQL
 * @param {object} options - Options
 * @returns {string} SQL with LIMIT/OFFSET clauses
 */
function applyLimitClause(sql, options) {
  let result = sql;
  if (options.limit) {
    result += ` LIMIT ${options.limit}`;
  }
  if (options.offset) {
    result += ` OFFSET ${options.offset}`;
  }
  return result;
}

/**
 * Query a single record
 * @param {string} tableName - Table name
 * @param {object} filters - WHERE clause filters
 * @returns {Promise<object|null>} First matching record or null
 */
export async function queryOne(tableName, filters) {
  const results = await query(tableName, filters, { limit: 1 });
  return results.length > 0 ? results[0] : null;
}

/**
 * Update a record
 * @param {string} tableName - Table name
 * @param {string} id - Record ID
 * @param {object} updates - Fields to update
 * @returns {Promise<object>} Updated record
 */
export async function update(tableName, id, updates) {
  if (!db) {
    throw new Error('Database not initialized');
  }

  try {
    const updateKeys = Object.keys(updates);
    const setClauses = updateKeys.map((key) => `${key} = ?`);
    const values = [...Object.values(updates), id];

    const sql = `
      UPDATE ${tableName}
      SET ${setClauses.join(',')}
      WHERE id = ?
    `;

    db.run(sql, values);
    await saveDatabase();

    return { id, ...updates };
  } catch (error) {
    console.error(`Update failed for ${tableName}:`, error);
    throw error;
  }
}

/**
 * Delete a record
 * @param {string} tableName - Table name
 * @param {string} id - Record ID
 * @returns {Promise<void>}
 */
export async function remove(tableName, id) {
  if (!db) {
    throw new Error('Database not initialized');
  }

  try {
    const sql = `DELETE FROM ${tableName} WHERE id = ?`;
    db.run(sql, [id]);
    await saveDatabase();
  } catch (error) {
    console.error(`Delete failed for ${tableName}:`, error);
    throw error;
  }
}

/**
 * Execute raw SQL query
 * @param {string} sql - SQL query
 * @param {array} values - Query parameters
 * @returns {Promise<array>} Query results
 */
export async function raw(sql, values = []) {
  if (!db) {
    throw new Error('Database not initialized');
  }

  try {
    const stmt = db.prepare(sql);
    if (values.length > 0) {
      stmt.bind(values);
    }

    const results = [];
    while (stmt.step()) {
      results.push(stmt.getAsObject());
    }

    stmt.free();
    return results;
  } catch (error) {
    console.error('Raw query failed:', error);
    throw error;
  }
}

/**
 * Close database connection and persist data
 * @returns {Promise<void>}
 */
export async function close() {
  if (db) {
    await saveDatabase();
    db.close();
    db = null;
  }
}

// Export for testing
export { db as getDb };
