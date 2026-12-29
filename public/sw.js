const CACHE_NAME = "obatcatat-shell-v1";
const APP_SHELL = ["/dashboard", "/obat", "/laporan", "/manifest.webmanifest"];
const SYNC_TAG = "sync-transaksi";
const DB_NAME = "obatcatat-offline";
const STORE_NAME = "transaksi-queue";
const TRANSAKSI_PATH = /^\/api\/obat\/\d+\/transaksi$/;

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  if (event.request.method === "POST" && TRANSAKSI_PATH.test(url.pathname)) {
    event.respondWith(handleTransaksiPost(event.request));
    return;
  }

  if (event.request.method === "GET" && url.origin === self.location.origin) {
    event.respondWith(handleGet(event.request));
  }
});

self.addEventListener("sync", (event) => {
  if (event.tag === SYNC_TAG) {
    event.waitUntil(replayQueuedTransaksi());
  }
});

async function handleGet(request) {
  try {
    const response = await fetch(request);
    if (response && response.status === 200) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await caches.match(request);
    if (cached) return cached;
    throw error;
  }
}

async function handleTransaksiPost(request) {
  const url = request.url;
  // The body stream can only be read once, so clone before it is consumed by fetch.
  const requestForQueue = request.clone();
  try {
    return await fetch(request);
  } catch (error) {
    const body = await requestForQueue.json();
    await queueTransaksi(url, body);
    if ("sync" in self.registration) {
      try {
        await self.registration.sync.register(SYNC_TAG);
      } catch (syncError) {
        // Background Sync unsupported (e.g. iOS Safari); entry stays queued for next online fetch attempt.
      }
    }
    return new Response(JSON.stringify({ queued: true, data: body }), {
      status: 202,
      headers: { "Content-Type": "application/json" },
    });
  }
}

async function replayQueuedTransaksi() {
  const queued = await getQueuedTransaksi();
  for (const item of queued) {
    try {
      const response = await fetch(item.url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item.body),
      });
      if (response.ok) {
        await removeQueuedTransaksi(item.id);
      }
    } catch (error) {
      // Still offline; leave queued for the next sync event.
    }
  }
}

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id", autoIncrement: true });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function queueTransaksi(url, body) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).add({ url, body });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getQueuedTransaksi() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const request = tx.objectStore(STORE_NAME).getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function removeQueuedTransaksi(id) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
