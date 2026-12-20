const CACHE='fahrtenbuch-v1';
const FILES=['./','index.html','manifest.webmanifest','jspdf.umd.min.js','jspdf.plugin.autotable.min.js','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  // Unterordner mit eigener App (z. B. /stundenkonto/) nicht anfassen
  if(new URL(e.request.url).pathname.includes('/stundenkonto/'))return;
  // Seite: erst Netz (für Updates), sonst Cache; Dateien: erst Cache
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put('index.html',c));return r}).catch(()=>caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));
});
