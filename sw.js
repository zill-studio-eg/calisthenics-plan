/* AB Thenics service worker — offline shell, no network data, no analytics */
var CACHE = 'abthenics-v1';
var FILES = ['./', './index.html', './app.css', './app.js', './plan.js', './data-exercises.js', './data-food.js',
  './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
  './clips/pullup.mp4', './clips/pushup.mp4', './clips/squat.mp4', './clips/handstand.mp4'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(FILES).catch(function(){}); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k!==CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var u = new URL(e.request.url);
  if (u.origin !== location.origin) return;            // never touch YouTube or anything external
  e.respondWith(caches.match(e.request).then(function(r){
    return r || fetch(e.request).then(function(res){
      var copy = res.clone();
      caches.open(CACHE).then(function(c){ c.put(e.request, copy); }).catch(function(){});
      return res;
    }).catch(function(){ return caches.match('./index.html'); });
  }));
});
