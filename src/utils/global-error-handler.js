/**
 * Global error handler for uncaught exceptions
 * Displays error overlay to user with recovery options
 */

export function initializeGlobalErrorHandler() {
  // Handle uncaught errors
  window.addEventListener('error', (event) => {
    console.error('Uncaught error:', event.error);
    showErrorOverlay(
      'An unexpected error occurred',
      event.error?.message || 'Something went wrong. Please try refreshing the page.'
    );
  });

  // Handle unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    showErrorOverlay(
      'An unexpected error occurred',
      event.reason?.message || 'Something went wrong. Please try refreshing the page.'
    );
  });
}

/**
 * Create error overlay HTML structure
 * @param {string} title - Error title
 * @param {string} message - Error message
 * @returns {HTMLElement} - Error overlay element
 */
function createErrorOverlay(title, message) {
  const overlay = document.createElement('div');
  overlay.id = 'error-overlay';
  overlay.className = 'error-overlay';
  overlay.innerHTML = `
    <div class="error-overlay-content">
      <div class="error-overlay-icon">⚠️</div>
      <h2>${title}</h2>
      <p>${message}</p>
      <div class="error-overlay-actions">
        <button id="reload-btn" class="btn btn-primary">Reload Page</button>
        <button id="close-btn" class="btn btn-secondary">Dismiss</button>
      </div>
      <details class="error-overlay-details">
        <summary>Technical Details</summary>
        <pre id="error-details-content"></pre>
      </details>
    </div>
  `;
  return overlay;
}

/**
 * Get main overlay styles
 * @returns {string} - CSS for overlay container
 */
function getMainStyles() {
  return `
    .error-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.7);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    .error-overlay-content {
      background: white;
      border-radius: 8px;
      padding: 2rem;
      max-width: 500px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
      text-align: center;
    }
    .error-overlay-icon {
      font-size: 3rem;
      margin-bottom: 1rem;
    }
  `;
}

/**
 * Get content and button styles
 * @returns {string} - CSS for text and buttons
 */
function getContentStyles() {
  return `
    .error-overlay-content h2 {
      margin: 0.5rem 0 1rem;
      color: #d32f2f;
      font-size: 1.5rem;
    }
    .error-overlay-content p {
      color: #666;
      margin: 1rem 0;
      line-height: 1.5;
    }
    .error-overlay-actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
      margin: 2rem 0;
    }
    .btn {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 4px;
      font-size: 1rem;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.3s ease;
    }
    .btn-primary {
      background: #1976d2;
      color: white;
    }
    .btn-primary:hover {
      background: #1565c0;
    }
    .btn-secondary {
      background: #e0e0e0;
      color: #333;
    }
    .btn-secondary:hover {
      background: #d0d0d0;
    }
  `;
}

/**
 * Get details section styles
 * @returns {string} - CSS for details element
 */
function getDetailsStyles() {
  return `
    .error-overlay-details {
      margin-top: 1.5rem;
      text-align: left;
      border-top: 1px solid #eee;
      padding-top: 1rem;
    }
    .error-overlay-details summary {
      cursor: pointer;
      color: #1976d2;
      font-weight: 600;
      user-select: none;
    }
    #error-details-content {
      background: #f5f5f5;
      padding: 1rem;
      border-radius: 4px;
      font-size: 0.85rem;
      max-height: 200px;
      overflow-y: auto;
      margin-top: 0.5rem;
      color: #666;
    }
  `;
}

/**
 * Get error overlay styles as string
 * @returns {string} - CSS styles for error overlay
 */
function getErrorOverlayStyles() {
  return getMainStyles() + getContentStyles() + getDetailsStyles();
}

/**
 * Inject error overlay styles if not present
 */
function injectErrorStyles() {
  if (document.getElementById('error-overlay-styles')) {
    return;
  }

  const style = document.createElement('style');
  style.id = 'error-overlay-styles';
  style.textContent = getErrorOverlayStyles();
  document.head.appendChild(style);
}

/**
 * Wire event handlers to error overlay buttons
 * @param {HTMLElement} overlay - Error overlay element
 */
function wireErrorOverlayEvents(overlay) {
  const reloadBtn = overlay.querySelector('#reload-btn');
  const closeBtn = overlay.querySelector('#close-btn');

  if (reloadBtn) {
    reloadBtn.addEventListener('click', () => {
      window.location.reload();
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      overlay.remove();
    });
  }
}

/**
 * Display error overlay with recovery options
 * @param {string} title - Error title
 * @param {string} message - Error message
 */
function showErrorOverlay(title, message) {
  // Remove existing overlay if present
  const existing = document.getElementById('error-overlay');
  if (existing) {
    existing.remove();
  }

  // Inject styles
  injectErrorStyles();

  // Create and mount overlay
  const overlay = createErrorOverlay(title, message);
  document.body.appendChild(overlay);

  // Wire events
  wireErrorOverlayEvents(overlay);
}
