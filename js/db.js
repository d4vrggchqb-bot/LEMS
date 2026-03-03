// Simple IndexedDB wrapper for offline storage
const LocalDB = (() => {
  let dbInstance = null;

  function open() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('LIRCScanDB', 2); // Increment version number

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // Create scans store if it doesn't exist
        if (!db.objectStoreNames.contains('scans')) {
          db.createObjectStore('scans', { keyPath: 'id', autoIncrement: true });
        }

        // Create students store for registrations
        if (!db.objectStoreNames.contains('students')) {
          const studentStore = db.createObjectStore('students', { keyPath: 'studentId' });
          studentStore.createIndex('lastName', 'lastName', { unique: false });
          studentStore.createIndex('college', 'college', { unique: false });
          studentStore.createIndex('syncStatus', 'syncStatus', { unique: false });
        }

        // Create sync queue for offline operations
        if (!db.objectStoreNames.contains('syncQueue')) {
          db.createObjectStore('syncQueue', { keyPath: 'id', autoIncrement: true });
        }
      };

      request.onsuccess = (event) => {
        dbInstance = event.target.result;
        resolve(dbInstance);
      };

      request.onerror = (event) => {
        reject(event.target.error);
      };
    });
  }

  // Student CRUD operations
  async function saveStudent(studentData) {
    if (!dbInstance) await open();
    return new Promise((resolve, reject) => {
      const tx = dbInstance.transaction('students', 'readwrite');
      const store = tx.objectStore('students');

      // Add sync status and timestamps
      const studentToSave = {
        ...studentData,
        syncStatus: 'pending', // pending, synced, failed
        lastModified: new Date().toISOString(),
        createdAt: studentData.createdAt || new Date().toISOString()
      };

      const request = store.put(studentToSave); // put will overwrite if exists

      request.onsuccess = () => {
        // Queue for sync if online
        queueForSync('SAVE_STUDENT', studentToSave);
        resolve(request.result);
      };

      request.onerror = () => reject(request.error);
    });
  }

  async function getStudent(studentId) {
    if (!dbInstance) await open();
    return new Promise((resolve, reject) => {
      const tx = dbInstance.transaction('students', 'readonly');
      const store = tx.objectStore('students');
      const request = store.get(studentId);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function getAllStudents() {
    if (!dbInstance) await open();
    return new Promise((resolve, reject) => {
      const tx = dbInstance.transaction('students', 'readonly');
      const store = tx.objectStore('students');
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function updateStudent(studentId, updates) {
    if (!dbInstance) await open();
    return new Promise((resolve, reject) => {
      const tx = dbInstance.transaction('students', 'readwrite');
      const store = tx.objectStore('students');

      // First get the existing student
      const getRequest = store.get(studentId);

      getRequest.onsuccess = () => {
        const existingStudent = getRequest.result;
        if (!existingStudent) {
          reject(new Error('Student not found'));
          return;
        }

        const updatedStudent = {
          ...existingStudent,
          ...updates,
          lastModified: new Date().toISOString(),
          syncStatus: 'pending'
        };

        const putRequest = store.put(updatedStudent);
        putRequest.onsuccess = () => {
          queueForSync('UPDATE_STUDENT', updatedStudent);
          resolve(updatedStudent);
        };
        putRequest.onerror = () => reject(putRequest.error);
      };

      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  async function deleteStudent(studentId) {
    if (!dbInstance) await open();
    return new Promise((resolve, reject) => {
      const tx = dbInstance.transaction('students', 'readwrite');
      const store = tx.objectStore('students');
      const request = store.delete(studentId);

      request.onsuccess = () => {
        queueForSync('DELETE_STUDENT', { studentId });
        resolve(true);
      };
      request.onerror = () => reject(request.error);
    });
  }

  // Sync queue functions
  async function queueForSync(operation, data) {
    if (!dbInstance) await open();
    return new Promise((resolve, reject) => {
      const tx = dbInstance.transaction('syncQueue', 'readwrite');
      const store = tx.objectStore('syncQueue');
      const request = store.add({
        operation,
        data,
        timestamp: new Date().toISOString(),
        attempts: 0
      });

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function getSyncQueue() {
    if (!dbInstance) await open();
    return new Promise((resolve, reject) => {
      const tx = dbInstance.transaction('syncQueue', 'readonly');
      const store = tx.objectStore('syncQueue');
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function removeFromSyncQueue(id) {
    if (!dbInstance) await open();
    return new Promise((resolve, reject) => {
      const tx = dbInstance.transaction('syncQueue', 'readwrite');
      const store = tx.objectStore('syncQueue');
      const request = store.delete(id);

      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  }

  async function saveScan(scanData) {
    if (!dbInstance) await open();
    return new Promise((resolve, reject) => {
      const tx = dbInstance.transaction('scans', 'readwrite');
      const store = tx.objectStore('scans');
      const request = store.add({
        ...scanData,
        timestamp: scanData.timestamp || new Date().toISOString()
      });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  return {
    open,
    saveScan,
    saveStudent,
    getStudent,
    getAllStudents,
    updateStudent,
    deleteStudent,
    getSyncQueue,
    removeFromSyncQueue
  };
})();