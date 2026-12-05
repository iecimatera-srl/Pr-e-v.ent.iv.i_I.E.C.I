// Livelli = impianti (Sicurezza): stessi nomi, loghi e ordine all'inizio (impianti, prodotti) e alla fine (preventivo
// economico); ogni voce nel livello del suo impianto; spostando un impianto si sposta anche il livello col suo totale.
const A=require('./_amb.cjs');
let fail=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fail++;};
(async()=>{const b=await A.chromium.launch();
const p=await (await b.newContext({viewport:{width:1200,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept().catch(()=>{}));
await p.goto(A.SA);await p.waitForFunction(()=>window.IECI_T&&window.IECI_T.tierImp,null,{timeout:30000});await p.waitForTimeout(700);
const E=(f,a)=>p.evaluate(f,a), W=t=>p.waitForTimeout(t||200);
await E(()=>document.querySelector('[data-m="sic"]').click()); await W(400);
await E(()=>{ const T=window.IECI_T,s=T.S(); const R=s.rooms; const id=k=>R.find(r=>r.kind===k).id;
  s.econ.mode='totale'; s.econ.vat='excl'; s.meta.iva=10; s.tiers.on=true; s.tiers.sum=true; s.tiers.sumX=1; s.tiers.lay=''; s.tiers.names=['Allarme','Videosorveglianza','Controllo Accessi']; s.tiers.tt=[2250,2600,2500]; delete s.tiers.ttR;
  s.lines=[{d:'Telecamere',u:'cad',q:4,p:0,s:0,r:id('vid')},{d:'Centrale allarme',u:'cad',q:1,p:0,s:0,r:id('all')},{d:'Lettori badge',u:'cad',q:2,p:0,s:0,r:id('acc')}];
  T.touch(); T.renderAll(); T.showPanel('prev'); T.renderDoc(); }); await W(700);
let r=await E(()=>({imp:window.IECI_T.tierImp(),names:window.IECI_T.S().tiers.names.slice(),rooms:window.IECI_T.S().rooms.map(x=>x.name),tt:[0,1,2].map(j=>window.IECI_T.totals(j).imp)}));
ok(r.imp,'Sicurezza con i livelli: i livelli sono gli impianti');
ok(r.names.join()===r.rooms.join(),'stessi nomi e stesso ordine degli impianti ('+r.names.join(' → ')+')');
ok(r.tt.join()==='2600,2250,2500','i totali scritti prima seguono il nome giusto: Videosorveglianza 2600, Allarme 2250, Controllo accessi 2500 ('+r.tt.join()+')');
r=await E(()=>({heads:[...document.querySelectorAll('#doc table.lvl tr.lvh b')].map(x=>x.textContent),groups:[...document.querySelectorAll('#doc .rmh b, #doc .pgrp-t, #doc .impg b')].map(x=>x.textContent)}));
ok(r.heads.join('|')==='Videosorveglianza|Allarme antintrusione|Controllo accessi','alla fine, nel preventivo economico: '+r.heads.join(' → '));
r=await E(()=>[...document.querySelectorAll('#doc table.lvl tbody tr')].map(t=>t.classList.contains('lvh')?'H:'+t.querySelector('b').textContent:t.classList.contains('lvt')?'T':'V:'+t.children[1].textContent).filter(x=>x!=='T').join('|'));
ok(r==='H:Videosorveglianza|V:Telecamere|H:Allarme antintrusione|V:Centrale allarme|H:Controllo accessi|V:Lettori badge','ogni voce sta sotto il suo impianto, senza spunte ('+r+')');
ok(await E(()=>!document.querySelector('#lines [data-tm]')),'nelle righe non ci sono più le spunte dei livelli');
ok(await E(()=>/I livelli sono i tuoi impianti/.test(document.getElementById('tier-box').textContent)),'il riquadro dei livelli lo spiega e rimanda a «Impianti»');
// sposto Allarme al primo posto: anche il livello (col suo totale) va primo
await E(()=>{ const T=window.IECI_T,s=T.S(); const i=s.rooms.findIndex(r=>r.kind==='all'); const [x]=s.rooms.splice(i,1); s.rooms.unshift(x); T.touch(); T.renderAll(); T.renderDoc(); }); await W(700);
r=await E(()=>({heads:[...document.querySelectorAll('#doc table.lvl tr.lvh b')].map(x=>x.textContent),t0:window.IECI_T.totals(0).imp}));
ok(r.heads[0]==='Allarme antintrusione'&&r.t0===2250,'spostando Allarme al primo posto, anche il livello è primo con il suo totale');
// rinomino un impianto: cambia anche il livello
await E(()=>{ const T=window.IECI_T,s=T.S(); s.rooms.find(r=>r.kind==='vid').name='TVCC esterno'; T.touch(); T.renderAll(); T.renderDoc(); }); await W(700);
ok(await E(()=>[...document.querySelectorAll('#doc table.lvl tr.lvh b')].some(x=>x.textContent==='TVCC esterno')),'rinominando l\'impianto cambia anche il nome del livello');
// voci comuni: ultimo livello
await E(()=>{ const T=window.IECI_T,s=T.S(); s.lines.push({d:'Manodopera e collaudo',u:'cad',q:1,p:0,s:0}); s.tiers.ttR._c=300; T.touch(); T.renderAll(); T.renderDoc(); }); await W(700);
r=await E(()=>[...document.querySelectorAll('#doc table.lvl tr.lvh b')].map(x=>x.textContent));
ok(r[r.length-1]==='Voci comuni','le voci comuni sono l\'ultimo livello ('+r.join(' → ')+')');
ok(await E(()=>/7\.650,00 €/.test(document.querySelector('#doc .tots').innerText)),'la somma comprende anche le voci comuni (7.650,00 €)');
// campi dei totali per impianto
ok(await E(()=>[...document.querySelectorAll('#econ-box .ttf input')].map(i=>i.getAttribute('data-b')).every(b=>/^tiers\.ttR\./.test(b))),'i campi dei totali sono legati agli impianti');
console.log(fail?'FAIL '+fail:'FAIL 0','ERR',JSON.stringify(errs));await b.close()})();
