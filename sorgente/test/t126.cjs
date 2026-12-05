// Offerta a livelli: oltre al totale di ogni livello, a scelta, la somma di tutti i livelli (lotti, fasi, piani):
// riga nel preventivo, totale grande, totale in alto, totale salvato in archivio; scritta personalizzabile; «+ IVA».
const A=require('./_amb.cjs');
let fail=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fail++;};
(async()=>{const b=await A.chromium.launch();
const p=await (await b.newContext({viewport:{width:1200,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept().catch(()=>{}));
await p.goto(A.SA);await p.waitForFunction(()=>window.IECI_T&&window.IECI_T.tierSommaTot,null,{timeout:30000});await p.waitForTimeout(700);
const E=(f,a)=>p.evaluate(f,a), W=t=>p.waitForTimeout(t||200);
await E(()=>document.querySelector('[data-m="dom"]').click()); await W(300);
await E(()=>{ const T=window.IECI_T,s=T.S(); s.econ.mode='righe'; s.meta.disc=0; s.meta.iva=22; s.meta.ivaX=false; s.tiers.on=true; s.tiers.n=3; s.tiers.names=['Piano terra','Primo piano','Secondo piano']; s.tiers.sel=-1; s.tiers.lay='colonne';
  s.lines=[{d:'Quadro',u:'cad',q:1,p:1000,s:0,tm:[0]},{d:'Punti luce',u:'cad',q:10,p:50,s:0,tm:[1]},{d:'Prese',u:'cad',q:20,p:25,s:0,tm:[2]},{d:'Collaudo',u:'cad',q:1,p:100,s:0}];
  T.touch(); T.renderAll(); T.showPanel('prev'); T.renderDoc(); }); await W(600);
const exp=await E(()=>{ const T=window.IECI_T; return [0,1,2].map(j=>T.totals(j).tot); });
ok(Math.abs(exp[0]-1342)<0.01&&Math.abs(exp[1]-732)<0.01&&Math.abs(exp[2]-732)<0.01,'totali dei livelli: '+exp.join(' / '));
ok(await E(()=>!document.querySelector('#doc tr.tsum')&&/A partire da/i.test(document.querySelector('#doc .big').innerText)),'di base: niente somma, «A partire da»');
ok(await E(()=>!!document.querySelector('#tier-box [data-b="tiers.sum"]')),'nel riquadro dei livelli c\'è «Mostra anche la somma di tutti i livelli»');
await E(()=>document.querySelector('#tier-box [data-b="tiers.sum"]').click()); await W(300);
ok(await E(()=>window.IECI_T.S().tiers.sum===true&&!!document.querySelector('#tier-box [data-b="tiers.sumL"]')),'spuntata: compare anche la scritta da personalizzare');
await E(()=>window.IECI_T.renderDoc()); await W(600);
let r=await E(()=>{ const tr=document.querySelector('#doc tr.tsum'); return {t:tr&&tr.innerText.replace(/\s+/g,' '),big:document.querySelector('#doc .big').innerText.replace(/\s+/g,' '),qb:document.getElementById('qb-tot').textContent}; });
ok(r.t&&/Totale di tutti i livelli/.test(r.t)&&/2\.806,00 €/.test(r.t)&&/somma degli imponibili 2\.300,00 € \+ IVA 22% 506,00 €/.test(r.t),'nel preventivo, sotto i totali dei livelli: «'+r.t+'»');
ok(/Totale di tutti i livelli/i.test(r.big)&&/2\.806,00/.test(r.big),'il totale grande è la somma ('+r.big+')');
ok(/2\.806,00/.test(r.qb),'anche il totale in alto è la somma ('+r.qb+')');
ok(await E(()=>document.querySelectorAll('#doc table.cmp tbody tr:not(.tsum) td.n').length>0&&[...document.querySelectorAll('#doc tr.g:not(.tsum)')].some(tr=>/1\.342,00/.test(tr.innerText)&&/732,00/.test(tr.innerText))),'restano i totali di ogni livello');
// scritta personalizzata
await E(()=>{ const i=document.querySelector('#tier-box [data-b="tiers.sumL"]'); i.value='Totale per tutto l\'edificio'; i.dispatchEvent(new Event('input',{bubbles:true})); window.IECI_T.renderDoc(); }); await W(600);
ok(await E(()=>/Totale per tutto l'edificio/.test(document.querySelector('#doc tr.tsum').innerText)&&/Totale per tutto l'edificio/i.test(document.querySelector('#doc .big').innerText)),'la scritta si cambia');
// + IVA senza cifre
await E(()=>{ const T=window.IECI_T,s=T.S(); s.meta.ivaX=true; T.touch(); T.renderAll(); T.renderDoc(); }); await W(600);
r=await E(()=>document.querySelector('#doc tr.tsum').innerText.replace(/\s+/g,' '));
ok(/2\.300,00 € \+ IVA/.test(r)&&!/imponibile/.test(r),'con «+ IVA senza cifre»: '+r);
// archivio
await E(()=>{ const T=window.IECI_T,s=T.S(); s.meta.ivaX=false; T.touch(); T.saveQuote(true); }); await W(300);
r=await E(()=>{ const s=window.IECI_T.S(); const q=window.IECI_T.DB().quotes.find(x=>x.id===s.qid); return q&&q.tot; });
ok(Math.abs(r-2806)<0.01,'il preventivo si salva in archivio con la somma ('+r+')');
// livello scelto dal cliente: vale quello
await E(()=>{ const T=window.IECI_T,s=T.S(); s.tiers.sel=1; T.touch(); T.renderAll(); }); await W(300);
ok(await E(()=>/732,00/.test(document.getElementById('qb-tot').textContent)),'se il cliente ha scelto un livello, in alto c\'è quello');
// spenta
await E(()=>{ const T=window.IECI_T,s=T.S(); s.tiers.sel=-1; T.touch(); T.renderAll(); T.showPanel('prev'); }); await W(300);
await E(()=>document.querySelector('#tier-box [data-b="tiers.sum"]').click()); await W(300); await E(()=>window.IECI_T.renderDoc()); await W(600);
ok(await E(()=>!document.querySelector('#doc tr.tsum')&&/A partire da/i.test(document.querySelector('#doc .big').innerText)),'togliendo la spunta torna «A partire da»');
console.log(fail?'FAIL '+fail:'FAIL 0','ERR',JSON.stringify(errs));await b.close()})();
