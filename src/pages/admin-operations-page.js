/**
 * Admin Operations Page
 * CRUD interface for operation management within work orders (US5)
 */

import * as operationService from '../services/operation-service.js';
import * as workorderService from '../services/workorder-service.js';
import { ErrorDisplay } from '../components/error-display.js';
import { formatErrorForDisplay } from '../utils/error-handlers.js';

export class AdminOperationsPage {
  constructor() {
    this.element = null;
    this.workorders = [];
    this.operations = [];
    this.selectedWorkOrder = null;
    this.editing = null;
    this.errorDisplay = null;
  }

  /**
   * Initialize and render admin operations page
   * @param {HTMLElement} container - Container element
   */
  async render(container) {
    this.element = document.createElement('main');
    this.element.id = 'admin-operations-page';

    try {
      await this.loadWorkOrders();
      this.buildUI();
      container.appendChild(this.element);
    } catch (error) {
      console.error('Failed to render admin operations page:', error);
      this.element.innerHTML = `<p>Error loading operations: ${error.message}</p>`;
      container.appendChild(this.element);
    }
  }

  /**
   * Load work orders from service
   */
  async loadWorkOrders() {
    this.workorders = await workorderService.getActive();
  }

  /**
   * Load operations for selected work order
   */
  async loadOperations() {
    if (!this.selectedWorkOrder) {
      this.operations = [];
      return;
    }
    this.operations = await operationService.getAll(this.selectedWorkOrder.id);
  }

  /**
   * Build UI structure
   */
  buildUI() {
    this.buildHeader();
    this.buildWorkOrderSelector();
    this.buildFormSection();
    this.buildTableSection();
  }

  /**
   * Build page header
   */
  buildHeader() {
    const header = document.createElement('h1');
    header.textContent = 'Operation Management';
    this.element.appendChild(header);

    const errorContainer = document.createElement('div');
    errorContainer.id = 'operation-error-container';
    this.element.appendChild(errorContainer);

    this.errorDisplay = new ErrorDisplay('#operation-error-container');
    this.errorDisplay.render();
  }

  /**
   * Build work order selector
   */
  buildWorkOrderSelector() {
    const selectorDiv = document.createElement('div');
    selectorDiv.className = 'workorder-selector';
    selectorDiv.innerHTML = `
      <label for="select-workorder">Select Work Order:</label>
      <select id="select-workorder">
        <option value="">-- Choose a work order --</option>
        ${this.workorders.map((wo) => `<option value="${wo.id}">${wo.customer_name}</option>`).join('')}
      </select>
    `;

    this.element.appendChild(selectorDiv);

    const selector = selectorDiv.querySelector('#select-workorder');
    selector.addEventListener('change', async (e) => {
      if (!e.target.value) {
        this.selectedWorkOrder = null;
        this.operations = [];
      } else {
        this.selectedWorkOrder = this.workorders.find((wo) => wo.id === e.target.value);
        await this.loadOperations();
      }
      this.buildUI();
    });
  }

  /**
   * Build form section
   */
  buildFormSection() {
    const section = document.createElement('section');
    section.className = 'admin-section';
    this.element.appendChild(section);
    this.section = section;

    if (!this.selectedWorkOrder) {
      section.innerHTML = '<p>Select a work order to add operations</p>';
      return;
    }

    const formDiv = document.createElement('div');
    formDiv.className = 'form-container';
    this.section.appendChild(formDiv);

    this.renderForm(formDiv);
    this.wireFormEvents();
  }

  /**
   * Render form HTML
   */
  renderForm(container) {
    const formTitle = this.editing ? 'Edit Operation' : 'Add New Operation';
    const cancelBtn = this.editing
      ? '<button type="button" id="cancel-edit" class="btn btn-secondary">Cancel</button>'
      : '';

    container.innerHTML = `
      <h2>${formTitle}</h2>
      <form id="operation-form">
        ${this.buildNameField()}
        ${this.buildSequenceField()}
        ${this.buildDurationField()}
        ${this.buildDescriptionField()}
        <div class="form-actions">
          <button type="submit" class="btn btn-primary">
            ${this.editing ? 'Update Operation' : 'Add Operation'}
          </button>
          ${cancelBtn}
        </div>
      </form>
    `;
  }

