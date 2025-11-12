/**
 * Admin Work Orders Page
 * CRUD + status management for work orders (US4)
 */

import * as workorderService from '../services/workorder-service.js';
import { ErrorDisplay } from '../components/error-display.js';
import { formatErrorForDisplay } from '../utils/error-handlers.js';

export class AdminWorkOrdersPage {
  constructor() {
    this.element = null;
    this.workorders = [];
    this.editing = null;
    this.errorDisplay = null;
  }

  /**
   * Initialize and render admin work orders page
   * @param {HTMLElement} container - Container element
   */
  async render(container) {
    this.element = document.createElement('main');
    this.element.id = 'admin-workorders-page';

    try {
      await this.loadWorkOrders();
      this.buildUI();
      container.appendChild(this.element);
    } catch (error) {
      console.error('Failed to render admin work orders page:', error);
      this.element.innerHTML = `<p>Error loading work orders: ${error.message}</p>`;
      container.appendChild(this.element);
    }
  }

  /**
   * Load work orders from service
   */
  async loadWorkOrders() {
    this.workorders = await workorderService.getAll();
  }

  /**
   * Build UI structure
   */
  buildUI() {
    this.element.innerHTML = '';
    this.buildHeader();
    this.buildFormSection();
    this.buildTableSection();
  }

  /**
   * Build page header
   */
  buildHeader() {
    const header = document.createElement('h1');
    header.textContent = 'Work Order Management';
    this.element.appendChild(header);

    const errorContainer = document.createElement('div');
    errorContainer.id = 'workorder-error-container';
    this.element.appendChild(errorContainer);

    this.errorDisplay = new ErrorDisplay('#workorder-error-container');
    this.errorDisplay.render();
  }

  /**
   * Build form section
   */
  buildFormSection() {
    const section = document.createElement('section');
    section.className = 'admin-section';
    this.element.appendChild(section);
    this.section = section;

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
    const formTitle = this.editing ? 'Edit Work Order' : 'Add New Work Order';
    const statusField = this.buildStatusField();
    const cancelBtn = this.editing
      ? '<button type="button" id="cancel-edit" class="btn btn-secondary">Cancel</button>'
      : '';

    container.innerHTML = `
      <h2>${formTitle}</h2>
      <form id="workorder-form">
        ${this.buildCustomerField()}
        ${this.buildDescriptionField()}
        ${statusField}
        <div class="form-actions">
          <button type="submit" class="btn btn-primary">
            ${formTitle.includes('Edit') ? 'Update Work Order' : 'Add Work Order'}
          </button>
          ${cancelBtn}
        </div>
      </form>
    `;
  }

  /**
   * Build customer field HTML
   */
  buildCustomerField() {
    return `
      <div class="form-group">
        <label for="workorder-customer">Customer Name *</label>
        <input
          type="text"
          id="workorder-customer"
          name="customer_name"
          required
          maxlength="100"
          placeholder="e.g., Acme Corp"
        />
        <small>Required, max 100 characters</small>
      </div>
    `;
  }

  /**
   * Build description field HTML
   */
  buildDescriptionField() {
    return `
      <div class="form-group">
        <label for="workorder-description">Project Description</label>
        <textarea
          id="workorder-description"
          name="description"
          maxlength="500"
          placeholder="Optional project description"
        ></textarea>
        <small>Optional, max 500 characters</small>
      </div>
    `;
  }

  /**
   * Build status field HTML (editing only)
   */
  buildStatusField() {
    if (!this.editing) {
      return '';
    }

    return `
      <div class="form-group">
        <label for="workorder-status">Status</label>
        <select id="workorder-status" name="status">
          <option value="active">Active</option>
          <option value="paused">Paused</option>
          <option value="completed">Completed</option>
        </select>
      </div>
    `;
  }

  /**
   * Build table section
   */
  buildTableSection() {
    const tableDiv = document.createElement('div');
    tableDiv.className = 'table-container';

    tableDiv.innerHTML = `
      <h2>Work Orders</h2>
      <table id="workorders-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Customer</th>
            <th>Description</th>
            <th>Status</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody id="workorders-tbody">
        </tbody>
      </table>
    `;

    this.section.appendChild(tableDiv);

    // Populate and wire table
    this.renderTable();
    this.wireTableEvents();
  }

