import { openDB, type IDBPDatabase } from 'idb';

const DB_NAME = 'russia-econ-pwa';
const DB_VERSION = 1;

export type StoreName = 'indicators' | 'records' | 'crises' | 'sources' | 'settings';

let dbInstance: IDBPDatabase | null = null;

export function getDb(): Promise<IDBPDatabase> {
  if (dbInstance) return Promise.resolve(dbInstance);
  return initDb();
}

export async function initDb(): Promise<IDBPDatabase> {
  dbInstance = await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('indicators')) {
        const store = db.createObjectStore('indicators', { keyPath: 'id' });
        store.createIndex('category', 'category');
      }
      if (!db.objectStoreNames.contains('records')) {
        const store = db.createObjectStore('records', { keyPath: 'id', autoIncrement: true });
        store.createIndex('indicatorId', 'indicatorId');
        store.createIndex('date', 'date');
        store.createIndex('indicatorDate', ['indicatorId', 'date']);
      }
      if (!db.objectStoreNames.contains('crises')) {
        const store = db.createObjectStore('crises', { keyPath: 'id' });
        store.createIndex('yearStart', 'yearStart');
        store.createIndex('type', 'type');
      }
      if (!db.objectStoreNames.contains('sources')) {
        db.createObjectStore('sources', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'key' });
      }
    },
  });
  return dbInstance;
}

export async function clearAll(): Promise<void> {
  const db = await getDb();
  const stores: StoreName[] = ['indicators', 'records', 'crises', 'sources', 'settings'];
  for (const store of stores) {
    await db.clear(store);
  }
}
