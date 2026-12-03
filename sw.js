// Keeps the app screen on the phone so it opens fast. Reports always come live from the Google Sheet.
// Also receives phone pop-up notifications (OneSignal) – it shares this one service worker.
try { importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js'); } catch (e) {}
const CACHE = 'dsr-202612031428';   // build.ps1 changes this on every build, so each new version replaces the old copy cleanly
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Same-site files: try the network first (so updates arrive), but never wait more than 4 seconds –
// on a weak site signal the saved copy opens at once and the fresh copy is saved in the background.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const net = fetch(e.request).then(res => { if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res; });
  const saved = () => caches.match(e.request).then(r => r || caches.match('./'));
  e.respondWith(new Promise(resolve => {
    let done = false;
    const finish = r => { if (!done && r) { done = true; resolve(r); } };
    const t = setTimeout(() => saved().then(finish), 4000);
    net.then(r => { clearTimeout(t); finish(r); })
       .catch(() => { clearTimeout(t); saved().then(r => finish(r || Response.error())); });
  }));
  e.waitUntil(net.catch(() => {}));
});
