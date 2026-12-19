const V='det-5d50096340';
const CORE=["README.txt", "css/cairo.ttf", "css/style.css", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "index.html", "js/boot.js", "js/core.js", "js/data.js", "js/drills1.js", "js/drills2.js", "js/drills3.js", "js/mock.js", "js/scenes.js", "js/views1.js", "js/views2.js", "js/vocab.js", "manifest.webmanifest"];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET')return;
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(hit=>hit||fetch(req).then(res=>{
    if(res&&res.status===200){const copy=res.clone();caches.open(V).then(c=>c.put(req,copy)).catch(()=>{});}
    return res;
  }).catch(()=>caches.match('index.html'))));
});
