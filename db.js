const DATABASE_NAME = 'gymtrack';
const DATABASE_VERSION = 1;
const STORES = ['workouts', 'routines', 'exercises', 'settings', 'profile'];

let databasePromise;

export function openDatabase() {
  if (databasePromise) return databasePromise;

  databasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      STORES.forEach((storeName) => {
        if (!database.objectStoreNames.contains(storeName)) {
          database.createObjectStore(storeName, { keyPath: 'id' });
        }
      });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return databasePromise;
}

async function transaction(storeName, mode = 'readonly') {
  if (!STORES.includes(storeName)) throw new Error(`Almacén no válido: ${storeName}`);
  const database = await openDatabase();
  return database.transaction(storeName, mode).objectStore(storeName);
}

export async function getAll(storeName) {
  const store = await transaction(storeName);
  return new Promise((resolve, reject) => {
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function get(storeName, id) {
  const store = await transaction(storeName);
  return new Promise((resolve, reject) => {
    const request = store.get(id);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function save(storeName, record) {
  const existing = record.id ? await get(storeName, record.id) : null;
  const store = await transaction(storeName, 'readwrite');
  const data = {
    ...existing,
    ...record,
    id: record.id || crypto.randomUUID(),
    createdAt: record.createdAt || existing?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  return new Promise((resolve, reject) => {
    const request = store.put(data);
    request.onsuccess = () => resolve(data);
    request.onerror = () => reject(request.error);
  });
}

export async function remove(storeName, id) {
  const store = await transaction(storeName, 'readwrite');
  return new Promise((resolve, reject) => {
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function clear(storeName) {
  const store = await transaction(storeName, 'readwrite');
  return new Promise((resolve, reject) => {
    const request = store.clear();
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function replaceAll(storeName, records) {
  await clear(storeName);
  await Promise.all(records.map((record) => save(storeName, record)));
}

// Importa una única vez los datos de la versión anterior basada en localStorage.
export async function migrateLegacyData() {
  if (localStorage.getItem('gymtrack_indexeddb_migrated')) return;
  const mappings = [
    ['gymtrack_workouts', 'workouts'],
    ['gymtrack_routines', 'routines'],
    ['gymtrack_exercises_push', 'exercises'],
  ];
  for (const [legacyKey, storeName] of mappings) {
    try {
      const records = JSON.parse(localStorage.getItem(legacyKey) || '[]');
      if (Array.isArray(records)) {
        for (const record of records) await save(storeName, { ...record, id: String(record.id || crypto.randomUUID()) });
      }
    } catch (error) {
      console.warn(`No se pudieron migrar los datos de ${legacyKey}.`, error);
    }
  }
  for (const [legacyKey, storeName] of [['gymtrack_settings', 'settings'], ['gymtrack_profile', 'profile']]) {
    try {
      const record = JSON.parse(localStorage.getItem(legacyKey) || 'null');
      if (record) await save(storeName, { ...record, id: 'current' });
    } catch (error) {
      console.warn(`No se pudieron migrar los datos de ${legacyKey}.`, error);
    }
  }
  localStorage.setItem('gymtrack_indexeddb_migrated', 'true');
}

// Compatibilidad con la API de entrenamientos que se había comenzado a usar.
export const addEntrenamiento = (entrenamiento) => save('workouts', entrenamiento);
export const getAllEntrenamientos = () => getAll('workouts');
export const deleteEntrenamiento = (id) => remove('workouts', id);
