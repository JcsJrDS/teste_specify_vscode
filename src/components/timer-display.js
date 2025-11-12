/**
 * Timer Display Component
 * Displays elapsed time in MM:SS or HH:MM:SS format
 */

import { formatTime } from '../utils/date-utils.js';

export class TimerDisplay {
  constructor(parent) {
    // Accept either selector string or HTMLElement
    this.parent = parent;
    this.element = null;
    this.intervalId = null;
    this.lastElapsed = 0;
  }

  /**
   * Render timer display
   */
  render() {
    let parent = this.parent;
    
    // If parent is a selector string, query for it
    if (typeof parent === 'string') {
      parent = document.querySelector(parent);
      if (!parent) {
        parent = document.createElement('div');
        parent.id = this.parent.replace('#', '');
        document.body.appendChild(parent);
      }
    }

    this.element = document.createElement('div');
    this.element.className = 'timer-display';
    this.element.textContent = '00:00';

    parent.appendChild(this.element);
  }

  /**
   * Start updating timer display
   * @param {function} getElapsedFn - Function that returns current elapsed seconds
   */
  start(getElapsedFn) {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }

    this.intervalId = setInterval(() => {
      const elapsed = Math.floor(getElapsedFn());
      if (elapsed !== this.lastElapsed && this.element) {
        this.element.textContent = formatTime(elapsed);
        this.lastElapsed = elapsed;
      }
    }, 100);
  }

  /**
   * Stop updating timer display
   */
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  /**
   * Update display with elapsed seconds
   * @param {number} seconds - Elapsed seconds
   */
  update(seconds) {
    if (this.element) {
      this.element.textContent = formatTime(seconds);
      this.lastElapsed = seconds;
    }
  }

  /**
   * Reset display
   */
  reset() {
    this.stop();
    if (this.element) {
      this.element.textContent = '00:00';
    }
    this.lastElapsed = 0;
  }
}