  /**
   * Render work orders table
   */
  renderTable() {
    const tbody = this.element.querySelector('#workorders-tbody');
    tbody.innerHTML = '';

    this.workorders.forEach((wo) => {
      const row = document.createElement('tr');
      const statusClass = `status-${wo.status}`;
      row.innerHTML = `
        <td>${wo.id}</td>
        <td>${wo.customer_name}</td>
        <td>${wo.project_description || '-'}</td>
        <td><span class="${statusClass}">${wo.status}</span></td>
        <td>${new Date(wo.created_date).toLocaleDateString()}</td>
        <td>
          <button class="btn-action edit-btn" data-id="${wo.id}">Edit</button>
          <select class="status-select" data-id="${wo.id}">
            <option value="active" ${wo.status === 'active' ? 'selected' : ''}>Active</option>
            <option value="paused" ${wo.status === 'paused' ? 'selected' : ''}>Paused</option>
            <option value="completed" ${wo.status === 'completed' ? 'selected' : ''}>Completed</option>
          </select>
          <button class="btn-action delete-btn" data-id="${wo.id}">Delete</button>
        </td>
      `;
      tbody.appendChild(row);
    });
  }

  /**
   * Wire form events
   */
  wireFormEvents() {
    const form = this.element.querySelector('#workorder-form');
    const cancelBtn = this.element.querySelector('#cancel-edit');

    form.addEventListener('submit', (e) => this.handleFormSubmit(e));

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        this.cancelEdit();
      });
    }
  }

  /**
   * Handle form submission
   */
  async handleFormSubmit(e) {
    e.preventDefault();

    const customerInput = this.element.querySelector('#workorder-customer');
    const descriptionInput = this.element.querySelector('#workorder-description');
    const statusSelect = this.element.querySelector('#workorder-status');

    const customer = customerInput.value.trim();
    const description = descriptionInput.value.trim();

    if (!customer) {
      this.errorDisplay.showError('Customer name is required');
      return;
    }

    const status = statusSelect ? statusSelect.value : 'active';
    await this.submitWorkOrder(customer, description, status);
  }

  /**
   * Submit work order create/update
   */
  async submitWorkOrder(customer, description, status) {
    try {
      if (this.editing) {
        await workorderService.update(this.editing.id, {
          customer_name: customer,
          project_description: description,
        });
        if (status !== this.editing.status) {
          await workorderService.updateStatus(this.editing.id, status);
        }
        this.errorDisplay.showSuccess('Work order updated');
        this.cancelEdit();
      } else {
        await workorderService.create(customer, description);
        this.errorDisplay.showSuccess(`Work order for "${customer}" created`);
      }

      await this.loadWorkOrders();
      this.renderTable();
      this.element.querySelector('#workorder-form').reset();
    } catch (error) {
      this.errorDisplay.showError(formatErrorForDisplay(error));
    }
  }

  /**
   * Wire table events
   */
  wireTableEvents() {
    const tbody = this.element.querySelector('#workorders-tbody');

    tbody.addEventListener('click', async (e) => {
      if (e.target.classList.contains('edit-btn')) {
        const id = e.target.dataset.id;
        this.editWorkOrder(id);
      } else if (e.target.classList.contains('delete-btn')) {
        const id = e.target.dataset.id;
        await this.deleteWorkOrder(id);
      }
    });

    tbody.addEventListener('change', async (e) => {
      if (e.target.classList.contains('status-select')) {
        const id = e.target.dataset.id;
        const newStatus = e.target.value;
        await this.updateStatus(id, newStatus);
      }
    });
  }

  /**
   * Edit work order
   */
  editWorkOrder(id) {
    const wo = this.workorders.find((w) => w.id === id);
    if (!wo) {
      return;
    }

    this.editing = wo;
    this.buildUI();
    this.populateFormWithWorkOrder(wo);
  }

  /**
   * Populate form with work order data
   */
  populateFormWithWorkOrder(wo) {
    this.element.querySelector('#workorder-customer').value = wo.customer_name;
    this.element.querySelector('#workorder-description').value = wo.project_description || '';
    if (this.element.querySelector('#workorder-status')) {
      this.element.querySelector('#workorder-status').value = wo.status;
    }
  }

  /**
   * Cancel edit
   */
  cancelEdit() {
    this.editing = null;
    this.buildUI();
  }

  /**
   * Update work order status
   */
  async updateStatus(id, newStatus) {
    try {
      await workorderService.updateStatus(id, newStatus);
      this.errorDisplay.showSuccess(`Status changed to ${newStatus}`);
      await this.loadWorkOrders();
      this.renderTable();
    } catch (error) {
      this.errorDisplay.showError(formatErrorForDisplay(error));
    }
  }

  /**
   * Delete work order
   */
  async deleteWorkOrder(id) {
    const wo = this.workorders.find((w) => w.id === id);
    if (!wo) {
      return;
    }

    if (!confirm(`Delete work order for "${wo.customer_name}"?`)) {
      return;
    }

    try {
      await workorderService.remove(id);
      this.errorDisplay.showSuccess('Work order deleted');
      await this.loadWorkOrders();
      this.renderTable();
    } catch (error) {
      this.errorDisplay.showError(formatErrorForDisplay(error));
    }
  }
}
