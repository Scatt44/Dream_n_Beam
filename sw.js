// Internetas yra -> visada imamos naujausi failai (tobulinimas veikia iškart). Nėra -> naudojama kopija iš telefono.
// Išorinės bibliotekos ir modeliai išsisaugo po pirmo atidarymo.
const C='namas-v2',CORE=["./", "index.html", "css/style.css", "manifest.json", "js/core.js", "js/world.js", "js/house.js", "js/player.js", "js/input.js", "js/build.js", "js/vehicle.js", "js/models.js", "js/environment.js", "js/shadows.js", "js/main.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const same=new URL(r.url).origin===location.origin;
 const net=()=>fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(C).then(x=>x.put(r,c))}return res});
 e.respondWith(same?net().catch(()=>caches.match(r)):caches.match(r).then(h=>h||net()))});
