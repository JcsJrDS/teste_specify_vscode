/**
 * Operator Page
 * Main time tracking UI for operators
 */

import * as machineService from '../services/machine-service.js';
import * as workorderService from '../services/workorder-service.js';
import * as operationService from '../services/operation-service.js';
import * as timerService from '../services/timer-service.js';
import * as timeEntryService from '../services/timeentry-service.js';
import { DropdownSelector } from '../components/dropdown-selector.js';
import { TimerDisplay } from '../components/timer-display.js';
import { ActionButton } from '../components/action-button.js';
import { ErrorDisplay } from '../components/error-display.js';
import { formatErrorForDisplay } from '../utils/error-handlers.js';

export class OperatorPage {
  constructor() {
    this.element = null;
    this.machines = [];
    this.workorders = [];
    this.operations = [];
    this.selectedMachine = null;
    this.selectedWorkOrder = null;
    this.selectedOperation = null;
    this.components = {};
  }

  /**
   * Initialize and render operator page
   * @param {HTMLElement} container - Container element
   */
  async render(container) {
    this.element = document.createElement('main');
    this.element.id = 'operator-page';

    try {
      // Load data
      await this.loadData();

      // Build UI
      this.buildUI();
      container.appendChild(this.element);
    } catch (error) {
      console.error('Failed to render operator page:', error);
      this.element.innerHTML = `<p>Error loading operator page: ${error.message}</p>`;
      container.appendChild(this.element);
    }
  }

  /**
   * Load initial data from services
   */
  async loadData() {
    this.machines = await machineService.getAll();
    this.workorders = await workorderService.getActive();
  }

  /**
   * Build UI structure
   */
  buildUI() {
    this.element.innerHTML = `
      <h1>Time Tracking</h1>
      <div id="error-display-container"></div>
      <section class="operator-section">
        <div class="selector-group">
          <div id="machine-selector"></div>
          <div id="workorder-selector"></div>
          <div id="operation-selector"></div>
        </div>
      </section>
      <section class="timer-section">
        <div id="timer-display-container"></div>
      </section>
      <section class="controls-section">
        <div id="button-group" class="button-group"></div>
      </section>
    `;

    this.createComponents();
    this.setupButtons();
    this.updatePlayButtonState();
  }

  /**
   * Create and initialize all UI components
   */
  createComponents() {
    // Error display
    this.components.errorDisplay = new ErrorDisplay('#error-display-container');
    this.components.errorDisplay.render();

    // Machine selector
    this.components.machineSelector = new DropdownSelector(
      'Machine',
      this.formatOptions(this.machines),
      (value) => this.handleMachineChange(value)
    );
    this.components.machineSelector.render(
      this.element.querySelector('#machine-selector')
    );

    // Work order selector
    this.components.workorderSelector = new DropdownSelector(
      'Work Order',
      this.formatOptions(this.workorders),
      (value) => this.handleWorkOrderChange(value)
    );
    this.components.workorderSelector.render(
      this.element.querySelector('#workorder-selector')
    );

    // Operation selector
    this.components.operationSelector = new DropdownSelector(
      'Operation',
      [],
      (value) => this.handleOperationChange(value)
    );
    this.components.operationSelector.render(
      this.element.querySelector('#operation-selector')
    );

    // Timer display - pass the container element directly instead of selector
    const timerContainer = this.element.querySelector('#timer-display-container');
    this.components.timerDisplay = new TimerDisplay(timerContainer);
    this.components.timerDisplay.render();
  }

  /**
   * Setup control buttons
   */
  setupButtons() {
    const buttonGroup = this.element.querySelector('#button-group');

    this.components.playButton = new ActionButton('Play', 'play', () =>
      this.handlePlay()
    );
    this.components.playButton.render(buttonGroup);
    this.components.playButton.setDisabled(true);

    this.components.pauseButton = new ActionButton('Pause', 'pause', () =>
      this.handlePause()
    );
    this.components.pauseButton.render(buttonGroup);
    this.components.pauseButton.setDisabled(true);

    this.components.stopButton = new ActionButton('Stop', 'stop', () =>
      this.handleStop()
    );
    this.components.stopButton.render(buttonGroup);
    this.components.stopButton.setDisabled(true);

    this.components.resumeButton = new ActionButton('Resume', 'resume', () =>
      this.handleResume()
    );
    this.components.resumeButton.render(buttonGroup);
    this.components.resumeButton.setDisabled(true);
  }

