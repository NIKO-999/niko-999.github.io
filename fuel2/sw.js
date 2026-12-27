/* Fuel opens with no signal, and never runs a version behind.

   NETWORK FIRST, which is Lift's rule for Lift's reason: a document
   served cache first lands every deploy one open late. The network is
   always asked first and the cache only answers when it cannot be
   reached. Same origin and GET only: a stale answer from the food
   database or the worker is a wrong answer, so those are never cached.

   The two lists of foods are the exception: each is asked for by a stamp of
   what is in it, so a kept one is never an old one and is not fetched twice. */
var CACHE = 'fuel2-v4';
var SHELL = ['./', 'index.html', 'manifest.json', 'icon.svg', 'icon-180.png', 'icon-192.png', '../arc/fonts/Inter.woff2'];
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () {}); }));
  }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('fuel2-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (/\/foods-\w+\.txt$/.test(new URL(req.url).pathname)) {
    e.respondWith(caches.open(CACHE).then(function (c) {
      return c.match(req).then(function (hit) {
        return hit || fetch(req).then(function (res) {
          if (res && res.ok && res.type === 'basic') {
            var copy = res.clone(), at = new URL(req.url).pathname;
            c.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return new URL(k.url).pathname === at; }).map(function (k) { return c.delete(k); })); }).then(function () { return c.put(req, copy); }).catch(function () {});
          }
          return res;
        });
      });
    }));
    return;
  }
  var doc = req.mode === 'navigate' || /\/(index\.html)?$/.test(new URL(req.url).pathname);
  e.respondWith((doc ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(req)).then(function (res) {
    if (res && res.ok && res.type === 'basic') {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { return c.put(req, copy); }).catch(function () {});
    }
    return res;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: req.mode === 'navigate' }).then(function (hit) {
      if (hit) return hit;
      if (req.mode === 'navigate') return caches.match('./').then(function (h) { return h || caches.match('index.html'); });
      return Response.error();
    });
  }));
});
