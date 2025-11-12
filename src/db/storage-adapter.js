/**
 * Storage Adapter
 * Wraps IndexedDB with localStorage fallback for persistence
 */

const STORE_NAME = 'app-data';
const DB_NAME = 'time-tracking-db';
const DB_VERSION = 1;

class StorageAdapter {
  constructor() {
    this.db = null;
    this.useIndexedDB = true;
    this.initialized = false;
  }

  /**
   * Initialize IndexedDB connection
   * @returns {Promise<void>}
   */
  async initialize() {
    if (this.initialized) {
      return;
    }

    try {
      // Check if IndexedDB is available
      if (!('indexedDB' in window)) {
        console.warn('IndexedDB not available, using localStorage fallback');
        this.useIndexedDB = false;
        this.initialized = true;
        return;
      }

      return new Promise((resolve, _reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => {
          console.error('IndexedDB open failed:', request.error);
          this.useIndexedDB = false;
          this.initialized = true;
          resolve();
        };

        request.onsuccess = () => {
          this.db = request.result;
          this.initialized = true;
          resolve();
        };

        request.onupgradeneeded = (event) => {
          const db = event.target.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME);
          }
        };
      });
    } catch (error) {
      console.error('Storage initialization error:', error);
      this.useIndexedDB = false;
      this.initialized = true;
    }
  }

  /**
   * Save data to storage
   * @param {string} key - Storage key
   * @param {any} data - Data to save (will be JSON stringified)
   * @returns {Promise<void>}
   */
  async save(key, data) {
    if (!this.initialized) {
      await this.initialize();
    }

    const serialized = JSON.stringify(data);

    if (this.useIndexedDB && this.db) {
      return new Promise((resolve, reject) => {
        try {
          const transaction = this.db.transaction([STORE_NAME], 'readwrite');
          const store = transaction.objectStore(STORE_NAME);
          const request = store.put(serialized, key);

          request.onerror = () => reject(request.error);
          request.onsuccess = () => resolve();

          transaction.onerror = () => reject(transaction.error);
        } catch (error) {
          console.warn('IndexedDB save failed, falling back to localStorage');
          this.useIndexedDB = false;
          localStorage.setItem(`app-${key}`, serialized);
          resolve();
        }
      });
    } else {
      localStorage.setItem(`app-${key}`, serialized);
    }
  }

  /**
   * Load data from storage
   * @param {string} key - Storage key
   * @returns {Promise<any>} Loaded data or null
   */
  async load(key) {
    if (!this.initialized) {
      await this.initialize();
    }

    if (this.useIndexedDB && this.db) {
      return new Promise((resolve, reject) => {
        try {
          const transaction = this.db.transaction([STORE_NAME], 'readonly');
          const store = transaction.objectStore(STORE_NAME);
          const request = store.get(key);

          request.onerror = () => reject(request.error);
          request.onsuccess = () => {
            const data = request.result;
            resolve(data ? JSON.parse(data) : null);
          };

          transaction.onerror = () => reject(transaction.error);
        } catch (error) {
          console.warn('IndexedDB load failed, falling back to localStorage');
          this.useIndexedDB = false;
          const data = localStorage.getItem(`app-${key}`);
          resolve(data ? JSON.parse(data) : null);
        }
      });
    } else {
      const data = localStorage.getItem(`app-${key}`);
      return data ? JSON.parse(data) : null;
    }
  }

  /**
   * Remove data from storage
   * @param {string} key - Storage key
   * @returns {Promise<void>}
   */
  async remove(key) {
    if (!this.initialized) {
      await this.initialize();
    }

    if (this.useIndexedDB && this.db) {
      return new Promise((resolve, reject) => {
        try {
          const transaction = this.db.transaction([STORE_NAME], 'readwrite');
          const store = transaction.objectStore(STORE_NAME);
          const request = store.delete(key);

          request.onerror = () => reject(request.error);
          request.onsuccess = () => resolve();

          transaction.onerror = () => reject(transaction.error);
        } catch (error) {
          console.warn('IndexedDB remove failed, falling back to localStorage');
          this.useIndexedDB = false;
          localStorage.removeItem(`app-${key}`);
          resolve();
        }
      });
    } else {
      localStorage.removeItem(`app-${key}`);
    }
  }

  /**
   * Clear all storage
   * @returns {Promise<void>}
   */
  async clear() {
    if (!this.initialized) {
      await this.initialize();
    }

    if (this.useIndexedDB && this.db) {
      return new Promise((resolve, reject) => {
        try {
          const transaction = this.db.transaction([STORE_NAME], 'readwrite');
          const store = transaction.objectStore(STORE_NAME);
          const request = store.clear();

          request.onerror = () => reject(request.error);
          request.onsuccess = () => resolve();

          transaction.onerror = () => reject(transaction.error);
        } catch (error) {
          console.warn('IndexedDB clear failed, falling back to localStorage');
          this.useIndexedDB = false;
          localStorage.clear();
          resolve();
        }
      });
    } else {
      localStorage.clear();
    }
  }
}

// Export singleton instance
export const storage = new StorageAdapter();

// Also export class for testing
export { StorageAdapter };
