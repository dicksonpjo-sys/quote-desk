/* Offline cache for the app shell. Drive API calls are never cached. */
const CACHE = 'quote-desk-v1.12.10';
const SHELL = ['./', 'index.html', 'css/app.css', 'manifest.webmanifest', 'logo.png',
  'js/config.js', 'js/data.js', 'js/sync.js', 'js/pdf.js', 'js/pad.js', 'js/undo.js', 'js/app.js',
  'vendor/pdf-lib.min.js', 'vendor/pdfjs/pdf.min.mjs', 'vendor/pdfjs/pdf.worker.min.mjs',
  'vendor/pdfjs/standard_fonts/LiberationSans-Regular.ttf', 'vendor/pdfjs/standard_fonts/LiberationSans-Bold.ttf',
  'fonts/Manrope-400.woff2', 'fonts/Manrope-500.woff2', 'fonts/Manrope-600.woff2', 'fonts/Manrope-700.woff2', 'fonts/JetBrainsMono-400.woff2', 'fonts/JetBrainsMono-500.woff2',
  'logo_mono.png', 'icons/mark.png', 'icons/favicon.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Network first for the page itself (gets updates), cache first for everything else.
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put('index.html', copy)); return r; }).catch(() => caches.match('index.html')));
    return;
  }
  // Files carry ?v=<version>: an exact match is the current version; a new version is not cached yet,
  // so it comes from the network straight away (v1.7.1). Offline, any cached copy is better than none.
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }))));
});
