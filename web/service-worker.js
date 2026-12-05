'use strict';
const prefix='play80-web:'+self.registration.scope+':';
const name=prefix+'__BUILD__';
self.addEventListener('install',event=>event.waitUntil(caches.open(name).then(cache=>cache.addAll(['./','./manifest.webmanifest','./play80-icon-192.png','./play80-icon-512.png'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(prefix)&&key!==name).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||!url.href.startsWith(self.registration.scope)||request.headers.has('authorization')||url.search)return;
 if(request.mode==='navigate'){
   event.respondWith(fetch(request).then(response=>{if(response.ok)caches.open(name).then(cache=>cache.put('./',response.clone()));return response;}).catch(()=>caches.match('./')));
   return;
 }
 if(!['script','style','image','audio','font'].includes(request.destination))return;
 event.respondWith(caches.open(name).then(async cache=>{
   const hit=await cache.match(request);if(hit)return hit;
   const response=await fetch(request);if(response.ok)cache.put(request,response.clone());return response;
 }));
});
