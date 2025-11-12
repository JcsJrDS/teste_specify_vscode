/**
 * Employee Service
 * Manages employee CRUD operations and lifecycle
 */

import * as db from '../db/database.js';
import { eventEmitter } from './event-system.js';
import { validateBadgeFormat, validateEmployeeName } from './validation-service.js';
import { generateEmployeeId } from '../utils/id-generator.js';

/**
 * Get all employees (active and inactive)
 * @returns {Promise<array>} All employees
 */
export async function getAll() {
  return db.query('employees', {}, { orderBy: 'name', direction: 'ASC' });
}

/**
 * Get only active employees
 * @returns {Promise<array>} Active employees
 */
export async function getActive() {
  return db.query('employees', { active_status: 1 }, { orderBy: 'name', direction: 'ASC' });
}

/**
 * Get employee by badge number
 * @param {string} badge - Badge number
 * @returns {Promise<object|null>} Employee or null
 */
export async function getByBadge(badge) {
  return db.queryOne('employees', { badge_number: badge });
}

/**
 * Create new employee
 * @param {string} name - Employee name
 * @param {string} badge - Badge number
 * @param {object} options - Optional fields (role, department)
 * @returns {Promise<object>} Created employee
 */
export async function create(name, badge, options = {}) {
  const nameValidation = validateEmployeeName(name);
  if (!nameValidation.valid) {
    throw new Error(nameValidation.error);
  }

  const badgeValidation = validateBadgeFormat(badge);
  if (!badgeValidation.valid) {
    throw new Error(badgeValidation.error);
  }

  const id = generateEmployeeId();
  const employee = {
    id,
    name,
    badge_number: badge,
    role: options.role || null,
    department: options.department || null,
    active_status: 1,
  };

  await db.insert('employees', employee);
  eventEmitter.emit('employee-created', { id, name, badge });

  return employee;
}

/**
 * Validate employee updates before applying
 * @param {object} updates - Fields to update
 * @returns {Promise<void>}
 * @throws {Error} If validation fails
 */
async function validateUpdates(updates) {
  if (updates.name) {
    const nameValidation = validateEmployeeName(updates.name);
    if (!nameValidation.valid) {
      throw new Error(nameValidation.error);
    }
  }

  if (updates.badge_number) {
    const badgeValidation = validateBadgeFormat(updates.badge_number);
    if (!badgeValidation.valid) {
      throw new Error(badgeValidation.error);
    }
  }
}

/**
 * Update employee
 * @param {string} id - Employee ID
 * @param {object} updates - Fields to update
 * @returns {Promise<object>} Updated employee
 */
export async function update(id, updates) {
  const employee = await db.queryOne('employees', { id });
  if (!employee) {
    throw new Error(`Employee ${id} not found`);
  }

  await validateUpdates(updates);

  await db.update('employees', id, updates);
  eventEmitter.emit('employee-updated', { id, ...updates });

  return { ...employee, ...updates };
}

/**
 * Deactivate employee (soft delete)
 * @param {string} id - Employee ID
 * @returns {Promise<object>} Updated employee
 */
export async function deactivate(id) {
  return update(id, { active_status: 0 });
}

/**
 * Reactivate employee
 * @param {string} id - Employee ID
 * @returns {Promise<object>} Updated employee
 */
export async function activate(id) {
  return update(id, { active_status: 1 });
}

/**
 * Delete employee (hard delete - use with caution)
 * @param {string} id - Employee ID
 * @returns {Promise<void>}
 */
export async function remove(id) {
  await db.remove('employees', id);
  eventEmitter.emit('employee-deleted', { id });
}

// Event listeners for other services
eventEmitter.addEventListener('employee-created', (event) => {
  console.info(`Employee created: ${event.detail.name} (${event.detail.badge})`);
});
