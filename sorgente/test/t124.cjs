// Immagine del tipo di impianto con gli stessi strumenti di foto prodotto e loghi: «Trova sul web» (stessa finestra,
// con «Già tuoi» e dal dispositivo), trascina/tocca per caricare, sfondo tolto o originale (l'originale resta da parte),
// bordi vuoti tagliati, «Togli» con Annulla, e tutto resta riaprendo un preventivo.
const A=require('./_amb.cjs');
let fail=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fail++;};
(async()=>{const b=await A.chromium.launch();
const p=await (await b.newContext({viewport:{width:1200,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept().catch(()=>{}));
await p.goto(A.SA);await p.waitForFunction(()=>window.IECI_T&&window.IECI_T.imp,null,{timeout:30000});await p.waitForTimeout(700);
const E=(f,a)=>p.evaluate(f,a), W=t=>p.waitForTimeout(t||200);
await E(()=>document.querySelector('[data-m="sic"]').click()); await W(400);
await E(()=>{ const T=window.IECI_T; T.showPanel('prev'); const s=T.S(); s.curRoom=s.rooms.find(r=>r.kind==='vid').id; T.renderAll(); }); await W(300);
let box=await E(()=>{ const f=document.querySelector('#rooms .rimgf'); return {web:!!f.querySelector('[data-rmact="imgweb"]'),drop:!!f.querySelector('.rimg-drop input#rm-img'),cut:f.querySelector('[data-rmact="bgcut"]').getAttribute('aria-pressed'),keep:!!f.querySelector('[data-rmact="bgkeep"]')}; });
ok(box.web&&box.drop&&box.keep,'il riquadro ha «Trova sul web», trascina/tocca per caricare e la scelta dello sfondo');
ok(box.cut==='true','di base: senza sfondo, come le foto prodotto');
// immagine di prova: quadrato rosso al centro su fondo bianco, 300x200, JPEG
const b64=await E(()=>{ const c=document.createElement('canvas'); c.width=300; c.height=200; const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,300,200); x.fillStyle='#c00'; x.fillRect(110,60,80,80); return c.toDataURL('image/jpeg',.95).split(',')[1]; });
await p.setInputFiles('#rm-img',{name:'prova.jpg',mimeType:'image/jpeg',buffer:Buffer.from(b64,'base64')}); await W(1500);
const info=()=>E(()=>new Promise(res=>{ const s=window.IECI_T.S().style, u=(s.impImg||{}).vid||''; if(!u) return res({u:''}); const im=new Image(); im.onload=()=>{ const c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight; const x=c.getContext('2d'); x.drawImage(im,0,0); const a=x.getImageData(0,0,1,1).data[3], m=x.getImageData(c.width>>1,c.height>>1,1,1).data; res({u:u.slice(0,15),w:c.width,h:c.height,angolo:a,centro:[m[0],m[1],m[2],m[3]],o:((s.impImgO||{}).vid||'').slice(0,15),bg:(s.impBg||{}).vid}); }; im.src=u; }));
let r=await info();
ok(r.u==='data:image/png;'&&r.angolo<30,'caricata dal dispositivo: sfondo tolto (angolo trasparente: '+r.angolo+')');
ok(r.w<200&&r.h<200&&r.centro[0]>150&&r.centro[3]>200,'bordi vuoti tagliati, il soggetto resta ('+r.w+'×'+r.h+')');
ok(r.o==='data:image/jpeg','l\'originale resta da parte');
await E(()=>document.querySelector('#rooms [data-rmact="bgkeep"]').click()); await W(900);
r=await info(); ok(r.angolo>200&&r.bg==='keep','«Con sfondo originale»: torna lo sfondo (angolo '+r.angolo+')');
ok(await E(()=>document.querySelector('#rooms [data-rmact="bgkeep"]').getAttribute('aria-pressed')==='true'),'il pulsante scelto resta acceso');
await E(()=>document.querySelector('#rooms [data-rmact="bgcut"]').click()); await W(1200);
r=await info(); ok(r.angolo<30&&r.bg==='cut','«Senza sfondo»: di nuovo trasparente, dall\'originale');
// nel preventivo
await E(()=>{ const T=window.IECI_T,s=T.S(); s.lines=[{d:'Telecamera',u:'cad',q:2,p:100,s:0,r:s.rooms.find(x=>x.kind==='vid').id}]; T.touch(); T.renderAll(); T.renderDoc(); }); await W(700);
ok(await E(()=>document.querySelectorAll('#doc img.imgi').length>0),'l\'immagine compare nel preventivo');
// Trova sul web: la stessa finestra di foto e loghi
await E(()=>document.querySelector('#rooms [data-rmact="imgweb"]').click()); await W(500);
r=await E(()=>({vis:!document.getElementById('iw-bg').hidden,h:document.getElementById('iw-h').textContent,q:document.getElementById('iw-q').value,secs:[...document.querySelectorAll('#iw-res .iw-st')].map(x=>x.textContent),mine:document.querySelectorAll('#iw-res [data-iwc^="0:"]').length}));
ok(r.vis&&r.h==='Trova l\'immagine'&&r.q==='cctv camera','«Trova sul web» apre la finestra delle immagini, già con la ricerca giusta ('+r.q+')');
ok(r.secs[0]==='Già tuoi'&&r.mine>=1,'tra «Già tuoi» c\'è l\'immagine già messa ('+r.secs.join(' | ')+')');
ok(r.secs.some(s=>/Commons/.test(s))&&r.secs.some(s=>/Openverse/.test(s))&&r.secs.some(s=>/Loghi di aziende/.test(s)),'cerca immagini libere e loghi delle aziende');
// dal dispositivo, dentro la finestra: un PNG trasparente va al Controllo accessi
await E(()=>{ document.getElementById('iw-x').click(); const T=window.IECI_T,s=T.S(); s.curRoom=s.rooms.find(r=>r.kind==='acc').id; T.renderAll(); }); await W(300);
await E(()=>document.querySelector('#rooms [data-rmact="bgkeep"]').click()); await W(300);
await E(()=>document.querySelector('#rooms [data-rmact="imgweb"]').click()); await W(300);
ok(await E(()=>document.getElementById('iw-q').value==='access control'),'per Controllo accessi la ricerca proposta cambia');
const png=await E(()=>{ const c=document.createElement('canvas'); c.width=200; c.height=200; const x=c.getContext('2d'); x.fillStyle='#06c'; x.beginPath(); x.arc(100,100,50,0,7); x.fill(); return c.toDataURL('image/png').split(',')[1]; });
await p.setInputFiles('#iw-file',{name:'logo.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')}); await W(1200);
r=await E(()=>{ const s=window.IECI_T.S().style; return {acc:(s.impImg.acc||'').slice(0,15),chiusa:document.getElementById('iw-bg').hidden,vid:!!s.impImg.vid}; });
ok(r.acc==='data:image/png;'&&r.chiusa,'scelta dalla finestra: messa per Controllo accessi e la finestra si chiude');
ok(r.vid,'l\'immagine di Videosorveglianza resta la sua');
// Togli + Annulla
await E(()=>document.querySelector('#rooms [data-rmact="imgx"]').click()); await W(300);
ok(await E(()=>!window.IECI_T.S().style.impImg.acc&&!window.IECI_T.S().style.impImgO.acc&&!!document.querySelector('#rooms .rimg-0')),'«Togli»: torna il disegno');
await E(()=>{ const b=[...document.querySelectorAll('button')].filter(x=>x.textContent.trim()==='Annulla'&&x.offsetParent).pop(); b.click(); }); await W(400);
ok(await E(()=>/^data:image\/png/.test(window.IECI_T.S().style.impImg.acc||'')),'Annulla la rimette');
// riaprendo un preventivo salvato senza immagini restano immagine, originale e scelta dello sfondo
const qid=await E(()=>{ const T=window.IECI_T,s=T.S(); const keep=JSON.stringify([s.style.impImg,s.style.impImgO,s.style.impBg]); delete s.style.impImg; delete s.style.impImgO; delete s.style.impBg; T.touch(); T.saveQuote(true); const id=s.qid; const k=JSON.parse(keep); s.style.impImg=k[0]; s.style.impImgO=k[1]; s.style.impBg=k[2]; T.touch(); return id; });
await E(id=>{ document.getElementById('qb-new').click(); window.IECI_T.openQuote(id); },qid); await W(400);
r=await E(()=>{ const s=window.IECI_T.S().style; return [!!(s.impImg||{}).vid,!!(s.impImgO||{}).vid,(s.impBg||{}).vid,(s.impBg||{}).acc]; });
ok(r[0]&&r[1]&&r[2]==='cut'&&r[3]==='keep','riaprendo un preventivo: immagini, originali e scelte dello sfondo restano ('+r.join(',')+')');
console.log(fail?'FAIL '+fail:'FAIL 0','ERR',JSON.stringify(errs));await b.close()})();
