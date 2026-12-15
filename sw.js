var CACHE='calis-v11';
var ASSETS=['./','./index.html','./app.css','./app.js','./data-days.js','./data-ladders.js','./data-food.js','./data-prog.js','./data-videos.js','./data-clips.js','./clips/pullup.mp4','./clips/squat.mp4','./clips/handstand.mp4','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png',"./img/ex-bulgarian-split-squat.webp","./img/ex-dead-hang.webp","./img/ex-dips-weighted.webp","./img/ex-dips.webp","./img/ex-front-lever-tuck.webp","./img/ex-hanging-leg-raise.webp","./img/ex-hollow-hold.webp","./img/ex-l-sit.webp","./img/ex-muscle-up.webp","./img/ex-pike-pushup.webp","./img/ex-pullup-weighted.webp","./img/ex-pullup.webp","./img/ex-pushup.webp","./img/ex-side-plank.webp","./img/ex-single-leg-rdl.webp","./img/ex-squat.webp","./img/ex-t-raise.webp","./img/ex-wall-plank.webp","./img/food.webp","./img/hero.webp","./img/p-fl-2.webp","./img/p-fl-3.webp","./img/p-fl-4.webp","./img/p-fl-5.webp","./img/p-fl-6.webp","./img/p-hs-2.webp","./img/p-hs-3.webp","./img/p-hs-4.webp","./img/p-hs-5.webp","./img/p-hs-6.webp","./img/p-mu-1.webp","./img/p-mu-2.webp","./img/p-mu-3.webp","./img/p-mu-4.webp","./img/p-mu-5.webp","./img/p-mu-6.webp"];

self.addEventListener('install', function(e){ self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(function(c){ return Promise.allSettled(ASSETS.map(function(u){ return c.add(u).catch(function(){}); })); })); });

self.addEventListener('activate', function(e){ e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k!==CACHE; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); })); });

// الصور: cache-first (سريع وأوفلاين). HTML/JS/CSS: network-first (أي تحديث يبان فورًا، والكاش احتياطي لو النت وقع).
function isImage(req){
  var p = new URL(req.url).pathname.toLowerCase();
  return /\.(webp|png|jpg|jpeg|gif|svg|ico)$/.test(p);
}
self.addEventListener('fetch', function(e){
  if(e.request.method !== 'GET') return;
  var req = e.request;
  if(isImage(req)){
    e.respondWith(caches.match(req).then(function(hit){
      return hit || fetch(req).then(function(res){
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put(req, copy); });
        return res;
      }).catch(function(){ return hit; });
    }));
    return;
  }
  e.respondWith(fetch(req).then(function(res){
    var copy = res.clone();
    caches.open(CACHE).then(function(c){ c.put(req, copy); });
    return res;
  }).catch(function(){
    return caches.match(req).then(function(hit){ return hit || caches.match('./index.html'); });
  }));
});
