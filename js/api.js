// API wrapper for online/offline sync
const API = (() => {
  const BASE_URL = 'http://localhost/lirc/api'; // Your XAMPP endpoint

  async function checkOnlineStatus() {
    return navigator.onLine;
  }

  // Sync students with server
  async function syncWithServer() {
    if (!navigator.onLine) {
      console.log('Offline - skipping sync');
      return;
    }

    try {
      const queue = await LocalDB.getSyncQueue();

      if (queue.length === 0) return;

      // Group operations for batch sync
      const operations = queue.map(item => ({
        id: item.id,
        operation: item.operation,
        data: item.data
      }));

      const response = await fetch(`${BASE_URL}/sync.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operations })
      });

      if (response.ok) {
        const result = await response.json();

        // Remove successfully synced items from queue
        for (const syncedId of result.synced) {
          await LocalDB.removeFromSyncQueue(syncedId);

          // Update student sync status
          const syncedItem = queue.find(item => item.id === syncedId);
          if (syncedItem && syncedItem.operation !== 'DELETE_STUDENT') {
            await LocalDB.updateStudent(syncedItem.data.studentId, {
              syncStatus: 'synced'
            });
          }
        }

        // Log failed items for retry
        if (result.failed.length > 0) {
          console.log('Failed to sync:', result.failed);
        }
      }
    } catch (error) {
      console.error('Sync error:', error);
    }
  }

  // Periodic sync (every 30 seconds when online)
  setInterval(() => {
    if (navigator.onLine) {
      syncWithServer();
    }
  }, 30000);

  // Sync when coming online
  window.addEventListener('online', () => {
    console.log('Back online - syncing data...');
    syncWithServer();
  });

  return {
    syncWithServer,
    checkOnlineStatus
  };
})();