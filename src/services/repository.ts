import type { Draft, DraftSummary } from '@/types/draft';
import { DB_NAME, DB_VERSION, DRAFT_STORE } from '@/constants/storage';

export interface BiodataRepository {
  list(): Promise<DraftSummary[]>;
  get(id: string): Promise<Draft | null>;
  save(draft: Draft): Promise<void>;
  remove(id: string): Promise<void>;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(DRAFT_STORE)) {
        db.createObjectStore(DRAFT_STORE, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export const indexedDbRepository: BiodataRepository = {
  async list() {
    const db = await openDb();
    const records = await requestToPromise(db.transaction(DRAFT_STORE, 'readonly').objectStore(DRAFT_STORE).getAll());
    return (records as Draft[])
      .map((draft) => ({
        id: draft.id,
        name: draft.name,
        templateId: draft.templateId,
        updatedAt: draft.updatedAt,
        createdAt: draft.createdAt,
        fullName: draft.biodata.personal.fullName,
      }))
      .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  },
  async get(id) {
    const db = await openDb();
    const record = await requestToPromise(db.transaction(DRAFT_STORE, 'readonly').objectStore(DRAFT_STORE).get(id));
    return (record as Draft | undefined) ?? null;
  },
  async save(draft) {
    const db = await openDb();
    const store = db.transaction(DRAFT_STORE, 'readwrite').objectStore(DRAFT_STORE);
    await requestToPromise(store.put(draft));
  },
  async remove(id) {
    const db = await openDb();
    const store = db.transaction(DRAFT_STORE, 'readwrite').objectStore(DRAFT_STORE);
    await requestToPromise(store.delete(id));
  },
};

/**
 * Future remote sync. Not enabled. A server implementation must authorize the owner
 * and validate payloads with the same zod schemas before storing them.
 */
export function createHttpRepository(_baseUrl: string): BiodataRepository {
  const unavailable = () => Promise.reject(new Error('Remote sync is not enabled.'));
  return {
    list: unavailable,
    get: unavailable,
    save: unavailable,
    remove: unavailable,
  };
}

export const biodataRepository: BiodataRepository = indexedDbRepository;
