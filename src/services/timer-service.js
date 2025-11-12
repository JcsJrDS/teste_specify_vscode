/**
 * Timer Service
 * Manages timer state machine (stopped, running, paused)
 */

import { eventEmitter } from './event-system.js';
import { getElapsedSeconds as calculateElapsed } from '../utils/date-utils.js';

const TIMER_STATE = {
  STOPPED: 'stopped',
  RUNNING: 'running',
  PAUSED: 'paused',
};

let currentState = TIMER_STATE.STOPPED;
let startTime = null;
let pausedTime = null;
let accumulatedSeconds = 0;

/**
 * Start timer for a work order and operation
 * @param {string} workOrderId - Work order ID
 * @param {string} operationId - Operation ID
 * @returns {Promise<object>} Timer state
 */
export async function start(workOrderId, operationId) {
  if (currentState === TIMER_STATE.RUNNING) {
    throw new Error('Timer is already running');
  }

  currentState = TIMER_STATE.RUNNING;
  startTime = new Date();
  pausedTime = null;

  eventEmitter.emit('timer-started', {
    workOrderId,
    operationId,
    timestamp: startTime.toISOString(),
  });

  return getState();
}

/**
 * Pause timer
 * @returns {Promise<object>} Timer state
 */
export async function pause() {
  if (currentState !== TIMER_STATE.RUNNING) {
    throw new Error('Timer is not running');
  }

  pausedTime = new Date();
  accumulatedSeconds += calculateElapsed(startTime, pausedTime);
  currentState = TIMER_STATE.PAUSED;

  eventEmitter.emit('timer-paused', {
    elapsedSeconds: accumulatedSeconds,
    timestamp: pausedTime.toISOString(),
  });

  return getState();
}

/**
 * Resume paused timer
 * @returns {Promise<object>} Timer state
 */
export async function resume() {
  if (currentState !== TIMER_STATE.PAUSED) {
    throw new Error('Timer is not paused');
  }

  currentState = TIMER_STATE.RUNNING;
  startTime = new Date();
  pausedTime = null;

  eventEmitter.emit('timer-resumed', {
    timestamp: startTime.toISOString(),
  });

  return getState();
}

/**
 * Stop timer and return final elapsed time
 * @returns {Promise<number>} Total elapsed seconds
 */
export async function stop() {
  if (currentState === TIMER_STATE.STOPPED) {
    throw new Error('Timer is not running or paused');
  }

  let totalElapsed = accumulatedSeconds;

  if (currentState === TIMER_STATE.RUNNING) {
    const endTime = new Date();
    totalElapsed += getElapsedSeconds(startTime, endTime);
  }

  // Reset state
  const elapsedSeconds = totalElapsed;
  currentState = TIMER_STATE.STOPPED;
  startTime = null;
  pausedTime = null;
  accumulatedSeconds = 0;

  eventEmitter.emit('timer-stopped', {
    elapsedSeconds,
    timestamp: new Date().toISOString(),
  });

  return elapsedSeconds;
}

/**
 * Get elapsed seconds since timer started (accounting for pauses)
 * @returns {number} Current elapsed seconds
 */
export function getElapsedSeconds() {
  if (currentState === TIMER_STATE.STOPPED) {
    return 0;
  }

  let elapsed = accumulatedSeconds;

  if (currentState === TIMER_STATE.RUNNING && startTime) {
    elapsed += calculateElapsed(startTime, new Date());
  }

  return elapsed;
}

/**
 * Check if timer is running
 * @returns {boolean} True if timer is running
 */
export function isRunning() {
  return currentState === TIMER_STATE.RUNNING;
}

/**
 * Check if timer is paused
 * @returns {boolean} True if timer is paused
 */
export function isPaused() {
  return currentState === TIMER_STATE.PAUSED;
}

/**
 * Get current timer state
 * @returns {object} Timer state details
 */
export function getState() {
  return {
    state: currentState,
    isRunning: currentState === TIMER_STATE.RUNNING,
    isPaused: currentState === TIMER_STATE.PAUSED,
    elapsedSeconds: getElapsedSeconds(),
  };
}

/**
 * Reset timer to initial state
 * @returns {void}
 */
export function reset() {
  currentState = TIMER_STATE.STOPPED;
  startTime = null;
  pausedTime = null;
  accumulatedSeconds = 0;
}

// Event listeners
eventEmitter.addEventListener('timer-started', (event) => {
  console.info('Timer started', event.detail);
});

eventEmitter.addEventListener('timer-stopped', (event) => {
  console.info(`Timer stopped: ${event.detail.elapsedSeconds} seconds`);
});
