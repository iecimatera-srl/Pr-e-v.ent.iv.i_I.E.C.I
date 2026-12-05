// Offerta a livelli con totale libero: scrivi tu il totale di ogni livello (niente prezzi sulle voci) e la somma
// dei livelli è il totale del preventivo. Controllo invio, archivio, «+ IVA», preventivi vecchi lasciati com'erano.
const A=require('./_amb.cjs');
let fail=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fail++;};
(async()=>{const b=await A.chromium.launch();
const p=await (await b.newContext({viewport:{width:1200,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept().catch(()=>{}));
await p.goto(A.SA);await p.waitForFunction(()=>window.IECI_T&&window.IECI_T.tierSommaTot,null,{timeout:30000});await p.waitForTimeout(700);
const E=(f,a)=>p.evaluate(f,a), W=t=>p.waitForTimeout(t||200);
const metti=async(sel,v)=>{ await E(([s,v])=>{ const i=document.querySelector(s); if(i.type==='checkbox'){ if(i.checked!==v) i.click(); return; } i.value=v; i.dispatchEvent(new Event('input',{bubbles:true})); i.dispatchEvent(new Event('change',{bubbles:true})); },[sel,v]); await W(250); };
await E(()=>document.querySelector('[data-m="dom"]').click()); await W(300);
await E(()=>{ const T=window.IECI_T,s=T.S(); s.meta.disc=0; s.meta.iva=22; s.meta.ivaX=false; s.econ.vat='incl'; s.tiers.on=false; s.tiers.sum=false; delete s.tiers.sumX; s.tiers.tt=[]; s.tiers.n=3; s.tiers.lay='colonne'; s.tiers.names=['Piano terra','Primo piano','Secondo piano'];
  s.lines=[{d:'Quadro elettrico',u:'cad',q:1,p:0,s:0,tm:[0]},{d:'Punti luce',u:'cad',q:10,p:0,s:0,tm:[1]},{d:'Prese',u:'cad',q:20,p:0,s:0,tm:[2]},{d:'Collaudo',u:'cad',q:1,p:0,s:0}];
  T.touch(); T.renderAll(); T.showPanel('prev'); }); await W(300);
await metti('#econ-box [data-b="econ.mode"]','totale');
await metti('#tier-box [data-b="tiers.on"]',true);
let r=await E(()=>({inp:[...document.querySelectorAll('#econ-box [data-b^="tiers.tt."]')].map(i=>i.closest('label').textContent.trim()),sum:window.IECI_T.S().tiers.sum,tier:document.getElementById('tier-box').innerText}));
ok(r.inp.length===3&&/Piano terra/.test(r.inp[0]),'col totale libero e i livelli: un campo «Totale» per ogni livello ('+r.inp.join(' | ')+')');
ok(r.sum===true,'la somma dei livelli è già accesa');
ok(!/non è disponibile/.test(r.tier),'i livelli non sono più bloccati dal totale libero');
await metti('#econ-box [data-b="tiers.tt.0"]','1500'); await metti('#econ-box [data-b="tiers.tt.1"]','2500'); await metti('#econ-box [data-b="tiers.tt.2"]','1000');
await E(()=>window.IECI_T.renderDoc()); await W(700);
r=await E(()=>({tsum:(document.querySelector('#doc tr.tsum')||{}).innerText, big:document.querySelector('#doc .big').innerText.replace(/\s+/g,' '), qb:document.getElementById('qb-tot').textContent, g:[...document.querySelectorAll('#doc table.cmp tr.g:not(.tsum)')].map(t=>t.innerText.replace(/\s+/g,' ')), righe:[...document.querySelectorAll('#doc table.cmp tbody tr:not(.g):not(.fr):not(.tsum)')].map(t=>t.innerText.replace(/\s+/g,' '))}));
ok(r.g.some(x=>/1\.500,00 €.*2\.500,00 €.*1\.000,00 €/.test(x)),'nel preventivo il totale di ogni livello è quello scritto ('+r.g.join(' | ')+')');
ok(r.tsum&&/5\.000,00 €/.test(r.tsum),'la riga della somma: 5.000,00 € ('+(r.tsum||'').replace(/\s+/g,' ')+')');
ok(/5\.000,00/.test(r.big)&&/5\.000,00/.test(r.qb),'totale grande e totale in alto: 5.000,00 €');
ok(r.righe.length&&!r.righe.some(x=>/\d,\d\d €/.test(x)),'le voci non mostrano prezzi ('+r.righe[0]+')');
ok(await E(()=>document.querySelectorAll('#lines [data-tm]').length>0),'nelle righe si spunta in quali livelli è compresa la voce');
await E(()=>window.IECI_T.saveQuote(true)); await W(200);
ok(await E(()=>{ const s=window.IECI_T.S(); return window.IECI_T.DB().quotes.find(q=>q.id===s.qid).tot===5000; }),'in archivio il preventivo vale 5.000,00 €');
// IVA esclusa: si aggiunge
await metti('#econ-box [data-b="econ.vat"]','excl'); await E(()=>window.IECI_T.renderDoc()); await W(600);
ok(await E(()=>/6\.100,00/.test(document.querySelector('#doc tr.tsum').innerText)),'con «IVA esclusa (si aggiunge)»: somma 6.100,00 € IVA compresa');
// + IVA senza cifre
await E(()=>{ const T=window.IECI_T,s=T.S(); s.econ.vat='incl'; s.meta.ivaX=true; T.touch(); T.renderAll(); T.renderDoc(); }); await W(600);
ok(await E(()=>/5\.000,00 € \+ IVA/.test(document.querySelector('#doc tr.tsum').innerText)),'con «+ IVA»: 5.000,00 € + IVA');
// un livello vuoto: il controllo prima dell'invio lo dice
await E(()=>{ const T=window.IECI_T,s=T.S(); s.meta.ivaX=false; s.tiers.tt[2]=''; T.touch(); T.renderAll(); }); await W(300);
ok(await E(()=>window.IECI_T.ckList().some(x=>/Totale a zero per «Secondo piano»/.test(x.t))),'livello senza totale: «Totale a zero per “Secondo piano”»');
// somma spenta: alternative, «A partire da»
await E(()=>{ const T=window.IECI_T,s=T.S(); s.tiers.tt[2]=1000; T.touch(); T.renderAll(); }); await W(200);
await metti('#econ-box [data-b="tiers.sum"]',false); await E(()=>window.IECI_T.renderDoc()); await W(600);
ok(await E(()=>!document.querySelector('#doc tr.tsum')&&/A partire da/i.test(document.querySelector('#doc .big').innerText)&&/1\.000,00/.test(document.querySelector('#doc .big').innerText)),'senza somma i livelli sono alternative: «A partire da 1.000,00 €»');
// preventivo vecchio (livelli accesi ma totale unico): resta com'era
r=await E(()=>{ const T=window.IECI_T; const d=JSON.parse(JSON.stringify(T.S())); d.tiers.on=true; delete d.tiers.tt; d.econ.mode='totale'; d.econ.total=3000; const n=T.normalize(d); return n.tiers.on; });
ok(r===false,'un preventivo vecchio con totale libero unico resta a totale unico');
console.log(fail?'FAIL '+fail:'FAIL 0','ERR',JSON.stringify(errs));await b.close()})();
