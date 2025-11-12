/**
 * Event System
 * Custom event emitter for service layer communication
 */

class EventEmitter {
  constructor() {
    this.listeners = new Map();
  }

  /**
   * Add event listener
   * @param {string} eventName - Event name
   * @param {function} callback - Callback function
   */
  addEventListener(eventName, callback) {
    if (typeof callback !== 'function') {
      throw new Error('Callback must be a function');
    }

    if (!this.listeners.has(eventName)) {
      this.listeners.set(eventName, []);
    }

    this.listeners.get(eventName).push(callback);
  }

  /**
   * Remove event listener
   * @param {string} eventName - Event name
   * @param {function} callback - Callback function
   */
  removeEventListener(eventName, callback) {
    if (!this.listeners.has(eventName)) {
      return;
    }

    const callbacks = this.listeners.get(eventName);
    const index = callbacks.indexOf(callback);

    if (index > -1) {
      callbacks.splice(index, 1);
    }

    if (callbacks.length === 0) {
      this.listeners.delete(eventName);
    }
  }

  /**
   * Remove all listeners for an event
   * @param {string} eventName - Event name (if not provided, clears all)
   */
  removeAllListeners(eventName) {
    if (eventName) {
      this.listeners.delete(eventName);
    } else {
      this.listeners.clear();
    }
  }

  /**
   * Emit event with detail data
   * @param {string} eventName - Event name
   * @param {any} detail - Event detail data
   */
  emit(eventName, detail) {
    if (!this.listeners.has(eventName)) {
      return;
    }

    const callbacks = this.listeners.get(eventName);
    const event = { type: eventName, detail };

    callbacks.forEach((callback) => {
      try {
        callback(event);
      } catch (error) {
        console.error(`Error in event listener for '${eventName}':`, error);
      }
    });
  }

  /**
   * Get number of listeners for an event
   * @param {string} eventName - Event name
   * @returns {number} Number of listeners
   */
  listenerCount(eventName) {
    return this.listeners.has(eventName) ? this.listeners.get(eventName).length : 0;
  }
}

// Export singleton instance
export const eventEmitter = new EventEmitter();

// Also export class for testing/advanced usage
export { EventEmitter };
