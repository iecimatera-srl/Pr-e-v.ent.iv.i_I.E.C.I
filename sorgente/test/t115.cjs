// «+ IVA, senza cifre»: quando l'aliquota non si sa ancora, i totali compaiono «4.500,00 € + IVA», senza la cifra
// dell'IVA né il totale ivato: preventivo a righe, totale libero, messaggi, testo, barra in alto. Tornando al 22% tutto come prima.
const A=require('./_amb.cjs');
let fail=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fail++;};
(async()=>{const b=await A.chromium.launch();
const p=await (await b.newContext({viewport:{width:420,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(A.SA);await p.waitForFunction(()=>window.IECI_T&&window.IECI_T.S,null,{timeout:30000});await p.waitForTimeout(800);
const S=(f,a)=>p.evaluate(f,a);
const iva=async v=>{ await S(()=>window.IECI_T.showPanel('prev')); await A.mostra(p,'#m-iva'); await p.selectOption('#m-iva',v); await p.waitForTimeout(600); await S(()=>window.IECI_T.renderDoc&&window.IECI_T.renderDoc()); await p.waitForTimeout(400); };
const pagina=()=>S(()=>{ const s=[...document.querySelectorAll('#doc .page')].find(x=>/Preventivo economico/.test(x.textContent)); return s?s.innerText.replace(/\s+/g,' '):''; });
await S(()=>{ const s=window.IECI_T.S(); s.lines=[{d:'Quadro elettrico',u:'cad',q:1,p:1000,s:0},{d:'Punti luce',u:'pt',q:10,p:50,s:0}]; s.meta.dep=30; window.IECI_T.touch(); window.IECI_T.renderAll(); });
let t=await (async()=>{ await S(()=>window.IECI_T.renderDoc&&window.IECI_T.renderDoc()); await p.waitForTimeout(400); return pagina(); })();
ok(/IVA 22%/.test(t)&&/1\.830,00/.test(t),'con il 22%: riga IVA e totale ivato (1.830,00 €)');
await iva('x');
t=await pagina(); console.log('     '+t.slice(t.indexOf('Totale lavori'),t.indexOf('Totale lavori')+160));
ok(!/IVA 22%|IVA \d+%/.test(t)&&!/1\.830,00/.test(t),'«+ IVA, senza cifre»: nessuna riga «IVA 22%» e nessun totale ivato');
ok(/Totale 1\.500,00 € \+ IVA/.test(t),'il totale si legge «Totale 1.500,00 € + IVA»');
ok(/Acconto 30% 450,00 € \+ IVA/.test(t)&&/Saldo 1\.050,00 € \+ IVA/.test(t),'acconto e saldo anche loro «+ IVA»');
ok(!/IVA incl/i.test(t),'da nessuna parte «IVA inclusa» nella pagina del prezzo');
ok(await S(()=>document.getElementById('qb-tot').previousElementSibling.textContent==='Totale + IVA'&&/1\.500,00/.test(document.getElementById('qb-tot').textContent)),'in alto: «Totale + IVA 1.500,00 €»');
const msg=await S(()=>window.IECI_T.fillMsg('Le invio il preventivo per un importo di {totale} IVA inclusa, valido fino al {validita}.'));
ok(/importo di 1\.500,00 € \+ IVA, valido/.test(msg)&&!/inclusa/.test(msg),'nel messaggio al cliente: «1.500,00 € + IVA» (sparisce «IVA inclusa») → '+msg.slice(0,70));
const tx=await S(()=>window.IECI_T.plainText());
ok(/TOTALE: 1\.500,00 € \+ IVA/.test(tx)&&!/IVA 22%/.test(tx),'nel testo del preventivo: «TOTALE: 1.500,00 € + IVA»');
// totale libero
await S(()=>{ const s=window.IECI_T.S(); s.econ.mode='totale'; s.econ.total=4500; s.econ.vat='incl'; window.IECI_T.touch(); window.IECI_T.renderAll(); window.IECI_T.renderDoc&&window.IECI_T.renderDoc(); }); await p.waitForTimeout(500);
t=await pagina();
ok(/4\.500,00 € \+ IVA/.test(t)&&!/Imponibile|IVA \d+%/.test(t),'totale libero 4.500: «4.500,00 € + IVA», senza imponibile né IVA a cifre');
ok(await S(()=>{ const s=document.querySelector('#econ-box select[disabled]'); return !!s&&/\+ IVA/.test(s.textContent); }),'nel riquadro del prezzo: «Il totale è: senza IVA, compare + IVA»');
// torno al 22%
await S(()=>{ const s=window.IECI_T.S(); s.econ.mode='righe'; window.IECI_T.touch(); window.IECI_T.renderAll(); }); await iva('22');
t=await pagina();
ok(/IVA 22%/.test(t)&&/1\.830,00/.test(t)&&await S(()=>window.IECI_T.S().meta.ivaX===false&&window.IECI_T.S().meta.iva===22),'rimesso il 22%: tutto come prima');
// l'aliquota di prima resta da parte
await S(()=>{ window.IECI_T.S().meta.iva=10; window.IECI_T.touch(); }); await iva('x'); await iva('x');
ok(await S(()=>window.IECI_T.S().meta.iva===10&&document.getElementById('m-iva').value==='x'),'scegliendo «+ IVA» l\'aliquota impostata resta da parte');
console.log(fail?'FAIL '+fail:'FAIL 0','ERR',JSON.stringify(errs));await b.close()})();
