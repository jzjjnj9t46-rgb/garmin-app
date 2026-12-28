// Hülle der App im Gerätespeicher: sofort da, auch ohne Netz. Neue Fassungen lädt sie im Hintergrund und nutzt sie beim nächsten Öffnen.
// Die Daten (daten.enc) laufen bewusst nicht hierüber, die regelt die Startseite selbst.
const NAME="gm-huelle-2";
const HUELLE=["./","index.html","shim.js","d3.min.js","manifest.webmanifest","icon-180.png","schrift-latin.woff2","schrift-latin-ext.woff2"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(NAME).then(c=>c.addAll(HUELLE.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("gm-huelle-")&&n!==NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin||u.pathname.endsWith("daten.enc"))return;
  // Gespeichert und gesucht wird immer ohne ?… dahinter, sonst bleibt unter anderer Adresse eine alte Fassung liegen
  const adr=u.origin+u.pathname;let fertig;
  const netz=fetch(e.request,{cache:"no-cache"});
  e.waitUntil(netz.then(r=>{if(!r.ok)return;const kopie=r.clone();return caches.open(NAME).then(c=>c.put(adr,kopie))}).catch(()=>{}));
  e.respondWith(caches.match(adr,{cacheName:NAME}).then(alt=>alt||netz.then(r=>r.clone())))});
