// Livelli ad elenco: con la somma accesa il preventivo economico va un livello dopo l'altro (dal primo all'ultimo),
// ognuno con le sue voci e il suo totale, poi il riepilogo con il totale di tutti i livelli. A scelta, di nuovo a colonne.
const A=require('./_amb.cjs');
let fail=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fail++;};
(async()=>{const b=await A.chromium.launch();
const p=await (await b.newContext({viewport:{width:1200,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept().catch(()=>{}));
await p.goto(A.SA);await p.waitForFunction(()=>window.IECI_T&&window.IECI_T.tierSommaTot,null,{timeout:30000});await p.waitForTimeout(700);
const E=(f,a)=>p.evaluate(f,a), W=t=>p.waitForTimeout(t||200);
await E(()=>document.querySelector('[data-m="dom"]').click()); await W(300);
const prep=async(free)=>{ await E(free=>{ const T=window.IECI_T,s=T.S(); s.meta.disc=0; s.meta.iva=22; s.meta.ivaX=false; s.econ.vat='incl'; s.econ.mode=free?'totale':'righe'; s.tiers.on=true; s.tiers.n=3; s.tiers.sum=true; s.tiers.sumX=1; s.tiers.lay=''; s.tiers.sel=-1; s.tiers.tt=[1500,2500,1000];
  s.tiers.names=['Videosorveglianza','Allarme','Controllo accessi'];
  s.lines=[{d:'Telecamera bullet',u:'cad',q:4,p:150,s:0,tm:[0]},{d:'Registratore NVR',u:'cad',q:1,p:300,s:0,tm:[0]},{d:'Centrale allarme',u:'cad',q:1,p:400,s:0,tm:[1]},{d:'Lettore badge',u:'cad',q:2,p:200,s:0,tm:[2]}];
  T.touch(); T.renderAll(); T.renderDoc(); },free); await W(700); };
await prep(false);
let r=await E(()=>({cmp:!!document.querySelector('#doc table.cmp'),heads:[...document.querySelectorAll('#doc table.lvl tr.lvh b')].map(x=>x.textContent),rows:[...document.querySelectorAll('#doc table.lvl tbody tr')].map(t=>t.className+':'+t.innerText.replace(/\s+/g,' ').trim()),tots:(document.querySelector('#doc .tots')||{}).innerText}));
ok(!r.cmp&&r.heads.join('|')==='Videosorveglianza|Allarme|Controllo accessi','ad elenco, dal primo all\'ultimo: '+r.heads.join(' → '));
const i0=r.rows.findIndex(x=>/Telecamera bullet/.test(x)), i1=r.rows.findIndex(x=>/Centrale allarme/.test(x)), iT=r.rows.findIndex(x=>/^lvt:Totale «Videosorveglianza»/.test(x));
ok(i0>0&&iT>i0&&i1>iT,'ogni livello ha sotto le sue voci e poi il suo totale');
ok(r.rows.some(x=>/^lvt:Totale «Videosorveglianza» 900,00 € \+ IVA 198,00 €$/.test(x)),'totale del primo livello: 900,00 € + IVA 198,00 €');
ok(/Videosorveglianza\s+900,00 €\s*\+ IVA 198,00 €/.test(r.tots)&&/Imponibile \(somma dei livelli\)\s+1\.700,00 €/.test(r.tots)&&/IVA 22%\s+374,00 €/.test(r.tots)&&/Totale di tutti i livelli IVA inclusa\s+2\.074,00 €/.test(r.tots),'riepilogo: livelli senza IVA, IVA una volta sola, totale ('+r.tots.replace(/\s+/g,' ')+')');
// l\'IVA non si somma due volte: totale = somma degli imponibili × 1,22
ok(!/1\.098,00/.test(r.tots),'nel riepilogo nessun livello con l\'IVA dentro');
// totale libero per livello
await prep(true);
r=await E(()=>({rows:[...document.querySelectorAll('#doc table.lvl tbody tr')].map(t=>t.innerText.replace(/\s+/g,' ').trim()),tots:document.querySelector('#doc .tots').innerText.replace(/\s+/g,' ')}));
ok(r.rows.some(x=>/^Totale «Allarme» 2\.500,00 € IVA inclusa/.test(x))&&!r.rows.some(x=>/150,00/.test(x)),'col totale libero: nessun prezzo sulle voci, il totale scritto per ogni livello');
ok(/Totale di tutti i livelli IVA inclusa 5\.000,00 €/.test(r.tots)&&/di cui imponibile/.test(r.tots),'somma: 5.000,00 € IVA inclusa, di cui imponibile e IVA');
// scelta: a colonne
await E(()=>{ const T=window.IECI_T; T.showPanel('prev'); }); await W(200);
ok(await E(()=>!!document.querySelector('#tier-box [data-b="tiers.lay"]')),'nel riquadro dei livelli si sceglie come mostrarli');
await E(()=>{ const sel=document.querySelector('#tier-box [data-b="tiers.lay"]'); sel.value='colonne'; sel.dispatchEvent(new Event('change',{bubbles:true})); sel.dispatchEvent(new Event('input',{bubbles:true})); window.IECI_T.renderDoc(); }); await W(700);
ok(await E(()=>!!document.querySelector('#doc table.cmp')&&!document.querySelector('#doc table.lvl')),'«A colonne»: torna la tabella con i livelli affiancati');
// senza somma, di base a colonne; ad elenco a scelta con la nota sui livelli alternativi
await E(()=>{ const T=window.IECI_T,s=T.S(); s.tiers.sum=false; s.tiers.lay='elenco'; T.touch(); T.renderAll(); T.renderDoc(); }); await W(700);
ok(await E(()=>!!document.querySelector('#doc table.lvl')&&/alternativi/.test(document.getElementById('doc').innerText)),'senza somma ma «Ad elenco»: elenco con la nota che i livelli sono alternativi');
await E(()=>{ const T=window.IECI_T,s=T.S(); s.tiers.lay=''; T.touch(); T.renderAll(); T.renderDoc(); }); await W(700);
ok(await E(()=>!!document.querySelector('#doc table.cmp')),'senza somma, di base, a colonne come prima');
console.log(fail?'FAIL '+fail:'FAIL 0','ERR',JSON.stringify(errs));await b.close()})();
