/**
 * Validation Service
 * Validates user input before database operations
 */

const BADGE_FORMAT = /^[a-zA-Z0-9_-]{3,20}$/;
const MACHINE_NAME_FORMAT = /^[a-zA-Z0-9\s-]{1,50}$/;
const WORK_ORDER_ID_FORMAT = /^[a-zA-Z0-9\s-]{1,50}$/;

/**
 * Validate badge number format
 * @param {string} badge - Badge number to validate
 * @returns {object} {valid: boolean, error?: string}
 */
export function validateBadgeFormat(badge) {
  if (!badge || typeof badge !== 'string') {
    return { valid: false, error: 'Badge is required' };
  }

  if (badge.trim().length === 0) {
    return { valid: false, error: 'Badge cannot be empty' };
  }

  if (!BADGE_FORMAT.test(badge)) {
    return {
      valid: false,
      error: 'Badge must be 3-20 characters (alphanumeric, underscore, dash)',
    };
  }

  return { valid: true };
}

/**
 * Validate machine name format
 * @param {string} name - Machine name to validate
 * @returns {object} {valid: boolean, error?: string}
 */
export function validateMachineName(name) {
  if (!name || typeof name !== 'string') {
    return { valid: false, error: 'Machine name is required' };
  }

  if (name.trim().length === 0) {
    return { valid: false, error: 'Machine name cannot be empty' };
  }

  if (name.length > 50) {
    return { valid: false, error: 'Machine name cannot exceed 50 characters' };
  }

  return validateMachineNameFormat(name);
}

/**
 * Helper to validate machine name format
 * @param {string} name - Machine name
 * @returns {object} {valid: boolean, error?: string}
 */
function validateMachineNameFormat(name) {
  if (!MACHINE_NAME_FORMAT.test(name)) {
    return {
      valid: false,
      error: 'Machine name can contain letters, numbers, spaces, and dashes',
    };
  }

  return { valid: true };
}

/**
 * Validate work order ID format
 * @param {string} id - Work order ID to validate
 * @returns {object} {valid: boolean, error?: string}
 */
export function validateWorkOrderId(id) {
  if (!id || typeof id !== 'string') {
    return { valid: false, error: 'Work order ID is required' };
  }

  if (id.trim().length === 0) {
    return { valid: false, error: 'Work order ID cannot be empty' };
  }

  if (id.length > 50) {
    return { valid: false, error: 'Work order ID cannot exceed 50 characters' };
  }

  return validateWorkOrderIdFormat(id);
}

/**
 * Helper to validate work order ID format
 * @param {string} id - Work order ID
 * @returns {object} {valid: boolean, error?: string}
 */
function validateWorkOrderIdFormat(id) {
  if (!WORK_ORDER_ID_FORMAT.test(id)) {
    return {
      valid: false,
      error: 'Work order ID can contain letters, numbers, spaces, and dashes',
    };
  }

  return { valid: true };
}

/**
 * Validate employee name
 * @param {string} name - Employee name to validate
 * @returns {object} {valid: boolean, error?: string}
 */
export function validateEmployeeName(name) {
  if (!name || typeof name !== 'string') {
    return { valid: false, error: 'Employee name is required' };
  }

  if (name.trim().length === 0) {
    return { valid: false, error: 'Employee name cannot be empty' };
  }

  if (name.length > 100) {
    return { valid: false, error: 'Employee name cannot exceed 100 characters' };
  }

  return { valid: true };
}

/**
 * Validate positive integer (for sequence numbers, durations, etc.)
 * @param {any} value - Value to validate
 * @param {string} fieldName - Field name for error message
 * @returns {object} {valid: boolean, error?: string}
 */
export function validatePositiveInteger(value, fieldName = 'Value') {
  if (!Number.isInteger(value) || value <= 0) {
    return { valid: false, error: `${fieldName} must be a positive integer` };
  }

  return { valid: true };
}
