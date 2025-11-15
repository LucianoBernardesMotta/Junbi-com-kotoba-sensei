import type { Lesson } from './types';

const DB_NAME = 'kotoba-sensei-db';
const DB_VERSION = 1;
const LESSONS_STORE_NAME = 'lessons';

const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => {
      console.error("IndexedDB error:", request.error);
      reject(request.error);
    };
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(LESSONS_STORE_NAME)) {
        db.createObjectStore(LESSONS_STORE_NAME, { keyPath: 'id' });
      }
    };
  });
};


/**
 * Retrieves all user-created lessons from IndexedDB.
 * @returns An array of Lesson objects or an empty array if none are found or an error occurs.
 */
export const getUserLessons = async (): Promise<Lesson[]> => {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(LESSONS_STORE_NAME, 'readonly');
      const store = transaction.objectStore(LESSONS_STORE_NAME);
      const request = store.getAll();
      request.onerror = () => {
        console.error("Failed to get lessons from IndexedDB", request.error);
        reject(request.error);
      };
      request.onsuccess = () => resolve(request.result || []);
    });
  } catch (error) {
     console.error("Failed to open DB for getting lessons", error);
     return [];
  }
};

/**
 * Adds a new user-created lesson to IndexedDB.
 * @param newLesson The new lesson to save.
 */
export const saveUserLesson = async (newLesson: Lesson): Promise<void> => {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(LESSONS_STORE_NAME, 'readwrite');
      const store = transaction.objectStore(LESSONS_STORE_NAME);
      const request = store.put(newLesson);
      request.onerror = () => {
        console.error("Failed to save lesson to IndexedDB", request.error);
        reject(request.error);
      };
      request.onsuccess = () => resolve();
    });
  } catch (error) {
    console.error("Failed to open DB for saving lesson", error);
  }
};

/**
 * Deletes a user-created lesson from IndexedDB by its ID.
 * @param lessonId The ID of the lesson to delete.
 */
export const deleteUserLesson = async (lessonId: string): Promise<void> => {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(LESSONS_STORE_NAME, 'readwrite');
      const store = transaction.objectStore(LESSONS_STORE_NAME);
      const request = store.delete(lessonId);
      request.onerror = () => {
        console.error("Failed to delete lesson from IndexedDB", request.error);
        reject(request.error);
      };
      request.onsuccess = () => resolve();
    });
  } catch (error) {
    console.error("Failed to open DB for deleting lesson", error);
  }
};
