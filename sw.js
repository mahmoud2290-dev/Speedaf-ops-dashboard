/* Speedaf Ops Dashboard — service worker (makes the dashboard installable as an app).
   - The page itself (index.html) is always taken fresh from the network first, so every update you upload reaches
     everyone at once; the saved copy is used only when there is no internet.
   - Icons and the manifest are kept in the app.
   - The data (Google Apps Script) and every other site are never touched or saved here. */
const CACHE='speedaf-ops-v2';
const SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./icon-maskable-192.png','./icon-maskable-512.png','./apple-touch-icon.png','./favicon-64.png'];
const STATIC=new Set(SHELL.slice(2).map(p=>new URL(p,self.location).pathname));
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).catch(()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==self.location.origin)return;           // Apps Script, fonts, libraries: not ours
  const isPage=r.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname);
  if(isPage){e.respondWith(fetch(r,{cache:'no-store'}).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put('./index.html',cp))}return res})
    .catch(()=>caches.match('./index.html').then(m=>m||caches.match('./'))));return}
  if(STATIC.has(u.pathname)){e.respondWith(caches.match(r).then(m=>m||fetch(r)));return}
  /* archive.dat, issues.dat and anything else: straight from the network */
});
