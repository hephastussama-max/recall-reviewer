/* Offline mode: keeps the latest copy of the reviewer on the device. Online it loads the newest version;
   offline, or after 4 seconds of weak signal, it opens the saved copy. */
const CACHE="recall-reviewer",PAGE="./";
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.add(new Request(PAGE,{cache:"reload"}))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  /* the Book Review & Past Book questions: saved the first time they are opened. The page asks for a new ?v= when they change. */
  if(new URL(e.request.url).pathname.endsWith("/brpb.js")){e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(e.request);if(hit)return hit;
    let r;try{r=await fetch(e.request)}catch(x){return (await c.match(e.request,{ignoreSearch:true}))||Response.error()}
    if(r.ok){const copy=r.clone();e.waitUntil((async()=>{for(const k of await c.keys())if(k.url.includes("/brpb.js"))await c.delete(k);await c.put(e.request,copy)})().catch(()=>{}))}
    return r}));return}
  if(e.request.mode!=="navigate")return;
  const net=fetch(PAGE,{cache:"no-cache"}).then(async r=>{if(!r.ok)throw new Error(r.status);await (await caches.open(CACHE)).put(PAGE,r.clone());return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(caches.open(CACHE).then(c=>c.match(PAGE)).then(saved=>saved?Promise.race([net.catch(()=>saved),new Promise(ok=>setTimeout(()=>ok(saved),4000))]):net));
});