  /**
   * Build name field HTML
   */
  buildNameField() {
    return `
      <div class="form-group">
        <label for="operation-name">Operation Name *</label>
        <input
          type="text"
          id="operation-name"
          name="name"
          required
          maxlength="100"
          placeholder="e.g., Assembly, Testing, Packaging"
        />
        <small>Required, max 100 characters</small>
      </div>
    `;
  }

  /**
   * Build sequence field HTML
   */
  buildSequenceField() {
    return `
      <div class="form-group">
        <label for="operation-sequence">Sequence Number *</label>
        <input
          type="number"
          id="operation-sequence"
          name="sequence_number"
          required
          min="1"
          placeholder="e.g., 1, 2, 3"
        />
        <small>Required, must be unique per work order</small>
      </div>
    `;
  }

  /**
   * Build duration field HTML
   */
  buildDurationField() {
    return `
      <div class="form-group">
        <label for="operation-duration">Estimated Duration (minutes)</label>
        <input
          type="number"
          id="operation-duration"
          name="estimated_duration"
          min="1"
          placeholder="Optional duration in minutes"
        />
        <small>Optional</small>
      </div>
    `;
  }

  /**
   * Build description field HTML
   */
  buildDescriptionField() {
    return `
      <div class="form-group">
        <label for="operation-description">Description</label>
        <textarea
          id="operation-description"
          name="description"
          maxlength="200"
          placeholder="Optional description"
        ></textarea>
        <small>Optional, max 200 characters</small>
      </div>
    `;
  }

