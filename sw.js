// Deixa o app abrir sem internet: tenta a rede primeiro e usa a última cópia se ela falhar.
const C='casamento-1',FIXO=/^https:\/\/(www\.gstatic\.com\/firebasejs|fonts\.(googleapis|gstatic)\.com)\//;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const meu=q.url.startsWith(self.registration.scope),fixo=FIXO.test(q.url);if(!meu&&!fixo)return;
 e.respondWith((async()=>{const c=await caches.open(C),k=meu?q.url.split(/[?#]/)[0]:q.url;if(fixo){const g=await c.match(k);if(g)return g}
  try{const r=await fetch(q);if(r.ok||r.type==='opaque')e.waitUntil(c.put(k,r.clone()));return r}catch(x){const g=await c.match(k);if(g)return g;throw x}})())});
