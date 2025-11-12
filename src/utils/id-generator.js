/**
 * ID Generator Utility
 * Generates UUID v4 identifiers with optional prefixes
 */

export function generateId(prefix = '') {
  // Generate 4 random segments of 4 hex digits each
  const segments = [];
  for (let i = 0; i < 4; i++) {
    const randomValue = Math.floor(Math.random() * 0x10000);
    segments.push(randomValue.toString(16).padStart(4, '0'));
  }

  const uuid = segments.join('-');
  return prefix ? `${prefix}-${uuid}` : uuid;
}

/**
 * Generate employee ID
 * Format: emp-<uuid>
 */
export function generateEmployeeId() {
  return generateId('emp');
}

/**
 * Generate machine ID
 * Format: mch-<uuid>
 */
export function generateMachineId() {
  return generateId('mch');
}

/**
 * Generate work order ID
 * Format: wo-<uuid>
 */
export function generateWorkOrderId() {
  return generateId('wo');
}

/**
 * Generate operation ID
 * Format: op-<uuid>
 */
export function generateOperationId() {
  return generateId('op');
}

/**
 * Generate time entry ID
 * Format: te-<uuid>
 */
export function generateTimeEntryId() {
  return generateId('te');
}
