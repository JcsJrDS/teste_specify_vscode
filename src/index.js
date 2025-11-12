/**
 * Application Entry Point
 * Initializes database and mounts main navigation
 */

import * as db from './db/database.js';
import { OperatorPage } from './pages/operator-page.js';
import { AdminMachinesPage } from './pages/admin-machines-page.js';
import { AdminEmployeesPage } from './pages/admin-employees-page.js';
import { AdminWorkOrdersPage } from './pages/admin-workorders-page.js';
import { AdminOperationsPage } from './pages/admin-operations-page.js';
import { Navigation } from './components/navigation.js';
import { initializeGlobalErrorHandler } from './utils/global-error-handler.js';

/**
 * Initialize application (SC-001, SC-002)
 */
async function initializeApp() {
  try {
    // Initialize global error handler (T6-001)
    initializeGlobalErrorHandler();

    // Initialize database with schema
    await db.initialize();

    // Get app container
    const navContainer = document.getElementById('nav-container');
    const appContainer = document.getElementById('app');
    if (!navContainer || !appContainer) {
      console.error('Navigation or app container not found');
      return;
    }

    // Create page instances
    const pages = {
      operator: new OperatorPage(),
      machines: new AdminMachinesPage(),
      employees: new AdminEmployeesPage(),
      workorders: new AdminWorkOrdersPage(),
      operations: new AdminOperationsPage(),
    };

    // Create and render navigation
    const navigation = new Navigation(navContainer);
    navigation.setPages(pages);
    navigation.render();

    // Initialize to operator page
    await navigation.initialize();
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to initialize app:', error);
    const container = document.getElementById('app');
    if (container) {
      container.innerHTML = `<div class="error">Failed to initialize application: ${error.message}</div>`;
    }
  }
}

// Initialize when DOM ready
document.addEventListener('DOMContentLoaded', initializeApp);
