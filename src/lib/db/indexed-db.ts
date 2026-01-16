// ============================================================================
// COGNITIVE OS — DATABASE LAYER
// IndexedDB wrapper for persistent storage
// ============================================================================

import { openDB, DBSchema, IDBPDatabase } from 'idb';
import type {
  Task,
  Note,
  Resource,
  Folder,
  ResourceFolder,
  Project,
  Subject,
  Tag,
  Mode,
  TimerSession,
  DailyMetrics,
  Achievement,
} from '@/types';

// ============================================================================
// DATABASE SCHEMA
// ============================================================================

interface CognitiveOSDB extends DBSchema {
  tasks: {
    key: string;
    value: Task;
    indexes: {
      'by-status': string;
      'by-priority': string;
      'by-project': string;
      'by-subject': string;
      'by-deadline': string;
      'by-scheduled': string;
    };
  };
  notes: {
    key: string;
    value: Note;
    indexes: {
      'by-folder': string;
      'by-updated': string;
    };
  };
  resources: {
    key: string;
    value: Resource;
    indexes: {
      'by-type': string;
      'by-folder': string;
      'by-subject': string;
    };
  };
  folders: {
    key: string;
    value: Folder;
    indexes: {
      'by-parent': string;
    };
  };
  resourceFolders: {
    key: string;
    value: ResourceFolder;
    indexes: {
      'by-parent': string;
    };
  };
  projects: {
    key: string;
    value: Project;
  };
  subjects: {
    key: string;
    value: Subject;
  };
  tags: {
    key: string;
    value: Tag;
    indexes: {
      'by-name': string;
    };
  };
  modes: {
    key: string;
    value: Mode;
  };
  sessions: {
    key: string;
    value: TimerSession;
    indexes: {
      'by-date': string;
      'by-mode': string;
      'by-task': string;
    };
  };
  dailyMetrics: {
    key: string;
    value: DailyMetrics;
  };
  achievements: {
    key: string;
    value: Achievement;
    indexes: {
      'by-type': string;
      'by-unlocked': string;
    };
  };
}

// ============================================================================
// DATABASE INITIALIZATION
// ============================================================================

const DB_NAME = 'cognitive-os';
const DB_VERSION = 1;

let dbInstance: IDBPDatabase<CognitiveOSDB> | null = null;

export async function getDB(): Promise<IDBPDatabase<CognitiveOSDB>> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<CognitiveOSDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Tasks store
      if (!db.objectStoreNames.contains('tasks')) {
        const taskStore = db.createObjectStore('tasks', { keyPath: 'id' });
        taskStore.createIndex('by-status', 'status');
        taskStore.createIndex('by-priority', 'priority');
        taskStore.createIndex('by-project', 'projectId');
        taskStore.createIndex('by-subject', 'subjectId');
        taskStore.createIndex('by-deadline', 'deadline');
        taskStore.createIndex('by-scheduled', 'scheduledStart');
      }

      // Notes store
      if (!db.objectStoreNames.contains('notes')) {
        const noteStore = db.createObjectStore('notes', { keyPath: 'id' });
        noteStore.createIndex('by-folder', 'folderId');
        noteStore.createIndex('by-updated', 'updatedAt');
      }

      // Resources store
      if (!db.objectStoreNames.contains('resources')) {
        const resourceStore = db.createObjectStore('resources', { keyPath: 'id' });
        resourceStore.createIndex('by-type', 'type');
        resourceStore.createIndex('by-folder', 'folderId');
        resourceStore.createIndex('by-subject', 'subjectId');
      }

      // Folders store
      if (!db.objectStoreNames.contains('folders')) {
        const folderStore = db.createObjectStore('folders', { keyPath: 'id' });
        folderStore.createIndex('by-parent', 'parentId');
      }

      // Resource folders store
      if (!db.objectStoreNames.contains('resourceFolders')) {
        const resFolderStore = db.createObjectStore('resourceFolders', { keyPath: 'id' });
        resFolderStore.createIndex('by-parent', 'parentId');
      }

      // Projects store
      if (!db.objectStoreNames.contains('projects')) {
        db.createObjectStore('projects', { keyPath: 'id' });
      }

      // Subjects store
      if (!db.objectStoreNames.contains('subjects')) {
        db.createObjectStore('subjects', { keyPath: 'id' });
      }

      // Tags store
      if (!db.objectStoreNames.contains('tags')) {
        const tagStore = db.createObjectStore('tags', { keyPath: 'id' });
        tagStore.createIndex('by-name', 'name');
      }

      // Modes store
      if (!db.objectStoreNames.contains('modes')) {
        db.createObjectStore('modes', { keyPath: 'id' });
      }

      // Sessions store
      if (!db.objectStoreNames.contains('sessions')) {
        const sessionStore = db.createObjectStore('sessions', { keyPath: 'id' });
        sessionStore.createIndex('by-date', 'startTime');
        sessionStore.createIndex('by-mode', 'modeId');
        sessionStore.createIndex('by-task', 'taskId');
      }

      // Daily metrics store
      if (!db.objectStoreNames.contains('dailyMetrics')) {
        db.createObjectStore('dailyMetrics', { keyPath: 'date' });
      }

      // Achievements store
      if (!db.objectStoreNames.contains('achievements')) {
        const achievementStore = db.createObjectStore('achievements', { keyPath: 'id' });
        achievementStore.createIndex('by-type', 'type');
        achievementStore.createIndex('by-unlocked', 'unlockedAt');
      }
    },
  });

  return dbInstance;
}

