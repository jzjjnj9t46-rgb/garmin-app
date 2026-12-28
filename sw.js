// Hülle der App im Gerätespeicher: sofort da, auch ohne Netz. Neue Fassungen lädt sie im Hintergrund und nutzt sie beim nächsten Öffnen.
// Die Daten (daten.enc) laufen bewusst nicht hierüber, die regelt die Startseite selbst.
const NAME="gm-huelle-1";
const HUELLE=["./","index.html","shim.js","d3.min.js","manifest.webmanifest","icon-180.png","schrift-latin.woff2","schrift-latin-ext.woff2"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(NAME).then(c=>c.addAll(HUELLE.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("gm-huelle-")&&n!==NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin||u.pathname.endsWith("daten.enc"))return;
  e.respondWith(caches.open(NAME).then(async c=>{const alt=await c.match(e.request,{ignoreSearch:true});
    const neu=fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    if(alt){e.waitUntil(neu.catch(()=>{}));return alt}
    return neu}))});
