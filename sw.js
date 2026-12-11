const C='preventivi-ieci-2026.12.12.1';
const SHELL=['./','./index.html','./lib-pdf.js','./lib-pdfjs.txt','./lib-pdfjs-worker.txt','./manifest.webmanifest','./world-icon-192.png','./world-icon-512.png','./world-maskable-192.png','./world-maskable-512.png','./world-icon-180.png',
  /* IECI world: le altre app */ './app-2026.12.12.1.js','./dico.html','./dico-guidata.html','./strumenti.html','./c124.html','./gsc60.html','./disegni.html','./logo-ieci-520.webp','./logo-ieci-1200.webp','./favicon-64.png','./lib-three.min.js','./lib-three-orbit.js','./logo3d.js'];
// all'installazione scarica la versione nuova di ogni file, non quella che il browser aveva da parte
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
/* documenti condivisi da altre app (WhatsApp, email, file): li tengo da parte e apro l'assistente */
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='POST'||u.origin!==location.origin||!u.pathname.endsWith('/condividi')) return;
  e.respondWith((async()=>{
    try{
      const fd=await e.request.formData(), c=await caches.open('ieci-condivisi');
      for(const k of await c.keys()) await c.delete(k);
      let i=0; for(const f of fd.getAll('file')){ if(f&&typeof f!=='string') await c.put('./condiviso/'+(i++),new Response(f,{headers:{'content-type':f.type||'application/octet-stream','x-nome':encodeURIComponent(f.name||'documento')}})); }
      const t=['title','text','url'].map(k=>fd.get(k)).filter(x=>typeof x==='string'&&x.trim()).join('\n');
      if(t) await c.put('./condiviso/testo',new Response(t,{headers:{'content-type':'text/plain;charset=utf-8'}}));
    }catch(x){}
    return Response.redirect('./index.html?condiviso=1',303);
  })());
});
/* librerie, programma dell'app, immagini e logo 3D cambiano solo con una versione nuova, che porta con sé una cache nuova:
   si prendono subito dalla copia salvata (niente attesa della rete, niente MB riscaricati a ogni apertura) */
const FISSI=/\/(lib-[^/]+|app-[^/]+\.js|logo3d\.js|[^/]+\.(png|webp|ico))$/;
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  const u=new URL(e.request.url); if(u.origin!==location.origin||!FISSI.test(u.pathname)) return;
  e.respondWith(caches.match(e.request).then(h=>h||fetch(e.request).then(r=>{ if(r&&r.ok){ const cp=r.clone(); caches.open(C).then(c=>c.put(e.request,cp)); } return r; })));
});
/* le pagine: prima la rete (così trovi sempre la versione nuova), se manca internet o è lenta usa la copia salvata.
   «no-cache» chiede al sito se il file è cambiato: se no, risponde «uguale» in pochi byte invece di rimandarlo tutto */
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  const u=new URL(e.request.url); if(u.origin!==location.origin) return; if(u.pathname.endsWith('version.json')) return; if(FISSI.test(u.pathname)) return;
  e.respondWith(new Promise(res=>{
    let done=false; const fallback=()=>caches.match(e.request).then(h=>h||caches.match('./index.html'));
    const t=setTimeout(()=>{ if(!done) fallback().then(h=>{ if(h&&!done){ done=true; res(h); } }); },3500);
    fetch(e.request,{cache:'no-cache'}).then(r=>{
      if(r&&r.ok){ const cp=r.clone(); caches.open(C).then(c=>c.put(e.request,cp)); }
      if(!done){ done=true; clearTimeout(t); res(r); }
    }).catch(()=>{ if(!done){ clearTimeout(t); fallback().then(h=>{ done=true; res(h||Response.error()); }); } });
  }));
});
