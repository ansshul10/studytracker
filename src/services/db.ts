import { Chapter, DailyLog, SecurityRecord, TimerSession, UserProfile } from '../types';
import { buildSeedChapters } from '../data/syllabusSeed';

const DB_NAME = 'SSCCGL2027_EnterpriseDB';
const DB_VERSION = 1;

let dbPromise: Promise<IDBDatabase> | null = null;

export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('profile')) {
        db.createObjectStore('profile', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('security')) {
        db.createObjectStore('security', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('chapters')) {
        const store = db.createObjectStore('chapters', { keyPath: 'id' });
        store.createIndex('subject', 'subject', { unique: false });
        store.createIndex('orderIndex', 'orderIndex', { unique: false });
      }
      if (!db.objectStoreNames.contains('dailyLogs')) {
        db.createObjectStore('dailyLogs', { keyPath: 'date' });
      }
      if (!db.objectStoreNames.contains('timerSessions')) {
        const store = db.createObjectStore('timerSessions', { keyPath: 'id' });
        store.createIndex('date', 'date', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return dbPromise;
}

function txRequest<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function requestPersistentStorage(): Promise<boolean> {
  if (navigator.storage && navigator.storage.persist) {
    try {
      return await navigator.storage.persist();
    } catch {
      return false;
    }
  }
  return false;
}

export async function getSecurityRecord(): Promise<SecurityRecord | null> {
  const db = await openDB();
  const tx = db.transaction('security', 'readonly');
  const res = await txRequest<SecurityRecord | undefined>(tx.objectStore('security').get('pattern'));
  return res ?? null;
}

export async function saveSecurityRecord(record: SecurityRecord): Promise<void> {
  const db = await openDB();
  const tx = db.transaction('security', 'readwrite');
  await txRequest(tx.objectStore('security').put(record));
}

export async function getProfile(): Promise<UserProfile | null> {
  const db = await openDB();
  const tx = db.transaction('profile', 'readonly');
  const res = await txRequest<UserProfile | undefined>(tx.objectStore('profile').get('primary'));
  return res ?? null;
}

export async function saveProfile(profile: UserProfile): Promise<void> {
  const db = await openDB();
  const tx = db.transaction('profile', 'readwrite');
  await txRequest(tx.objectStore('profile').put(profile));
}

export async function getAllChapters(): Promise<Chapter[]> {
  const db = await openDB();
  const tx = db.transaction('chapters', 'readonly');
  const items = await txRequest<Chapter[]>(tx.objectStore('chapters').getAll());
  return items.sort((a, b) => a.orderIndex - b.orderIndex);
}

export async function seedChaptersIfEmpty(): Promise<Chapter[]> {
  const existing = await getAllChapters();
  if (existing.length > 0) return existing;
  const seed = buildSeedChapters();
  const db = await openDB();
  const tx = db.transaction('chapters', 'readwrite');
  const store = tx.objectStore('chapters');
  for (const ch of seed) {
    store.put(ch);
  }
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  return seed;
}

export async function saveChapter(chapter: Chapter): Promise<void> {
  const db = await openDB();
  const tx = db.transaction('chapters', 'readwrite');
  await txRequest(tx.objectStore('chapters').put(chapter));
}

export async function getAllDailyLogs(): Promise<DailyLog[]> {
  const db = await openDB();
  const tx = db.transaction('dailyLogs', 'readonly');
  const logs = await txRequest<DailyLog[]>(tx.objectStore('dailyLogs').getAll());
  return logs.sort((a, b) => a.date.localeCompare(b.date));
}

export async function getDailyLog(date: string): Promise<DailyLog> {
  const db = await openDB();
  const tx = db.transaction('dailyLogs', 'readonly');
  const found = await txRequest<DailyLog | undefined>(tx.objectStore('dailyLogs').get(date));
  return (
    found ?? {
      date,
      mathsVideos: 0,
      englishVideos: 0,
      gsVideos: 0,
      totalMinutesStudied: 0,
      revisionCompleted: false,
      notes: '',
    }
  );
}

export async function saveDailyLog(log: DailyLog): Promise<void> {
  const db = await openDB();
  const tx = db.transaction('dailyLogs', 'readwrite');
  await txRequest(tx.objectStore('dailyLogs').put(log));
}

export async function getAllTimerSessions(): Promise<TimerSession[]> {
  const db = await openDB();
  const tx = db.transaction('timerSessions', 'readonly');
  return await txRequest<TimerSession[]>(tx.objectStore('timerSessions').getAll());
}

export async function addTimerSession(session: TimerSession): Promise<void> {
  const db = await openDB();
  const tx = db.transaction('timerSessions', 'readwrite');
  await txRequest(tx.objectStore('timerSessions').put(session));
}

export async function restoreFullBackup(data: {
  profile: UserProfile;
  chapters: Chapter[];
  dailyLogs: DailyLog[];
  timerSessions: TimerSession[];
}): Promise<void> {
  const db = await openDB();
  const tx = db.transaction(['profile', 'chapters', 'dailyLogs', 'timerSessions'], 'readwrite');
  tx.objectStore('profile').clear();
  tx.objectStore('chapters').clear();
  tx.objectStore('dailyLogs').clear();
  tx.objectStore('timerSessions').clear();

  tx.objectStore('profile').put(data.profile);
  data.chapters.forEach((c) => tx.objectStore('chapters').put(c));
  data.dailyLogs.forEach((l) => tx.objectStore('dailyLogs').put(l));
  data.timerSessions.forEach((s) => tx.objectStore('timerSessions').put(s));

  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
