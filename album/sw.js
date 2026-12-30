const CACHE='songgeun-album-v13';
const SHELL=['./','./index.html','./app.js','./audio.html','./audio.js','./manifest.json','./icon-bird-192.png','./icon-bird-512.png','./dosan-cover.jpg','./dosan-share-wide.jpg','./yean-cover.jpg','./sewol-cover.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('songgeun-album-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(new URL('./',self.location.href).pathname)||e.request.headers.has('range'))return;
 if(!SHELL.some(p=>new URL(p,self.location.href).pathname===u.pathname))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('./index.html'):Response.error()))));
});
