const CACHE='stundenkonto-v5';
const FILES=['./','index.html','chef.html','style.css','config.js','sync.js','neu.js','seiten.css','manifest.webmanifest','chef.webmanifest','chef-192.png','chef-512.png','chef-maskable-512.png','jspdf.umd.min.js','jspdf.plugin.autotable.min.js','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('stundenkonto-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  // Seiten: erst Netz (für Updates), sonst Cache; Dateien: erst Cache
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
    return;
  }
  // Dateien: sofort aus dem Cache, im Hintergrund aktualisieren (neue Version beim nächsten Start)
  e.respondWith(caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:true}).then(hit=>{
    const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net;
  })));
});

// Nachrichten aufs Handy
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}
  e.waitUntil(self.registration.showNotification(d.titel||'Stundenkonto',{body:d.text||'Bitte die App öffnen.',icon:'icon-192.png',tag:d.tag||'stunden'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window'}).then(l=>{const c=l.find(x=>x.url.startsWith(self.registration.scope)&&!/chef\.html/.test(x.url));return c?c.focus():self.clients.openWindow('./')}))});
