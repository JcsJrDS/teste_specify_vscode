/**
 * Action Button Component
 * Reusable button component with types and states
 */

export class ActionButton {
  constructor(label, type = 'primary', onClick = null) {
    this.label = label;
    this.type = type;
    this.onClick = onClick;
    this.element = null;
    this.disabled = false;
  }

  /**
   * Render button
   * @param {HTMLElement} parent - Parent element
   */
  render(parent) {
    this.element = document.createElement('button');
    this.element.className = `btn btn-${this.getButtonClass()}`;
    this.element.textContent = this.label;

    if (this.onClick) {
      this.element.addEventListener('click', (e) => {
        if (!this.disabled) {
          this.onClick(e);
        }
      });
    }

    parent.appendChild(this.element);
  }

  /**
   * Get button CSS class based on type
   * @returns {string} CSS class
   */
  getButtonClass() {
    const typeMap = {
      play: 'success',
      pause: 'warning',
      stop: 'danger',
      resume: 'primary',
    };
    return typeMap[this.type] || this.type;
  }

  /**
   * Set disabled state
   * @param {boolean} disabled - True to disable
   */
  setDisabled(disabled) {
    this.disabled = disabled;
    if (this.element) {
      this.element.disabled = disabled;
      this.element.style.opacity = disabled ? '0.6' : '1';
    }
  }

  /**
   * Check if button is disabled
   * @returns {boolean} True if disabled
   */
  isDisabled() {
    return this.disabled;
  }

  /**
   * Trigger button click
   */
  click() {
    if (this.element && !this.disabled) {
      this.element.click();
    }
  }
}
