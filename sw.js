/* Service worker Alat Promo Aciro
 * Aset statis: cache dulu + segarkan di latar · Navigasi: jaringan dulu, cadangan cache
 * API Google Apps Script & foto Drive TIDAK PERNAH di-cache di sini (data selalu dari server). */
var VERSI = 'apa-v1.0.0';
var ASET = ['./', './index.html', './css/style.css?v=1.0.0', './js/config.js?v=1.0.0', './js/ikon.js?v=1.0.0', './js/inti.js?v=1.0.0', './js/grafik.js?v=1.0.0',
  './js/ekspor.js?v=1.0.0', './js/halaman.js?v=1.0.0', './manifest.json', './img/logo.svg', './img/icon-192.png', './img/icon-512.png', './img/favicon.png', './img/apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(ASET); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) { return Promise.all(keys.filter(function (k) { return k !== VERSI; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (/script\.google(usercontent)?\.com|drive\.google\.com|googleusercontent\.com/.test(url.hostname)) return;   // API & foto: langsung ke jaringan
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (r) { var c = r.clone(); caches.open(VERSI).then(function (x) { x.put('./index.html', c); }); return r; })
      .catch(function () { return caches.match('./index.html'); }));
    return;
  }
  var bolehCache = url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net/.test(url.hostname);
  if (!bolehCache) return;
  e.respondWith(caches.match(req).then(function (hit) {
    var jaringan = fetch(req).then(function (r) { if (r && (r.ok || r.type === 'opaque')) { var c = r.clone(); caches.open(VERSI).then(function (x) { x.put(req, c); }); } return r; }).catch(function () { return hit; });
    return hit || jaringan;
  }));
});
