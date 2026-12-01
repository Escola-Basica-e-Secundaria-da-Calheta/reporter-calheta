/* Repórter da Calheta · Participa 2.0 — service worker (rede primeiro; sem rede, usa a cópia guardada) */
const CACHE='participa2-v2122';
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','./index.html','./index.html'])).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>(k.startsWith('participa2-')||k==='participa-v165')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 const meu=u.origin===location.origin&&!u.pathname.includes('/v1/'),letra=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(!meu&&!letra)return;
 e.respondWith(fetch(meu?new Request(r,{cache:'no-cache'}):r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('./index.html'):Response.error()))))});
