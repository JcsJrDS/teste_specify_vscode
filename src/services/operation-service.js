/**
 * Operation Service
 * Manages operations within work orders
 */

import * as db from '../db/database.js';
import { eventEmitter } from './event-system.js';
import { generateOperationId } from '../utils/id-generator.js';
import { validatePositiveInteger } from './validation-service.js';

/**
 * Get all operations for a work order
 * @param {string} workOrderId - Work order ID
 * @returns {Promise<array>} Operations sorted by sequence
 */
export async function getAll(workOrderId) {
  return db.query(
    'operations',
    { work_order_id: workOrderId },
    { orderBy: 'sequence_number', direction: 'ASC' }
  );
}

/**
 * Get operation by ID
 * @param {string} id - Operation ID
 * @returns {Promise<object|null>} Operation or null
 */
export async function getById(id) {
  return db.queryOne('operations', { id });
}

/**
 * Check if work order exists
 * @param {string} workOrderId - Work order ID
 * @returns {Promise<void>}
 * @throws {Error} If work order not found
 */
async function checkWorkOrderExists(workOrderId) {
  const workOrder = await db.queryOne('work_orders', { id: workOrderId });
  if (!workOrder) {
    throw new Error(`Work order ${workOrderId} not found`);
  }
}

/**
 * Validate operation name
 * @param {string} name - Operation name
 * @returns {void}
 * @throws {Error} If name invalid
 */
function validateOperationName(name) {
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    throw new Error('Operation name is required');
  }
}

/**
 * Validate operation creation inputs
 * @param {string} workOrderId - Work order ID
 * @param {string} name - Operation name
 * @param {number} sequence - Sequence number
 * @returns {Promise<void>}
 * @throws {Error} If validation fails
 */
async function validateCreation(workOrderId, name, sequence) {
  await checkWorkOrderExists(workOrderId);

  const seqValidation = validatePositiveInteger(sequence, 'Sequence number');
  if (!seqValidation.valid) {
    throw new Error(seqValidation.error);
  }

  validateOperationName(name);
}

/**
 * Create new operation in work order
 * @param {string} workOrderId - Work order ID
 * @param {string} name - Operation name
 * @param {number} sequence - Sequence number (must be unique per work order)
 * @param {object} options - Optional fields (estimatedDuration, description)
 * @returns {Promise<object>} Created operation
 */
export async function create(workOrderId, name, sequence, options = {}) {
  await validateCreation(workOrderId, name, sequence);

  const id = generateOperationId();
  const operation = {
    id,
    work_order_id: workOrderId,
    name,
    sequence_number: sequence,
    estimated_duration_minutes: options.estimatedDuration || null,
    description: options.description || null,
  };

  await db.insert('operations', operation);
  eventEmitter.emit('operation-created', { id, workOrderId, sequence });

  return operation;
}

/**
 * Update operation
 * @param {string} id - Operation ID
 * @param {object} updates - Fields to update
 * @returns {Promise<object>} Updated operation
 */
export async function update(id, updates) {
  const operation = await db.queryOne('operations', { id });
  if (!operation) {
    throw new Error(`Operation ${id} not found`);
  }

  // Validate sequence if updating
  if (updates.sequence_number) {
    const seqValidation = validatePositiveInteger(updates.sequence_number, 'Sequence number');
    if (!seqValidation.valid) {
      throw new Error(seqValidation.error);
    }
  }

  await db.update('operations', id, updates);
  eventEmitter.emit('operation-updated', { id, ...updates });

  return { ...operation, ...updates };
}

/**
 * Delete operation
 * @param {string} id - Operation ID
 * @returns {Promise<void>}
 */
export async function remove(id) {
  await db.remove('operations', id);
  eventEmitter.emit('operation-deleted', { id });
}

// Event listeners
eventEmitter.addEventListener('operation-created', (event) => {
  console.info(`Operation created: ${event.detail.id}`);
});