  /**
   * Wire form events
   */
  wireFormEvents() {
    const form = this.element.querySelector('#operation-form');
    form.addEventListener('submit', (e) => this.handleFormSubmit(e));

    const cancelBtn = this.element.querySelector('#cancel-edit');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => this.cancelEdit());
    }

    const sequenceInput = this.element.querySelector('#operation-sequence');
    sequenceInput.addEventListener('blur', () => this.validateSequenceUnique());
  }

  /**
   * Validate sequence uniqueness per work order
   */
  async validateSequenceUnique() {
    const sequenceInput = this.element.querySelector('#operation-sequence');
    const sequence = parseInt(sequenceInput.value, 10);

    if (!sequence || sequence < 1) {
      return;
    }

    const exists = this.operations.some(
      (op) => op.sequence_number === sequence && op.id !== (this.editing?.id || null)
    );

    if (exists) {
      this.errorDisplay.showError('Sequence number already exists for this work order');
    }
  }

  /**
   * Handle form submission
   */
  async handleFormSubmit(e) {
    e.preventDefault();

    const nameInput = this.element.querySelector('#operation-name');
    const sequenceInput = this.element.querySelector('#operation-sequence');
    const durationInput = this.element.querySelector('#operation-duration');
    const descriptionInput = this.element.querySelector('#operation-description');

    const name = nameInput.value.trim();
    const sequence = parseInt(sequenceInput.value, 10);
    const estimatedDuration = durationInput.value ? parseInt(durationInput.value, 10) : null;
    const description = descriptionInput.value.trim();

    const validation = this.validateOperationInputs(name, sequence);
    if (!validation.valid) {
      this.errorDisplay.showError(validation.error);
      return;
    }

    await this.submitOperation(name, sequence, estimatedDuration, description);
  }

  /**
   * Validate operation form inputs
   */
  validateOperationInputs(name, sequence) {
    if (!name) {
      return { valid: false, error: 'Operation name is required' };
    }

    if (!sequence || sequence < 1) {
      return { valid: false, error: 'Sequence number must be a positive integer' };
    }

    const exists = this.operations.some(
      (op) => op.sequence_number === sequence && op.id !== (this.editing?.id || null)
    );

    if (exists) {
      return { valid: false, error: 'Sequence number already exists for this work order' };
    }

    return { valid: true };
  }

  /**
   * Submit operation create/update
   */
  async submitOperation(name, sequence, estimatedDuration, description) {
    try {
      if (this.editing) {
        await operationService.update(this.editing.id, {
          name,
          sequence_number: sequence,
          estimated_duration: estimatedDuration,
          description
        });
        this.errorDisplay.showSuccess(`Operation "${name}" updated`);
        this.cancelEdit();
      } else {
        await operationService.create(this.selectedWorkOrder.id, name, sequence, {
          estimated_duration: estimatedDuration,
          description
        });
        this.errorDisplay.showSuccess(`Operation "${name}" created`);
      }

      await this.loadOperations();
      this.renderTable();
      this.element.querySelector('#operation-form').reset();
    } catch (error) {
      this.errorDisplay.showError(formatErrorForDisplay(error));
    }
  }

  /**
   * Build table section
   */
  buildTableSection() {
    const tableDiv = document.createElement('div');
    tableDiv.className = 'table-container';

    if (!this.selectedWorkOrder) {
      tableDiv.innerHTML = '<p>Select a work order to view operations</p>';
      this.section.appendChild(tableDiv);
      return;
    }

    tableDiv.innerHTML = `
      <h2>Operations</h2>
      <table id="operations-table">
        <thead>
          <tr>
            <th>Sequence</th>
            <th>Name</th>
            <th>Est. Duration (min)</th>
            <th>Description</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody id="operations-tbody">
        </tbody>
      </table>
    `;

    this.section.appendChild(tableDiv);

    this.renderTable();
    this.wireTableEvents();
  }

  /**
   * Render operations table
   */
  renderTable() {
    const tbody = this.element.querySelector('#operations-tbody');
    if (!tbody) {
      return;
    }

    tbody.innerHTML = '';

    this.operations.forEach((operation) => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${operation.sequence_number}</td>
        <td>${operation.name}</td>
        <td>${operation.estimated_duration || '-'}</td>
        <td>${operation.description || '-'}</td>
        <td>${new Date(operation.created_date).toLocaleDateString()}</td>
        <td>
          <button class="btn-action edit-btn" data-id="${operation.id}">Edit</button>
          <button class="btn-action delete-btn" data-id="${operation.id}">Delete</button>
        </td>
      `;
      tbody.appendChild(row);
    });
  }

  /**
   * Wire table events
   */
  wireTableEvents() {
    const tbody = this.element.querySelector('#operations-tbody');
    if (!tbody) {
      return;
    }

    tbody.addEventListener('click', async (e) => {
      if (e.target.classList.contains('edit-btn')) {
        const id = e.target.dataset.id;
        this.editOperation(id);
      } else if (e.target.classList.contains('delete-btn')) {
        const id = e.target.dataset.id;
        await this.deleteOperation(id);
      }
    });
  }

  /**
   * Edit operation
   */
  editOperation(id) {
    const operation = this.operations.find((op) => op.id === id);
    if (!operation) {
      return;
    }

    this.editing = operation;
    this.element.querySelector('#operation-name').value = operation.name;
    this.element.querySelector('#operation-sequence').value = operation.sequence_number;
    this.element.querySelector('#operation-duration').value = operation.estimated_duration || '';
    this.element.querySelector('#operation-description').value = operation.description || '';
    this.element.querySelector('h2').textContent = 'Edit Operation';
    this.element.querySelector('button[type="submit"]').textContent = 'Update Operation';

    // Show cancel button
    this.buildUI();
    this.editOperation(id);
  }

  /**
   * Cancel edit
   */
  cancelEdit() {
    this.editing = null;
    this.buildUI();
  }

  /**
   * Delete operation
   */
  async deleteOperation(id) {
    const operation = this.operations.find((op) => op.id === id);
    if (!operation) {
      return;
    }

    if (!confirm(`Delete operation "${operation.name}"?`)) {
      return;
    }

    try {
      await operationService.remove(id);
      this.errorDisplay.showSuccess('Operation deleted');
      await this.loadOperations();
      this.renderTable();
    } catch (error) {
      this.errorDisplay.showError(formatErrorForDisplay(error));
    }
  }
}
