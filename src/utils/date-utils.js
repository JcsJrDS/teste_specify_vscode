/**
 * Date/Time Utilities
 * Handles ISO 8601 formatting and time conversions
 */

/**
 * Convert Date to ISO 8601 string (UTC)
 * @param {Date} date - Date object to convert
 * @returns {string} ISO 8601 string in UTC
 */
export function toISO8601(date) {
  if (!(date instanceof Date)) {
    throw new Error('toISO8601 requires a Date object');
  }
  return date.toISOString();
}

/**
 * Parse ISO 8601 string to Date
 * @param {string} isoString - ISO 8601 formatted string
 * @returns {Date} Date object
 */
export function fromISO8601(isoString) {
  return new Date(isoString);
}

/**
 * Get current time as ISO 8601 string (UTC)
 * @returns {string} Current time in ISO 8601 format
 */
export function currentISO8601() {
  return new Date().toISOString();
}

/**
 * Format seconds to MM:SS or HH:MM:SS format
 * @param {number} seconds - Total seconds
 * @returns {string} Formatted time string
 */
export function formatTime(seconds) {
  if (!Number.isInteger(seconds) || seconds < 0) {
    throw new Error('formatTime requires a non-negative integer');
  }

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  const pad = (num) => String(num).padStart(2, '0');

  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(secs)}`;
  }

  return `${minutes}:${pad(secs)}`;
}

/**
 * Calculate elapsed seconds between two dates
 * @param {Date|string} startTime - Start time (Date or ISO string)
 * @param {Date|string} endTime - End time (Date or ISO string)
 * @returns {number} Elapsed seconds (rounded down)
 */
export function getElapsedSeconds(startTime, endTime) {
  const start = typeof startTime === 'string' ? fromISO8601(startTime) : startTime;
  const end = typeof endTime === 'string' ? fromISO8601(endTime) : endTime;

  if (!(start instanceof Date) || !(end instanceof Date)) {
    throw new Error('getElapsedSeconds requires Date objects or ISO strings');
  }

  const elapsedMs = end.getTime() - start.getTime();
  return Math.floor(elapsedMs / 1000);
}

/**
 * Get current date as YYYY-MM-DD string (local timezone)
 * @returns {string} Date in YYYY-MM-DD format
 */
export function getCurrentDateString() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Get start of day in UTC
 * @param {Date} date - Reference date
 * @returns {Date} Start of day (00:00:00 UTC)
 */
export function getStartOfDay(date) {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

/**
 * Get end of day in UTC
 * @param {Date} date - Reference date
 * @returns {Date} End of day (23:59:59 UTC)
 */
export function getEndOfDay(date) {
  const d = new Date(date);
  d.setUTCHours(23, 59, 59, 999);
  return d;
}
