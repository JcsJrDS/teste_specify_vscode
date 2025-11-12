/**
 * Work Order Service
 * Manages work order CRUD operations and status transitions
 */

import * as db from '../db/database.js';
import { eventEmitter } from './event-system.js';
import { generateWorkOrderId } from '../utils/id-generator.js';

const STATUS_ENUM = ['active', 'paused', 'completed'];

/**
 * Get all work orders
 * @returns {Promise<array>} All work orders
 */
export async function getAll() {
  return db.query('work_orders', {}, { orderBy: 'created_date', direction: 'DESC' });
}

/**
 * Get only active work orders
 * @returns {Promise<array>} Active work orders
 */
export async function getActive() {
  return db.query('work_orders', { status: 'active' }, { orderBy: 'customer_name', direction: 'ASC' });
}

/**
 * Get work order by ID
 * @param {string} id - Work order ID
 * @returns {Promise<object|null>} Work order or null
 */
export async function getById(id) {
  return db.queryOne('work_orders', { id });
}

/**
 * Create new work order
 * @param {string} customerId - Customer identifier
 * @param {string} description - Project description
 * @returns {Promise<object>} Created work order
 */
export async function create(customerId, description = '') {
  if (!customerId || typeof customerId !== 'string') {
    throw new Error('Customer ID is required');
  }

  const id = generateWorkOrderId();
  const workOrder = {
    id,
    customer_name: customerId,
    project_description: description || null,
    status: 'active',
    completion_date: null,
  };

  await db.insert('work_orders', workOrder);
  eventEmitter.emit('workorder-created', { id, customerId });

  return workOrder;
}

/**
 * Update work order
 * @param {string} id - Work order ID
 * @param {object} updates - Fields to update
 * @returns {Promise<object>} Updated work order
 */
export async function update(id, updates) {
  const workOrder = await db.queryOne('work_orders', { id });
  if (!workOrder) {
    throw new Error(`Work order ${id} not found`);
  }

  await db.update('work_orders', id, updates);
  eventEmitter.emit('workorder-updated', { id, ...updates });

  return { ...workOrder, ...updates };
}

/**
 * Update work order status
 * @param {string} id - Work order ID
 * @param {string} newStatus - New status (active, paused, completed)
 * @returns {Promise<object>} Updated work order
 */
export async function updateStatus(id, newStatus) {
  if (!STATUS_ENUM.includes(newStatus)) {
    throw new Error(`Invalid status. Must be one of: ${STATUS_ENUM.join(', ')}`);
  }

  const workOrder = await db.queryOne('work_orders', { id });
  if (!workOrder) {
    throw new Error(`Work order ${id} not found`);
  }

  const updates = { status: newStatus };
  if (newStatus === 'completed') {
    updates.completion_date = new Date().toISOString();
  }

  await db.update('work_orders', id, updates);
  eventEmitter.emit('workorder-status-changed', { id, oldStatus: workOrder.status, newStatus });

  return { ...workOrder, ...updates };
}

/**
 * Delete work order
 * @param {string} id - Work order ID
 * @returns {Promise<void>}
 */
export async function remove(id) {
  await db.remove('work_orders', id);
  eventEmitter.emit('workorder-deleted', { id });
}

// Event listeners
eventEmitter.addEventListener('workorder-created', (event) => {
  console.info(`Work order created: ${event.detail.id}`);
});
