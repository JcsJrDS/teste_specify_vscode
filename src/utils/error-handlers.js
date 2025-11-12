/**
 * Error Handlers
 * Centralized error formatting for consistent UI display
 */

/**
 * Handle database errors and return user-friendly messages
 * @param {Error} error - Error from database operation
 * @returns {object} {message: string, code: string}
 */
export function handleDatabaseError(error) {
  const errorMessage = error?.message || 'Unknown database error';

  const handler = getDatabaseErrorHandler(errorMessage);
  return handler || {
    message: 'A database error occurred. Please try again.',
    code: 'UNKNOWN_DB_ERROR',
  };
}

/**
 * Helper to determine database error type
 * @param {string} errorMessage - Error message
 * @returns {object|null} Error handler result or null
 */
function getDatabaseErrorHandler(errorMessage) {
  if (errorMessage.includes('UNIQUE constraint failed')) {
    return handleUniqueConstraint(errorMessage);
  }

  if (errorMessage.includes('FOREIGN KEY constraint failed')) {
    return handleForeignKeyConstraint();
  }

  if (errorMessage.includes('NOT NULL constraint failed')) {
    return handleNotNullConstraint();
  }

  if (errorMessage.includes('RESTRICT')) {
    return handleDeleteRestricted();
  }

  return null;
}

/**
 * Handle UNIQUE constraint error
 * @param {string} errorMessage - Error message
 * @returns {object} Error object
 */
function handleUniqueConstraint(errorMessage) {
  const match = errorMessage.match(/UNIQUE constraint failed: (\w+)\.(\w+)/);
  const field = match ? match[2] : 'field';
  return {
    message: `This ${field} already exists. Please use a different value.`,
    code: 'UNIQUE_CONSTRAINT',
  };
}

/**
 * Handle FOREIGN KEY constraint error
 * @returns {object} Error object
 */
function handleForeignKeyConstraint() {
  return {
    message: 'This operation references data that no longer exists. Please refresh and try again.',
    code: 'FOREIGN_KEY_CONSTRAINT',
  };
}

/**
 * Handle NOT NULL constraint error
 * @returns {object} Error object
 */
function handleNotNullConstraint() {
  return {
    message: 'Required field is missing. Please fill in all required fields.',
    code: 'NOT_NULL_CONSTRAINT',
  };
}

/**
 * Handle DELETE RESTRICT error
 * @returns {object} Error object
 */
function handleDeleteRestricted() {
  return {
    message: 'Cannot delete this item because it has associated records. Please check dependencies.',
    code: 'DELETE_RESTRICTED',
  };
}

/**
 * Handle validation errors
 * @param {object} error - Validation error object
 * @returns {string} User-friendly error message
 */
export function handleValidationError(error) {
  if (typeof error === 'string') {
    return error;
  }

  if (error?.error) {
    return error.error;
  }

  if (error?.message) {
    return error.message;
  }

  return 'Validation failed. Please check your input.';
}

/**
 * Handle timer errors
 * @param {Error} error - Error from timer operation
 * @returns {string} User-friendly error message
 */
export function handleTimerError(error) {
  const errorMessage = error?.message || '';

  if (errorMessage.includes('already running')) {
    return 'Timer is already running. Stop it before starting a new one.';
  }

  if (errorMessage.includes('not running')) {
    return 'Timer is not running. Start it first.';
  }

  if (errorMessage.includes('not paused')) {
    return 'Timer is not paused. You can only resume a paused timer.';
  }

  return 'A timer error occurred. Please try again.';
}

/**
 * Format error for display in UI
 * @param {Error} error - Error object
 * @param {string} context - Context (e.g., 'database', 'validation', 'timer')
 * @returns {string} User-friendly error message
 */
export function formatErrorForDisplay(error, context = 'general') {
  switch (context) {
    case 'database':
      return handleDatabaseError(error).message;
    case 'validation':
      return handleValidationError(error);
    case 'timer':
      return handleTimerError(error);
    default:
      return error?.message || 'An error occurred. Please try again.';
  }
}
