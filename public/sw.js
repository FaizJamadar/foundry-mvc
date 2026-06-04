const CACHE = 'foundry-v1';
const ASSETS = [
  '/css/style.css',
  '/js/app.js',
  '/js/translations.js',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Cache-first for static assets, network-first for pages
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);

  // Static assets — cache first
  if (ASSETS.includes(url.pathname)) {
    e.respondWith(
      caches.match(e.request).then(cached => cached || fetch(e.request))
    );
    return;
  }

  // Worker session pages — network first, fall back to cache
  if (url.pathname.startsWith('/worker/session/')) {
    e.respondWith(
      fetch(e.request)
        .then(res => {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
          return res;
        })
        .catch(() => caches.match(e.request))
    );
    return;
  }
});

// Background Sync — flush queued stage completions
self.addEventListener('sync', e => {
  if (e.tag === 'sync-stages') {
    e.waitUntil(flushQueue());
  }
});

async function flushQueue() {
  const db = await openIDB();
  const queue = await getAllFromStore(db, 'syncQueue');
  if (!queue.length) return;

  try {
    const res = await fetch('/api/offline-sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completions: queue })
    });
    if (res.ok) {
      const tx = db.transaction('syncQueue', 'readwrite');
      tx.objectStore('syncQueue').clear();
    }
  } catch (_) { /* will retry on next sync */ }
}

function openIDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('foundry-offline', 1);
    req.onupgradeneeded = e => {
      e.target.result.createObjectStore('syncQueue', { autoIncrement: true });
    };
    req.onsuccess = e => resolve(e.target.result);
    req.onerror = e => reject(e.target.error);
  });
}

function getAllFromStore(db, store) {
  return new Promise((resolve, reject) => {
    const req = db.transaction(store).objectStore(store).getAll();
    req.onsuccess = e => resolve(e.target.result);
    req.onerror = e => reject(e.target.error);
  });
}
