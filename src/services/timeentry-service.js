/**
 * Time Entry Service
 * Manages time entry CRUD with comprehensive audit trail
 */

import * as db from '../db/database.js';
import { eventEmitter } from './event-system.js';
import { generateTimeEntryId } from '../utils/id-generator.js';
import { toISO8601, getStartOfDay, getEndOfDay } from '../utils/date-utils.js';

/**
 * Check required time entry fields
 * @param {string} employeeId - Employee ID
 * @param {string} machineId - Machine ID
 * @param {string} workOrderId - Work order ID
 * @returns {void}
 * @throws {Error} If any required field missing
 */
function checkRequiredFields(employeeId, machineId, workOrderId) {
  if (!employeeId || !machineId || !workOrderId) {
    throw new Error('Employee ID, Machine ID, and Work Order ID are required');
  }
}

/**
 * Check elapsed time is valid
 * @param {number} elapsedSeconds - Elapsed seconds
 * @returns {void}
 * @throws {Error} If elapsed time invalid
 */
function checkElapsedTimeValid(elapsedSeconds) {
  if (!Number.isInteger(elapsedSeconds) || elapsedSeconds <= 0) {
    throw new Error('Elapsed seconds must be a positive integer');
  }
}

/**
 * Validate time entry creation inputs
 * @param {string} employeeId - Employee ID
 * @param {string} machineId - Machine ID
 * @param {string} workOrderId - Work order ID
 * @param {number} elapsedSeconds - Elapsed seconds
 * @returns {void}
 * @throws {Error} If validation fails
 */
function validateCreation(employeeId, machineId, workOrderId, elapsedSeconds) {
  checkRequiredFields(employeeId, machineId, workOrderId);
  checkElapsedTimeValid(elapsedSeconds);
}

/**
 * Create new time entry (immutable once created)
 * @param {string} employeeId - Employee ID
 * @param {string} machineId - Machine ID
 * @param {string} workOrderId - Work order ID
 * @param {number} elapsedSeconds - Total elapsed seconds
 * @param {object} options - Optional fields (operationId, notes, startTime, endTime)
 * @returns {Promise<object>} Created time entry
 */
export async function create(employeeId, machineId, workOrderId, elapsedSeconds, options = {}) {
  validateCreation(employeeId, machineId, workOrderId, elapsedSeconds);

  // Calculate start and end times
  const endTime = new Date();
  const startTime = new Date(endTime.getTime() - elapsedSeconds * 1000);

  const id = generateTimeEntryId();
  const entry = {
    id,
    employee_id: employeeId,
    machine_id: machineId,
    work_order_id: workOrderId,
    operation_id: options.operationId || null,
    start_time: toISO8601(startTime),
    end_time: toISO8601(endTime),
    elapsed_time_seconds: elapsedSeconds,
    notes: options.notes || null,
  };

  await db.insert('time_entries', entry);
  eventEmitter.emit('time-entry-created', {
    id,
    employeeId,
    machineId,
    workOrderId,
    elapsedSeconds,
  });

  return entry;
}

/**
 * Query time entries with filtering
 * @param {object} filters - Filter criteria (employee_id, machine_id, workorder_id, etc.)
 * @param {object} options - Query options (limit, offset, orderBy)
 * @returns {Promise<array>} Time entries matching filters
 */
export async function query(filters = {}, options = {}) {
  return db.query('time_entries', filters, {
    orderBy: options.orderBy || 'start_time',
    direction: options.direction || 'DESC',
    limit: options.limit,
    offset: options.offset,
  });
}

/**
 * Get single time entry by ID
 * @param {string} id - Time entry ID
 * @returns {Promise<object|null>} Time entry or null
 */
export async function queryOne(id) {
  return db.queryOne('time_entries', { id });
}

/**
 * Get all time entries for an employee today
 * @param {string} employeeId - Employee ID
 * @returns {Promise<array>} Today's time entries
 */
export async function getEmployeeTimeToday(employeeId) {
  const startOfDay = getStartOfDay(new Date());
  const endOfDay = getEndOfDay(new Date());

  return db.raw(
    `SELECT * FROM time_entries 
     WHERE employee_id = ? AND start_time >= ? AND start_time <= ? 
     ORDER BY start_time DESC`,
    [employeeId, toISO8601(startOfDay), toISO8601(endOfDay)]
  );
}

/**
 * Get time entries for a work order
 * @param {string} workOrderId - Work order ID
 * @returns {Promise<array>} Work order time entries
 */
export async function getByWorkOrder(workOrderId) {
  return query({ work_order_id: workOrderId });
}

/**
 * Get time entries for an employee
 * @param {string} employeeId - Employee ID
 * @param {object} options - Query options (limit, offset)
 * @returns {Promise<array>} Employee time entries
 */
export async function getByEmployee(employeeId, options = {}) {
  return query({ employee_id: employeeId }, options);
}

/**
 * Calculate total time tracked for work order
 * @param {string} workOrderId - Work order ID
 * @returns {Promise<number>} Total seconds tracked
 */
export async function getTotalTimeForWorkOrder(workOrderId) {
  const entries = await getByWorkOrder(workOrderId);
  return entries.reduce((total, entry) => total + (entry.elapsed_time_seconds || 0), 0);
}

/**
 * Calculate total time tracked for employee today
 * @param {string} employeeId - Employee ID
 * @returns {Promise<number>} Total seconds tracked today
 */
export async function getTotalTimeForEmployeeToday(employeeId) {
  const entries = await getEmployeeTimeToday(employeeId);
  return entries.reduce((total, entry) => total + (entry.elapsed_time_seconds || 0), 0);
}

// Event listeners
eventEmitter.addEventListener('time-entry-created', (event) => {
  console.info(`Time entry created: ${event.detail.id} (${event.detail.elapsedSeconds}s)`);
});
