// «Dove va?»: riga libera e prodotto nuovo vanno SOLO nell'impianto / proposta / livello scelto al momento della creazione
// (Sicurezza, «Più impianti», videocitofono con impianti A-B-C, offerta a livelli); Esc annulla; senza scelte non chiede.
// Loghi: le marche ricordate arrivate dopo il disegno compaiono da sole; le immagini dei tipi di impianto restano riaprendo.
const A=require('./_amb.cjs');
let fail=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fail++;};
(async()=>{const b=await A.chromium.launch();
const p=await (await b.newContext({viewport:{width:1200,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept().catch(()=>{}));
await p.goto(A.SA);await p.waitForFunction(()=>window.IECI_T&&window.IECI_T.dove,null,{timeout:30000});await p.waitForTimeout(700);
const E=(f,a)=>p.evaluate(f,a), W=t=>p.waitForTimeout(t||200);
const tipo=async m=>{ await E(()=>document.getElementById('qb-new').click()); await W(250); await E(m=>document.querySelector('[data-m="'+m+'"]').click(),m); await W(300); await E(()=>{ const T=window.IECI_T,s=T.S(); s.lines=[]; s.products=[]; T.touch(); T.renderAll(); T.showPanel('prev'); }); await W(250); };
const scegli=async testo=>E(t=>{ const b=[...document.querySelectorAll('#dv .dv-o')].find(x=>x.querySelector('b').textContent===t); if(!b) return false; b.click(); return true; },testo);
const opz=()=>E(()=>[...document.querySelectorAll('#dv .dv-o b')].map(x=>x.textContent));
const scrivi=async nome=>{ await E(n=>{ const t=document.activeElement; if(!t||t.getAttribute('data-f')!=='d') throw new Error('cursore non nella descrizione'); t.value=n; t.dispatchEvent(new Event('input',{bubbles:true})); t.dispatchEvent(new Event('change',{bubbles:true})); t.blur(); },nome); await W(250); };

// 1) Sicurezza: riga libera
await tipo('sic');
await E(()=>{ const b=[...document.querySelectorAll('#rooms [data-room]')].find(x=>x.getAttribute('data-room')===''); b&&b.click(); }); await W(200);
await E(()=>document.getElementById('add-free').click()); await W(200);
ok(await E(()=>window.IECI_T.dove.aperta()),'Sicurezza: «+ Riga libera» chiede dove va');
const o1=await opz(); ok(o1.length===4&&o1[3]==='Voci comuni','scelte: i 3 impianti + Voci comuni ('+o1.join(', ')+')');
ok(await E(()=>document.activeElement&&document.activeElement.classList.contains('dv-o')),'il cursore è sulla finestrella (tastiera)');
ok(await scegli('Allarme antintrusione'),'scelgo Allarme');
await W(150); await scrivi('Telecomando');
let r=await E(()=>{ const T=window.IECI_T,s=T.S(), l=s.lines[s.lines.length-1], rm=s.rooms.find(x=>x.id===l.r); const pr=s.products.find(x=>x.name==='Telecomando'); return {room:rm&&rm.name, n:s.lines.length, prod:!!pr, cur:(s.rooms.find(x=>x.id===s.curRoom)||{}).name}; });
ok(r.n===1&&r.room==='Allarme antintrusione','la riga sta solo in Allarme ('+r.room+')');
ok(r.prod,'la scheda «Telecomando» è nata in Prodotti');
ok(r.cur==='Allarme antintrusione','in alto ora è selezionato Allarme');
await E(()=>window.IECI_T.showPanel('prodotti')); await W(300);
let ck=await E(()=>{ const d=[...document.querySelectorAll('#plist .pe')].find(x=>x.querySelector('.pn').textContent==='Telecomando'); return [...d.querySelectorAll('[data-pimp]')].filter(c=>c.checked).map(c=>c.parentElement.textContent.trim()); });
ok(ck.length===1&&ck[0]==='Allarme antintrusione','nella scheda è spuntato solo Allarme ('+ck.join(', ')+')');
// 2) Sicurezza: prodotto nuovo
await E(()=>document.getElementById('p-add').click()); await W(200);
ok(await E(()=>window.IECI_T.dove.aperta()),'Sicurezza: «+ Nuovo prodotto» chiede dove va');
ok(await scegli('Controllo accessi'),'scelgo Controllo accessi'); await W(250);
ck=await E(()=>{ const s=window.IECI_T.S(), np=s.products[s.products.length-1]; const d=document.querySelector('#plist [data-pid="'+np.id+'"]'); return {imp:(s.rooms.find(x=>x.id===np.imp)||{}).name, open:d&&d.open, chk:[...d.querySelectorAll('[data-pimp]')].filter(c=>c.checked).map(c=>c.parentElement.textContent.trim()), foc:document.activeElement&&document.activeElement.getAttribute('data-pf')}; });
ok(ck.imp==='Controllo accessi'&&ck.chk.length===1&&ck.chk[0]==='Controllo accessi','il prodotto nuovo è solo in Controllo accessi ('+ck.chk.join(', ')+')');
ok(ck.open&&ck.foc==='name','la scheda è aperta col cursore sul nome');
await E(()=>window.IECI_T.renderDoc()); await W(500);
const grp=await E(()=>{ const s=window.IECI_T.S(), np=s.products[s.products.length-1]; return [...document.querySelectorAll('#doc .pgrp')].map(g=>g.querySelector('.pgrp-t').textContent+':'+g.querySelector('.pgrp-s').textContent); });
ok(grp.some(x=>/^Controllo accessi:1 prodotto/.test(x))&&grp.some(x=>/^Allarme antintrusione:1 prodotto/.test(x))&&!grp.some(x=>/^Voci comuni/.test(x)),'nel fascicolo ognuno sta sotto il suo impianto, niente «in comune» ('+grp.join(' | ')+')');
// 3) Esc annulla: niente righe in più
await E(()=>window.IECI_T.showPanel('prev')); await W(200);
const n0=await E(()=>window.IECI_T.S().lines.length);
await E(()=>document.getElementById('add-free').click()); await W(150);
await p.keyboard.press('Escape'); await W(150);
ok(!(await E(()=>window.IECI_T.dove.aperta()))&&(await E(()=>window.IECI_T.S().lines.length))===n0,'Esc chiude senza creare nulla');
await E(()=>document.getElementById('add-free').click()); await W(150);
await E(()=>document.getElementById('dv').click()); await W(150);
ok((await E(()=>window.IECI_T.S().lines.length))===n0,'un tocco fuori chiude senza creare nulla');
// 4) Videocitofono: impianti A, B, C a confronto
await tipo('vcit');
await E(()=>{ const T=window.IECI_T,s=T.S(); s.cond.kind='brands'; T.touch(); T.renderAll(); }); await W(300);
await E(()=>{ const b=document.querySelector('[data-sy="add:0"]'); b&&b.click(); }); await W(300);
await E(()=>{ const T=window.IECI_T,s=T.S(); s.lines=[]; s.products=[]; s.cond.cur=0; T.touch(); T.renderAll(); }); await W(250);
await E(()=>document.getElementById('add-free').click()); await W(200);
const o4=await opz(); ok(o4.length===4&&o4[1]==='Impianto B'&&o4[3]==='In tutti gli impianti','videocitofono: scelte A, B, C + tutti ('+o4.join(', ')+')');
await scegli('Impianto B'); await W(150); await scrivi('Telecomando');
r=await E(()=>{ const s=window.IECI_T.S(), l=s.lines[s.lines.length-1], B=s.cond.sys[1], pr=s.products.find(x=>x.name==='Telecomando'); return {tm:JSON.stringify(l.tm), sy:l.sy===B.id, psys:pr&&pr.sys===B.id}; });
ok(r.tm==='[1]'&&r.sy,'la riga conta solo in Impianto B (tm '+r.tm+')');
ok(r.psys,'la sua scheda è solo in Impianto B');
const tmB=await E(()=>{ const rows=[...document.querySelectorAll('#lines .line')]; return rows.map(x=>[...x.querySelectorAll('[data-tm]')].map(c=>c.checked?1:0).join('')); });
ok(tmB.includes('010'),'nel menu della riga è spuntato solo B ('+tmB.join(',')+')');
await E(()=>window.IECI_T.showPanel('prodotti')); await W(200);
await E(()=>document.getElementById('p-add').click()); await W(200);
const o4b=await opz(); ok(o4b[3]==='Componenti comuni','prodotto nuovo: A, B, C + Componenti comuni');
await scegli('Impianto C'); await W(250);
r=await E(()=>{ const s=window.IECI_T.S(), np=s.products[s.products.length-1], d=document.querySelector('#plist [data-pid="'+np.id+'"]'); return {sys:np.sys===s.cond.sys[2].id, chk:[...d.querySelectorAll('[data-psy]')].filter(c=>c.checked).map(c=>c.parentElement.textContent.trim())}; });
ok(r.sys&&r.chk.length===1&&r.chk[0]==='Impianto C','il prodotto nuovo è solo in Impianto C ('+r.chk.join(', ')+')');
// 5) Offerta a livelli
await tipo('dom');
await E(()=>{ const T=window.IECI_T,s=T.S(); s.tiers.on=true; s.tiers.n=3; T.touch(); T.renderAll(); T.showPanel('prev'); }); await W(250);
await E(()=>document.getElementById('add-free').click()); await W(200);
const o5=await opz(); ok(o5.length===4&&o5[3]==='In tutti i livelli','livelli: 3 livelli + tutti ('+o5.join(', ')+')');
await E(()=>[...document.querySelectorAll('#dv .dv-o')][1].click()); await W(200);
r=await E(()=>{ const s=window.IECI_T.S(); return JSON.stringify(s.lines[s.lines.length-1].tm); }); ok(r==='[1]','la riga è solo nel 2° livello ('+r+')');
await E(()=>document.getElementById('add-free').click()); await W(200); await scegli('In tutti i livelli'); await W(200);
r=await E(()=>{ const s=window.IECI_T.S(); return s.lines[s.lines.length-1].tm===undefined; }); ok(r,'«In tutti i livelli»: la riga vale per tutti');
await E(()=>document.getElementById('p-add').click()); await W(200);
ok(!(await E(()=>window.IECI_T.dove.aperta())),'livelli: il prodotto nuovo non chiede (le schede non hanno livelli)');
// 6) preventivo semplice: nessuna domanda
await tipo('dom');
await E(()=>document.getElementById('add-free').click()); await W(200);
ok(!(await E(()=>window.IECI_T.dove.aperta()))&&(await E(()=>window.IECI_T.S().lines.length))===1,'preventivo semplice: la riga si crea subito, senza domande');
ok(await E(()=>document.activeElement&&document.activeElement.getAttribute('data-f')==='d'),'e il cursore è già nella descrizione');
// 7) loghi delle marche arrivati dopo il disegno
await E(()=>{ const T=window.IECI_T,s=T.S(), D=T.DB(); D.logos=[]; s.products=[{id:'pl1',name:'Telecamera',brand:'Marcaprova',code:'',desc:'x',specs:'',link:'',tags:'',photos:[]}]; s.lines=[{d:'Telecamera',u:'cad',q:1,p:100,s:0,pid:'pl1'}]; s.show.prodotti=true; T.touch(); T.renderDoc(); }); await W(500);
ok((await E(()=>document.querySelectorAll('#doc .brand.lg img').length))===0,'senza logo ricordato: la marca è scritta');
await E(()=>{ const c=document.createElement('canvas'); c.width=120; c.height=40; const x=c.getContext('2d'); x.fillStyle='#c00'; x.fillRect(0,0,120,40); window.IECI_T.DB().logos=[{id:'lgx',name:'Marcaprova',img:c.toDataURL('image/png'),src:'',upd:Date.now()}]; });
ok(await E(()=>window.IECI_T.logoAggiorna()),'il logo arrivato dopo (archivio letto o sincronizzato) fa ridisegnare');
await W(600);
ok((await E(()=>document.querySelectorAll('#doc .brand.lg img').length))===1,'e il logo compare nella scheda senza toccare nulla');
ok(!(await E(()=>window.IECI_T.logoAggiorna())),'se non cambia nulla non ridisegna');
// 8) immagini dei tipi di impianto: dell'app, non del singolo preventivo
await tipo('sic');
const qid=await E(()=>{ const T=window.IECI_T,s=T.S(); s.lines=[{d:'Telecamera',u:'cad',q:1,p:10,s:0,r:s.rooms[0].id}]; delete s.style.impImg; T.touch(); T.saveQuote(true); return s.qid; });
await E(()=>{ const s=window.IECI_T.S(); s.style.impImg={vid:'data:image/png;base64,AAAA'}; window.IECI_T.touch(); });
await E(id=>{ document.getElementById('qb-new').click(); window.IECI_T.openQuote(id); },qid); await W(300);
ok(await E(()=>(window.IECI_T.S().style.impImg||{}).vid==='data:image/png;base64,AAAA'),'riaprendo un preventivo salvato prima, l\'immagine del tipo di impianto resta');
const d2=await E(()=>{ const d={style:{impImg:{vid:'data:image/png;base64,BBBB',all:'data:image/png;base64,CCCC'}}}; const s=window.IECI_T.S(); s.style.impImg={vid:'',acc:'data:image/png;base64,DDDD'}; window.IECI_T.impImgTieni(d); return d.style.impImg; });
ok(d2.vid===''&&d2.all==='data:image/png;base64,CCCC'&&d2.acc==='data:image/png;base64,DDDD','tolta di proposito non torna; quelle del solo preventivo si aggiungono');
console.log(fail?'FAIL '+fail:'FAIL 0','ERR',JSON.stringify(errs));await b.close()})();
