/**
 * Admin Employees Page
 * CRUD interface for employee management (US3)
 */

import * as employeeService from '../services/employee-service.js';
import { ErrorDisplay } from '../components/error-display.js';
import { validateBadgeFormat } from '../services/validation-service.js';
import { formatErrorForDisplay } from '../utils/error-handlers.js';

export class AdminEmployeesPage {
  constructor() {
    this.element = null;
    this.employees = [];
    this.showInactive = false;
    this.editing = null;
    this.errorDisplay = null;
  }

  /**
   * Initialize and render admin employees page
   * @param {HTMLElement} container - Container element
   */
  async render(container) {
    this.element = document.createElement('main');
    this.element.id = 'admin-employees-page';

    try {
      await this.loadEmployees();
      this.buildUI();
      container.appendChild(this.element);
    } catch (error) {
      console.error('Failed to render admin employees page:', error);
      this.element.innerHTML = `<p>Error loading employees: ${error.message}</p>`;
      container.appendChild(this.element);
    }
  }

  /**
   * Load employees from service
   */
  async loadEmployees() {
    this.employees = await employeeService.getAll();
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
    header.textContent = 'Employee Management';
    this.element.appendChild(header);

    const errorContainer = document.createElement('div');
    errorContainer.id = 'employee-error-container';
    this.element.appendChild(errorContainer);

    this.errorDisplay = new ErrorDisplay('#employee-error-container');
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
    const formTitle = this.editing ? 'Edit Employee' : 'Add New Employee';
    const cancelBtn = this.editing
      ? '<button type="button" id="cancel-edit" class="btn btn-secondary">Cancel</button>'
      : '';

    container.innerHTML = `
      <h2>${formTitle}</h2>
      <form id="employee-form">
        ${this.buildNameField()}
        ${this.buildBadgeField()}
        ${this.buildRoleField()}
        ${this.buildDepartmentField()}
        <div class="form-actions">
          <button type="submit" class="btn btn-primary">
            ${this.editing ? 'Update Employee' : 'Add Employee'}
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
        <label for="employee-name">Name *</label>
        <input
          type="text"
          id="employee-name"
          name="name"
          required
          maxlength="100"
          placeholder="Employee name"
        />
      </div>
    `;
  }

  /**
   * Build badge field HTML
   */
  buildBadgeField() {
    return `
      <div class="form-group">
        <label for="employee-badge">Badge Number *</label>
        <input
          type="text"
          id="employee-badge"
          name="badge"
          required
          maxlength="20"
          placeholder="3-10 alphanumeric characters"
        />
        <small>Required, 3-10 alphanumeric characters</small>
      </div>
    `;
  }

  /**
   * Build role field HTML
   */
  buildRoleField() {
    return `
      <div class="form-group">
        <label for="employee-role">Role</label>
        <input
          type="text"
          id="employee-role"
          name="role"
          maxlength="50"
          placeholder="e.g., Senior Operator"
        />
      </div>
    `;
  }

  /**
   * Build department field HTML
   */
  buildDepartmentField() {
    return `
      <div class="form-group">
        <label for="employee-department">Department</label>
        <input
          type="text"
          id="employee-department"
          name="department"
          maxlength="50"
          placeholder="e.g., CNC"
        />
      </div>
    `;
  }

