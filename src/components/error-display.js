/**
 * Error Display Component
 * Shows error and status messages to user
 */

export class ErrorDisplay {
  constructor(parent) {
    // Accept either selector string or HTMLElement
    this.parent = parent;
    this.element = null;
    this.timeoutId = null;
  }

  /**
   * Render error display container
   */
  render() {
    let parent = this.parent;
    
    // If parent is a selector string, query for it
    if (typeof parent === 'string') {
      parent = document.querySelector(parent);
      if (!parent) {
        // Create the container if it doesn't exist
        parent = document.createElement('div');
        parent.id = this.parent.replace('#', '');
        document.body.appendChild(parent);
      }
    }

    this.element = document.createElement('div');
    this.element.className = 'error-container';
    this.element.style.minHeight = '0';

    parent.appendChild(this.element);
  }

  /**
   * Show error message
   * @param {string} message - Error message
   * @param {number} duration - Duration in ms (0 = no auto-dismiss)
   */
  showError(message, duration = 5000) {
    this.show(message, 'error', duration);
  }

  /**
   * Show success message
   * @param {string} message - Success message
   * @param {number} duration - Duration in ms (0 = no auto-dismiss)
   */
  showSuccess(message, duration = 3000) {
    this.show(message, 'success', duration);
  }

  /**
   * Show info message
   * @param {string} message - Info message
   * @param {number} duration - Duration in ms (0 = no auto-dismiss)
   */
  showInfo(message, duration = 3000) {
    this.show(message, 'info', duration);
  }

  /**
   * Generic show message
   * @param {string} message - Message text
   * @param {string} type - Message type (error, success, info)
   * @param {number} duration - Auto-dismiss duration
   */
  show(message, type = 'info', duration = 0) {
    if (!this.element) {
      return;
    }

    // Clear previous timeout
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }

    // Clear previous message
    this.element.innerHTML = '';

    const messageEl = document.createElement('div');
    messageEl.className = `${type}-message`;
    messageEl.textContent = message;

    const closeBtn = document.createElement('button');
    closeBtn.textContent = '✕';
    closeBtn.className = 'message-close-btn';
    closeBtn.addEventListener('click', () => this.clear());

    messageEl.appendChild(closeBtn);
    this.element.appendChild(messageEl);

    if (duration > 0) {
      this.timeoutId = setTimeout(() => this.clear(), duration);
    }
  }

  /**
   * Clear all messages
   */
  clear() {
    if (this.element) {
      this.element.innerHTML = '';
      this.element.style.minHeight = '0';
    }

    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }
}
