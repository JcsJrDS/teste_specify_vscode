/**
 * Dropdown Selector Component
 * Reusable dropdown/select component for form inputs
 */

export class DropdownSelector {
  constructor(label, options = [], onChange = null) {
    this.label = label;
    this.options = options;
    this.onChange = onChange;
    this.element = null;
    this.selectElement = null;
  }

  /**
   * Render dropdown component
   * @param {HTMLElement} parent - Parent element
   */
  render(parent) {
    this.element = document.createElement('div');
    this.element.className = 'dropdown-group';

    const labelEl = document.createElement('label');
    labelEl.textContent = this.label;

    this.selectElement = document.createElement('select');
    this.selectElement.innerHTML = '<option value="">-- Select --</option>';

    this.options.forEach((option) => {
      const optEl = document.createElement('option');
      optEl.value = option.id;
      optEl.textContent = option.label;
      this.selectElement.appendChild(optEl);
    });

    if (this.onChange) {
      this.selectElement.addEventListener('change', (e) => {
        this.onChange(e.target.value);
      });
    }

    this.element.appendChild(labelEl);
    this.element.appendChild(this.selectElement);
    parent.appendChild(this.element);
  }

  /**
   * Update options
   * @param {array} options - New options
   */
  setOptions(options) {
    this.options = options;
    if (this.selectElement) {
      this.selectElement.innerHTML = '<option value="">-- Select --</option>';
      options.forEach((option) => {
        const optEl = document.createElement('option');
        optEl.value = option.id;
        optEl.textContent = option.label;
        this.selectElement.appendChild(optEl);
      });
    }
  }

  /**
   * Get selected value
   * @returns {string} Selected ID or empty string
   */
  getValue() {
    return this.selectElement ? this.selectElement.value : '';
  }

  /**
   * Set selected value
   * @param {string} value - Value to select
   */
  setValue(value) {
    if (this.selectElement) {
      this.selectElement.value = value;
    }
  }

  /**
   * Clear selection
   */
  clear() {
    if (this.selectElement) {
      this.selectElement.value = '';
    }
  }
}
