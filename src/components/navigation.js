/**
 * Navigation Component
 * Page switcher for main application
 */

export class Navigation {
  constructor(container) {
    this.container = container;
    this.currentPage = null;
    this.pages = {
      operator: null,
      machines: null,
      employees: null,
      workorders: null,
      operations: null,
    };
  }

  /**
   * Initialize navigation with pages
   */
  setPages(pagesObj) {
    this.pages = pagesObj;
  }

  /**
   * Render navigation UI
   */
  render() {
    const nav = document.createElement('nav');
    nav.id = 'main-nav';
    nav.className = 'main-navigation';
    nav.innerHTML = `
      <div class="nav-container">
        <h1 class="nav-title">Time Tracking System</h1>
        <ul class="nav-menu">
          <li><button class="nav-btn" data-page="operator">Operator</button></li>
          <li><button class="nav-btn" data-page="machines">Machines</button></li>
          <li><button class="nav-btn" data-page="employees">Employees</button></li>
          <li><button class="nav-btn" data-page="workorders">Work Orders</button></li>
          <li><button class="nav-btn" data-page="operations">Operations</button></li>
        </ul>
      </div>
    `;

    // Wire events
    nav.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        const page = e.target.dataset.page;
        await this.switchPage(page);
      });
    });

    this.container.appendChild(nav);
  }

  /**
   * Switch to page
   */
  async switchPage(pageName) {
    if (this.currentPage === pageName) {
      return;
    }

    // Remove current page
    const appContainer = document.getElementById('app');
    appContainer.innerHTML = '';

    // Render new page
    const page = this.pages[pageName];
    if (page && typeof page.render === 'function') {
      await page.render(appContainer);
      this.currentPage = pageName;

      // Update active nav button
      document.querySelectorAll('.nav-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.page === pageName);
      });
    }
  }

  /**
   * Initialize to operator page
   */
  async initialize() {
    await this.switchPage('operator');
  }
}