  /**
   * Wire form events
   */
  wireFormEvents() {
    const form = this.element.querySelector('#employee-form');
    form.addEventListener('submit', (e) => this.handleFormSubmit(e));

    const cancelBtn = this.element.querySelector('#cancel-edit');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        this.cancelEdit();
      });
    }

    const badgeInput = this.element.querySelector('#employee-badge');
    badgeInput.addEventListener('blur', () => this.validateBadge());
  }

  /**
   * Build table section
   */
  buildTableSection() {
    const tableDiv = document.createElement('div');
    tableDiv.className = 'table-container';

    tableDiv.innerHTML = `
      <div class="table-controls">
        <h2>Employees</h2>
        <label>
          <input type="checkbox" id="show-inactive" ${this.showInactive ? 'checked' : ''} />
          Show Inactive
        </label>
      </div>
      <table id="employees-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Badge</th>
            <th>Role</th>
            <th>Department</th>
            <th>Status</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody id="employees-tbody">
        </tbody>
      </table>
    `;

    this.section.appendChild(tableDiv);

    // Populate and wire table
    this.renderTable();
    this.wireTableEvents();
    this.wireFilterEvents();
  }

  /**
   * Render employees table
   */
  renderTable() {
    const tbody = this.element.querySelector('#employees-tbody');
    tbody.innerHTML = '';

    const displayEmployees = this.showInactive
      ? this.employees
      : this.employees.filter((e) => e.active_status === 1);

    displayEmployees.forEach((employee) => {
      const row = document.createElement('tr');
      const status = employee.active_status === 1 ? 'Active' : 'Inactive';
      row.innerHTML = `
        <td>${employee.id}</td>
        <td>${employee.name}</td>
        <td>${employee.badge_number}</td>
        <td>${employee.role || '-'}</td>
        <td>${employee.department || '-'}</td>
        <td>${status}</td>
        <td>${new Date(employee.created_date).toLocaleDateString()}</td>
        <td>
          <button class="btn-action edit-btn" data-id="${employee.id}">Edit</button>
          ${employee.active_status === 1
            ? `<button class="btn-action deactivate-btn" data-id="${employee.id}">Deactivate</button>`
            : `<button class="btn-action reactivate-btn" data-id="${employee.id}">Reactivate</button>`}
        </td>
      `;
      tbody.appendChild(row);
    });
  }

  /**
   * Validate badge format and uniqueness
   */
  async validateBadge() {
    const badgeInput = this.element.querySelector('#employee-badge');
    const badge = badgeInput.value.trim();

    if (!badge) {
      return;
    }

    const isValid = validateBadgeFormat(badge);
    if (!isValid) {
      this.errorDisplay.showError('Badge must be 3-10 alphanumeric characters');
      return;
    }

    const exists = this.employees.some(
      (e) => e.badge_number.toLowerCase() === badge.toLowerCase() && e.id !== (this.editing?.id || null)
    );

    if (exists) {
      this.errorDisplay.showError('Badge number already exists');
    }
  }

  /**
   * Handle form submission
   */
  async handleFormSubmit(e) {
    e.preventDefault();

    const nameInput = this.element.querySelector('#employee-name');
    const badgeInput = this.element.querySelector('#employee-badge');
    const roleInput = this.element.querySelector('#employee-role');
    const deptInput = this.element.querySelector('#employee-department');

    const name = nameInput.value.trim();
    const badge = badgeInput.value.trim();

    if (!this.validateFormInputs(name, badge)) {
      return;
    }

    const role = roleInput.value.trim();
    const department = deptInput.value.trim();

    if (this.isBadgeDuplicate(badge)) {
      this.errorDisplay.showError('Badge number already exists');
      return;
    }

    await this.submitEmployee(name, badge, role, department);
  }

  /**
   * Validate form inputs
   */
  validateFormInputs(name, badge) {
    if (!name) {
      this.errorDisplay.showError('Name is required');
      return false;
    }

    if (!badge) {
      this.errorDisplay.showError('Badge number is required');
      return false;
    }

    const isValid = validateBadgeFormat(badge);
    if (!isValid) {
      this.errorDisplay.showError('Badge must be 3-10 alphanumeric characters');
      return false;
    }

    return true;
  }

  /**
   * Check if badge is duplicate
   */
  isBadgeDuplicate(badge) {
    return this.employees.some(
      (e) => e.badge_number.toLowerCase() === badge.toLowerCase() && e.id !== (this.editing?.id || null)
    );
  }

  /**
   * Submit employee create/update
   */
  async submitEmployee(name, badge, role, department) {
    try {
      if (this.editing) {
        await employeeService.update(this.editing.id, {
          name,
          badge_number: badge,
          role,
          department,
        });
        this.errorDisplay.showSuccess(`Employee "${name}" updated`);
        this.cancelEdit();
      } else {
        await employeeService.create(name, badge, role || undefined, department || undefined);
        this.errorDisplay.showSuccess(`Employee "${name}" created`);
      }

      await this.loadEmployees();
      this.renderTable();
      this.element.querySelector('#employee-form').reset();
    } catch (error) {
      this.errorDisplay.showError(formatErrorForDisplay(error));
    }
  }

  /**
   * Wire table events
   */
  wireTableEvents() {
    const tbody = this.element.querySelector('#employees-tbody');

    tbody.addEventListener('click', async (e) => {
      if (e.target.classList.contains('edit-btn')) {
        const id = e.target.dataset.id;
        this.editEmployee(id);
      } else if (e.target.classList.contains('deactivate-btn')) {
        const id = e.target.dataset.id;
        await this.deactivateEmployee(id);
      } else if (e.target.classList.contains('reactivate-btn')) {
        const id = e.target.dataset.id;
        await this.reactivateEmployee(id);
      }
    });
  }

  /**
   * Wire filter events
   */
  wireFilterEvents() {
    const checkbox = this.element.querySelector('#show-inactive');
    checkbox.addEventListener('change', (e) => {
      this.showInactive = e.target.checked;
      this.renderTable();
    });
  }

  /**
   * Edit employee
   */
  editEmployee(id) {
    const employee = this.employees.find((e) => e.id === id);
    if (!employee) {
      return;
    }

    this.editing = employee;
    this.buildUI();
    this.populateFormWithEmployee(employee);
  }

  /**
   * Populate form with employee data
   */
  populateFormWithEmployee(employee) {
    this.element.querySelector('#employee-name').value = employee.name;
    this.element.querySelector('#employee-badge').value = employee.badge_number;
    this.element.querySelector('#employee-role').value = employee.role || '';
    this.element.querySelector('#employee-department').value = employee.department || '';
  }

  /**
   * Cancel edit
   */
  cancelEdit() {
    this.editing = null;
    this.buildUI();
  }

  /**
   * Deactivate employee
   */
  async deactivateEmployee(id) {
    const employee = this.employees.find((e) => e.id === id);
    if (!employee) {
      return;
    }

    if (!confirm(`Deactivate employee "${employee.name}"?`)) {
      return;
    }

    try {
      await employeeService.update(id, { active_status: 0 });
      this.errorDisplay.showSuccess('Employee deactivated');
      await this.loadEmployees();
      this.renderTable();
    } catch (error) {
      this.errorDisplay.showError(formatErrorForDisplay(error));
    }
  }

  /**
   * Reactivate employee
   */
  async reactivateEmployee(id) {
    const employee = this.employees.find((e) => e.id === id);
    if (!employee) {
      return;
    }

    try {
      await employeeService.update(id, { active_status: 1 });
      this.errorDisplay.showSuccess('Employee reactivated');
      await this.loadEmployees();
      this.renderTable();
    } catch (error) {
      this.errorDisplay.showError(formatErrorForDisplay(error));
    }
  }
}