// ============================================================================
// GENERIC CRUD OPERATIONS
// ============================================================================

export async function dbGet<T extends keyof CognitiveOSDB>(
  storeName: T,
  id: string
): Promise<CognitiveOSDB[T]['value'] | undefined> {
  const db = await getDB();
  return db.get(storeName as any, id);
}

export async function dbGetAll<T extends keyof CognitiveOSDB>(
  storeName: T
): Promise<CognitiveOSDB[T]['value'][]> {
  const db = await getDB();
  return db.getAll(storeName as any);
}

export async function dbPut<T extends keyof CognitiveOSDB>(
  storeName: T,
  value: CognitiveOSDB[T]['value']
): Promise<string> {
  const db = await getDB();
  return (await db.put(storeName as any, value)) as string;
}

export async function dbDelete<T extends keyof CognitiveOSDB>(
  storeName: T,
  id: string
): Promise<void> {
  const db = await getDB();
  return db.delete(storeName as any, id);
}

export async function dbClear<T extends keyof CognitiveOSDB>(
  storeName: T
): Promise<void> {
  const db = await getDB();
  return db.clear(storeName as any);
}

export async function dbCount<T extends keyof CognitiveOSDB>(
  storeName: T
): Promise<number> {
  const db = await getDB();
  return db.count(storeName as any);
}

// ============================================================================
// INDEX QUERIES
// ============================================================================

export async function dbGetByIndex<T extends keyof CognitiveOSDB>(
  storeName: T,
  indexName: string,
  value: string | null
): Promise<CognitiveOSDB[T]['value'][]> {
  const db = await getDB();
  const tx = db.transaction(storeName as any, 'readonly');
  const store = tx.objectStore(storeName as any) as any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const index = store.index(indexName as any);
  return index.getAll((value ?? undefined) as any);
}

export async function dbGetAllFromIndex<T extends keyof CognitiveOSDB>(
  storeName: T,
  indexName: string,
  range?: IDBKeyRange
): Promise<CognitiveOSDB[T]['value'][]> {
  const db = await getDB();
  const tx = db.transaction(storeName as any, 'readonly');
  const store = tx.objectStore(storeName as any) as any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const index = store.index(indexName as any);
  return index.getAll(range as any);
}

// ============================================================================
// BATCH OPERATIONS
// ============================================================================

export async function dbPutMany<T extends keyof CognitiveOSDB>(
  storeName: T,
  values: CognitiveOSDB[T]['value'][]
): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(storeName as any, 'readwrite');
  const store = tx.objectStore(storeName as any) as any;
  
  for (const value of values) {
    store.put(value);
  }
  
  await tx.done;
}

export async function dbDeleteMany<T extends keyof CognitiveOSDB>(
  storeName: T,
  ids: string[]
): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(storeName as any, 'readwrite');
  const store = tx.objectStore(storeName as any) as any;
  
  for (const id of ids) {
    store.delete(id);
  }
  
  await tx.done;
}

// ============================================================================
// UTILITY
// ============================================================================

export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 11)}`;
}

export function getTimestamp(): string {
  return new Date().toISOString();
}
