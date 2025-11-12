/**
 * Admin Machines Page
 * CRUD interface for machine management (US2)
 */

import * as machineService from '../services/machine-service.js';
import { ErrorDisplay } from '../components/error-display.js';
import { formatErrorForDisplay } from '../utils/error-handlers.js';

export class AdminMachinesPage {
  constructor() {
    this.element = null;
    this.machines = [];
    this.editing = null;
    this.errorDisplay = null;
  }

  /**
   * Initialize and render admin machines page
   * @param {HTMLElement} container - Container element
   */
  async render(container) {
    this.element = document.createElement('main');
    this.element.id = 'admin-machines-page';

    try {
      await this.loadMachines();
      this.buildUI();
      container.appendChild(this.element);
    } catch (error) {
      console.error('Failed to render admin machines page:', error);
      this.element.innerHTML = `<p>Error loading machines: ${error.message}</p>`;
      container.appendChild(this.element);
    }
  }

  /**
   * Load machines from service
   */
  async loadMachines() {
    this.machines = await machineService.getAll();
  }

  /**
   * Build UI structure
   */
  buildUI() {
    this.buildHeader();
    this.createComponents();
    this.buildFormSection();
    this.buildTableSection();
  }

  /**
   * Build page header
   */
  buildHeader() {
    const header = document.createElement('h1');
    header.textContent = 'Machine Management';
    this.element.appendChild(header);

    const errorContainer = document.createElement('div');
    errorContainer.id = 'machine-error-container';
    this.element.appendChild(errorContainer);

    this.errorDisplay = new ErrorDisplay('#machine-error-container');
    this.errorDisplay.render();
  }

  /**
   * Create components
   */
  createComponents() {
    const section = document.createElement('section');
    section.className = 'admin-section';
    this.element.appendChild(section);
    this.section = section;
  }

  /**
   * Build form section
   */
  buildFormSection() {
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
    const formTitle = this.editing ? 'Edit Machine' : 'Add New Machine';
    const cancelBtn = this.editing
      ? '<button type="button" id="cancel-edit" class="btn btn-secondary">Cancel</button>'
      : '';

    container.innerHTML = `
      <h2>${formTitle}</h2>
      <form id="machine-form">
        <div class="form-group">
          <label for="machine-name">Machine Name *</label>
          <input
            type="text"
            id="machine-name"
            name="name"
            required
            maxlength="50"
            placeholder="e.g., CNC-5, Lathe-2"
          />
          <small>Required, max 50 characters</small>
        </div>
        <div class="form-group">
          <label for="machine-description">Description</label>
          <textarea
            id="machine-description"
            name="description"
            maxlength="200"
            placeholder="Optional description"
          ></textarea>
          <small>Optional, max 200 characters</small>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn btn-primary">
            ${this.editing ? 'Update Machine' : 'Add Machine'}
          </button>
          ${cancelBtn}
        </div>
      </form>
    `;
  }

  /**
   * Build table section
   */
  buildTableSection() {
    const tableDiv = document.createElement('div');
    tableDiv.className = 'table-container';
    tableDiv.innerHTML = `
      <h2>Machines</h2>
      <table id="machines-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Description</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody id="machines-tbody">
        </tbody>
      </table>
    `;

    this.section.appendChild(tableDiv);

    // Populate and wire table
    this.renderTable();
    this.wireTableEvents();
  }

