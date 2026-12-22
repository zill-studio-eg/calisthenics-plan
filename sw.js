/* AB Thenics service worker — offline shell. No analytics, no external requests handled here. */
var CACHE = 'abthenics-v4';
var SHELL = ['./', './index.html', './app.css', './app.js', './plan.js', './data-exercises.js',
  './data-home.js', './data-form.js', './data-form-levels.js', './data-food.js', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
  './clips/pullup.mp4', './clips/pushup.mp4', './clips/squat.mp4', './clips/handstand.mp4'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(SHELL).catch(function(){}); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k!==CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var req = e.request, u = new URL(req.url);
  if (u.origin !== location.origin) return;                    // never touch YouTube or anything external
  var isCode = /\.(js|css|webmanifest)$/.test(u.pathname) || req.mode === 'navigate' || u.pathname === '/';
  if (isCode){
    // network first so an update is picked up on the next open, cache as the offline fallback
    e.respondWith(fetch(req).then(function(res){
      var copy = res.clone();
      caches.open(CACHE).then(function(c){ c.put(req, copy); }).catch(function(){});
      return res;
    }).catch(function(){
      return caches.match(req).then(function(r){ return r || caches.match('./index.html'); });
    }));
    return;
  }
  e.respondWith(caches.match(req).then(function(r){
    return r || fetch(req).then(function(res){
      var copy = res.clone();
      caches.open(CACHE).then(function(c){ c.put(req, copy); }).catch(function(){});
      return res;
    });
  }));
});
