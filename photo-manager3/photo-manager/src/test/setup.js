// Test setup for Vitest
import { vi } from 'vitest'

// Mock IndexedDB for testing
global.indexedDB = {
  open: vi.fn(),
  deleteDatabase: vi.fn()
}

// Mock Dexie
vi.mock('dexie', () => ({
  default: class MockDexie {
    constructor(name) {
      this.name = name
      this.tables = {}
    }

    version(version) {
      this.currentVersion = version
      return this
    }

    stores(stores) {
      this.tables = stores
      return this
    }

    async open() {
      return Promise.resolve()
    }

    async transaction(mode, tables, callback) {
      return callback()
    }

    get table() {
      return {
        add: vi.fn(),
        get: vi.fn(),
        where: vi.fn(() => ({
          equals: vi.fn(),
          startsWithIgnoreCase: vi.fn(),
          first: vi.fn(),
          toArray: vi.fn()
        })),
        toArray: vi.fn(),
        count: vi.fn(),
        put: vi.fn(),
        delete: vi.fn(),
        orderBy: vi.fn(() => ({
          reverse: vi.fn(() => ({
            first: vi.fn()
          }))
        }))
      }
    }
  }
}))