  /**
   * Render machines table
   */
  renderTable() {
    const tbody = this.element.querySelector('#machines-tbody');
    tbody.innerHTML = '';

    this.machines.forEach((machine) => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${machine.id}</td>
        <td>${machine.name}</td>
        <td>${machine.description || '-'}</td>
        <td>${new Date(machine.created_date).toLocaleDateString()}</td>
        <td>
          <button class="btn-action edit-btn" data-id="${machine.id}">Edit</button>
          <button class="btn-action delete-btn" data-id="${machine.id}">Delete</button>
        </td>
      `;
      tbody.appendChild(row);
    });
  }

  /**
   * Wire form events
   */
  wireFormEvents() {
    const form = this.element.querySelector('#machine-form');
    const cancelBtn = this.element.querySelector('#cancel-edit');

    form.addEventListener('submit', (e) => this.handleFormSubmit(e));

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        this.cancelEdit();
      });
    }

    // Validate name on blur
    const nameInput = this.element.querySelector('#machine-name');
    nameInput.addEventListener('blur', () => this.validateNameUnique());
  }

  /**
   * Validate machine name uniqueness
   */
  async validateNameUnique() {
    const nameInput = this.element.querySelector('#machine-name');
    const name = nameInput.value.trim();

    if (!name) {
      return;
    }

    const exists = this.machines.some(
      (m) => m.name.toLowerCase() === name.toLowerCase() && m.id !== (this.editing?.id || null)
    );

    if (exists) {
      this.errorDisplay.showError('Machine name already exists');
    }
  }

  /**
   * Handle form submission
   */
  async handleFormSubmit(e) {
    e.preventDefault();

    const nameInput = this.element.querySelector('#machine-name');
    const descriptionInput = this.element.querySelector('#machine-description');
    const name = nameInput.value.trim();
    const description = descriptionInput.value.trim();

    if (!name) {
      this.errorDisplay.showError('Machine name is required');
      return;
    }

    // Check for duplicates
    const exists = this.machines.some(
      (m) => m.name.toLowerCase() === name.toLowerCase() && m.id !== (this.editing?.id || null)
    );

    if (exists) {
      this.errorDisplay.showError('Machine name already exists');
      return;
    }

    await this.submitMachine(name, description);
  }

  /**
   * Submit machine create/update
   */
  async submitMachine(name, description) {
    try {
      if (this.editing) {
        await machineService.update(this.editing.id, { name, description });
        this.errorDisplay.showSuccess(`Machine "${name}" updated`);
        this.cancelEdit();
      } else {
        await machineService.create(name, description);
        this.errorDisplay.showSuccess(`Machine "${name}" created`);
      }

      await this.loadMachines();
      this.renderTable();
      this.element.querySelector('#machine-form').reset();
    } catch (error) {
      this.errorDisplay.showError(formatErrorForDisplay(error));
    }
  }

  /**
   * Wire table events
   */
  wireTableEvents() {
    const tbody = this.element.querySelector('#machines-tbody');

    tbody.addEventListener('click', async (e) => {
      if (e.target.classList.contains('edit-btn')) {
        const id = e.target.dataset.id;
        this.editMachine(id);
      } else if (e.target.classList.contains('delete-btn')) {
        const id = e.target.dataset.id;
        await this.deleteMachine(id);
      }
    });
  }

  /**
   * Edit machine
   */
  editMachine(id) {
    const machine = this.machines.find((m) => m.id === id);
    if (!machine) {
      return;
    }

    this.editing = machine;
    this.element.querySelector('#machine-name').value = machine.name;
    this.element.querySelector('#machine-description').value = machine.description || '';
    this.element.querySelector('h2').textContent = 'Edit Machine';
    this.element.querySelector('button[type="submit"]').textContent = 'Update Machine';

    // Show cancel button
    this.buildUI();
    this.editMachine(id);
  }

  /**
   * Cancel edit
   */
  cancelEdit() {
    this.editing = null;
    this.buildUI();
  }

  /**
   * Delete machine
   */
  async deleteMachine(id) {
    const machine = this.machines.find((m) => m.id === id);
    if (!machine) {
      return;
    }

    if (!confirm(`Delete machine "${machine.name}"?`)) {
      return;
    }

    try {
      await machineService.remove(id);
      this.errorDisplay.showSuccess('Machine deleted');
      await this.loadMachines();
      this.renderTable();
    } catch (error) {
      this.errorDisplay.showError(formatErrorForDisplay(error));
    }
  }
}
