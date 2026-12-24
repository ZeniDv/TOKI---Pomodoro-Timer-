const V='toki-2',F=['./','index.html','app2.js','manifest.json','icon.svg','icon-192.png','icon-512.png'];
self.oninstall=e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)));
self.onactivate=e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V).map(x=>caches.delete(x)))));
self.onfetch=e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
