/**
 * Machine Service
 * Manages machine CRUD operations
 */

import * as db from '../db/database.js';
import { eventEmitter } from './event-system.js';
import { validateMachineName } from './validation-service.js';
import { generateMachineId } from '../utils/id-generator.js';

/**
 * Get all machines
 * @returns {Promise<array>} All machines
 */
export async function getAll() {
  return db.query('machines', {}, { orderBy: 'name', direction: 'ASC' });
}

/**
 * Get machine by ID
 * @param {string} id - Machine ID
 * @returns {Promise<object|null>} Machine or null
 */
export async function getById(id) {
  return db.queryOne('machines', { id });
}

/**
 * Get machine by name
 * @param {string} name - Machine name
 * @returns {Promise<object|null>} Machine or null
 */
export async function getByName(name) {
  return db.queryOne('machines', { name });
}

/**
 * Create new machine
 * @param {string} name - Machine name (must be unique)
 * @param {string} description - Machine description (optional)
 * @returns {Promise<object>} Created machine
 */
export async function create(name, description = '') {
  const validation = validateMachineName(name);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const id = generateMachineId();
  const machine = {
    id,
    name,
    description: description || null,
  };

  await db.insert('machines', machine);
  eventEmitter.emit('machine-created', { id, name });

  return machine;
}

/**
 * Update machine
 * @param {string} id - Machine ID
 * @param {object} updates - Fields to update (name, description)
 * @returns {Promise<object>} Updated machine
 */
export async function update(id, updates) {
  const machine = await db.queryOne('machines', { id });
  if (!machine) {
    throw new Error(`Machine ${id} not found`);
  }

  // Validate if updating name
  if (updates.name && updates.name !== machine.name) {
    const validation = validateMachineName(updates.name);
    if (!validation.valid) {
      throw new Error(validation.error);
    }
  }

  await db.update('machines', id, updates);
  eventEmitter.emit('machine-updated', { id, ...updates });

  return { ...machine, ...updates };
}

/**
 * Delete machine
 * @param {string} id - Machine ID
 * @returns {Promise<void>}
 */
export async function remove(id) {
  await db.remove('machines', id);
  eventEmitter.emit('machine-deleted', { id });
}

// Event listeners
eventEmitter.addEventListener('machine-created', (event) => {
  console.info(`Machine created: ${event.detail.name}`);
});
