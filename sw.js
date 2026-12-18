/* Offline mode: keeps the latest copy of the reviewer on the device. Online it loads the newest version;
   offline, or after 4 seconds of weak signal, it opens the saved copy. */
const CACHE="recall-reviewer",PAGE="./";
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.add(new Request(PAGE,{cache:"reload"}))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  if(e.request.mode!=="navigate")return;
  const net=fetch(PAGE,{cache:"no-cache"}).then(async r=>{if(!r.ok)throw new Error(r.status);await (await caches.open(CACHE)).put(PAGE,r.clone());return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(caches.open(CACHE).then(c=>c.match(PAGE)).then(saved=>saved?Promise.race([net.catch(()=>saved),new Promise(ok=>setTimeout(()=>ok(saved),4000))]):net));
});