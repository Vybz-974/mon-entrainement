const CACHE='musculation-multimode-20261128-1';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 // Only obsolete V3.2 code/image caches belonging to this exact scope.
 // V3.0 caches and localStorage backups are never removed.
 const scope=new URL('./',self.location.href).href;
 for(const name of await caches.keys())if(name!==CACHE&&name.startsWith('musculation-v32-')){
  const old=await caches.open(name),keys=await old.keys();
  if(keys.some(request=>request.url===new URL('./index.html',scope).href)&&keys.every(request=>request.url.startsWith(scope)))await caches.delete(name);
 }
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
 const scope=new URL('./',self.location.href),url=new URL(event.request.url);
 if(!url.href.startsWith(scope.href))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE),asset=ASSETS.find(p=>new URL(p,scope).pathname===url.pathname);
  // Cache-first keeps the approved shell and its artwork together and avoids
  // waiting for an unreliable mobile connection. A new worker installs updates.
  if(asset){const hit=await cache.match(new URL(asset,scope).href);if(hit)return hit;}
  try{return await fetch(event.request);}catch{
   return await cache.match(event.request)||(event.request.mode==='navigate'?await cache.match(new URL('./index.html',scope).href):Response.error());
  }
 })());
});