  /**
   * Handle machine selection change
   */
  async handleMachineChange(machineId) {
    this.selectedMachine = machineId;
    // Note: FR-018 allows changing machine mid-timer without stopping
  }

  /**
   * Handle work order selection change
   */
  async handleWorkOrderChange(workorderId) {
    this.selectedWorkOrder = workorderId;

    // Update operations dropdown
    if (workorderId) {
      this.operations = await operationService.getAll(workorderId);
      this.components.operationSelector.setOptions(this.formatOptions(this.operations));
      this.components.operationSelector.clear();
      this.selectedOperation = null;
    } else {
      this.components.operationSelector.setOptions([]);
    }

    this.updatePlayButtonState();
  }

  /**
   * Handle operation selection change
   */
  handleOperationChange(operationId) {
    this.selectedOperation = operationId;
    this.updatePlayButtonState();
  }

  /**
   * Update play button enabled state (FR-012)
   */
  updatePlayButtonState() {
    const canPlay =
      this.selectedWorkOrder && this.selectedOperation && !timerService.isRunning();
    this.components.playButton.setDisabled(!canPlay);
  }

  /**
   * Handle play button click (FR-012)
   */
  async handlePlay() {
    if (!this.selectedWorkOrder || !this.selectedOperation) {
      this.components.errorDisplay.showError(
        'Please select a work order and operation before starting'
      );
      return;
    }

    try {
      await timerService.start(this.selectedWorkOrder, this.selectedOperation);
      this.components.timerDisplay.start(() => timerService.getElapsedSeconds());
      this.updateUIForRunning();
    } catch (error) {
      this.components.errorDisplay.showError(formatErrorForDisplay(error, 'timer'));
    }
  }

  /**
   * Handle pause button click (FR-014)
   */
  async handlePause() {
    try {
      await timerService.pause();
      this.components.timerDisplay.stop();
      this.updateUIForPaused();
    } catch (error) {
      this.components.errorDisplay.showError(formatErrorForDisplay(error, 'timer'));
    }
  }

  /**
   * Handle resume button click (FR-015)
   */
  async handleResume() {
    try {
      await timerService.resume();
      this.components.timerDisplay.start(() => timerService.getElapsedSeconds());
      this.updateUIForRunning();
    } catch (error) {
      this.components.errorDisplay.showError(formatErrorForDisplay(error, 'timer'));
    }
  }

  /**
   * Handle stop button click (FR-016)
   */
  async handleStop() {
    try {
      const elapsedSeconds = await timerService.stop();

      // Validate elapsed time (FR-019)
      if (elapsedSeconds === 0) {
        this.components.errorDisplay.showError('Cannot save time entry with 0 elapsed time');
        return;
      }

      // Validate operation selected (FR-019)
      if (!this.selectedOperation) {
        this.components.errorDisplay.showError('Please select an operation before saving');
        return;
      }

      // Create time entry (FR-016, FR-017)
      await timeEntryService.create(
        'current-employee', // TODO: Get from auth context
        this.selectedMachine,
        this.selectedWorkOrder,
        elapsedSeconds,
        {
          operationId: this.selectedOperation,
        }
      );

      this.components.timerDisplay.reset();
      this.components.errorDisplay.showSuccess(
        `Time entry saved: ${elapsedSeconds} seconds`
      );
      this.updateUIForStopped();
    } catch (error) {
      this.components.errorDisplay.showError(
        formatErrorForDisplay(error, 'database')
      );
    }
  }

  /**
   * Update UI when timer is running
   */
  updateUIForRunning() {
    this.components.playButton.setDisabled(true);
    this.components.pauseButton.setDisabled(false);
    this.components.stopButton.setDisabled(false);
    this.components.resumeButton.setDisabled(true);
  }

  /**
   * Update UI when timer is paused
   */
  updateUIForPaused() {
    this.components.playButton.setDisabled(true);
    this.components.pauseButton.setDisabled(true);
    this.components.stopButton.setDisabled(false);
    this.components.resumeButton.setDisabled(false);
  }

  /**
   * Update UI when timer is stopped
   */
  updateUIForStopped() {
    this.components.playButton.setDisabled(!this.selectedWorkOrder || !this.selectedOperation);
    this.components.pauseButton.setDisabled(true);
    this.components.stopButton.setDisabled(true);
    this.components.resumeButton.setDisabled(true);
  }

  /**
   * Format data for dropdown options
   */
  formatOptions(items) {
    return items.map((item) => ({
      id: item.id,
      label: item.name || item.customer_name || item.id,
    }));
  }
}
