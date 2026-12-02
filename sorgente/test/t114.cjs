// Sede legale e sede operativa della ditta: si inseriscono nella scheda Azienda (e nei Dati della ditta), compaiono in
// copertina e la sede legale in fondo a ogni pagina accanto alla P. IVA; «sono la stessa» le unisce.
const A=require('./_amb.cjs');
let fail=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fail++;};
(async()=>{const b=await A.chromium.launch();
const p=await (await b.newContext({viewport:{width:420,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(A.SA);await p.waitForFunction(()=>window.IECI_T&&window.IECI_T.S,null,{timeout:30000});await p.waitForTimeout(800);
const S=(f,a)=>p.evaluate(f,a);
const scrivi=async(sel,v)=>{ await A.mostra(p,sel); await p.fill(sel,v); await p.dispatchEvent(sel,'input'); await p.dispatchEvent(sel,'change'); await p.waitForTimeout(500); };
await S(()=>window.IECI_T.showPanel('azienda')); await p.waitForTimeout(400);
ok(await S(()=>!!document.getElementById('co-sedel')&&!!document.getElementById('co-sedeo')),'scheda Azienda: ci sono «Sede legale» e «Sede operativa»');
ok(await S(()=>/Via dei Pesci/.test(document.getElementById('co-sedeo').value)),'la sede operativa parte dall\'indirizzo che c\'era');
await scrivi('#co-sedel','Via Lucana 120, 75100 Matera (MT)');
await scrivi('#co-sedeo','Via dei Pesci 82/D, 75100 Matera (MT)');
ok(await S(()=>window.IECI_T.S().company.sedeL==='Via Lucana 120, 75100 Matera (MT)'),'sede legale salvata nei dati della ditta');
await S(()=>window.IECI_T.renderDoc&&window.IECI_T.renderDoc()); await p.waitForTimeout(500);
const cop=await S(()=>{ const c=[...document.querySelectorAll('#doc .cover .cv-sede')].map(x=>x.innerText.replace(/\s+/g,' ')); return c; });
console.log('     copertina: '+JSON.stringify(cop));
ok(cop.length===2&&/SEDE OPERATIVA Via dei Pesci/i.test(cop[0])&&/SEDE LEGALE Via Lucana 120/i.test(cop[1]),'in copertina: sede operativa e sede legale');
const pf=await S(()=>{ const f=document.querySelector('#doc .pg-f span'); return f?f.textContent:''; });
ok(/P\.IVA.*Sede legale: Via Lucana 120/.test(pf),'in fondo alle pagine: P. IVA · Sede legale: Via Lucana 120… ('+pf+')');
// Dati della ditta (pannello Preventivo): stesso campo
await S(()=>window.IECI_T.showPanel('dati')); await p.waitForTimeout(300);
ok(await S(()=>document.getElementById('c-sedel').value==='Via Lucana 120, 75100 Matera (MT)'),'nei «Dati della ditta» del preventivo si vede la stessa sede legale');
// sono la stessa
await S(()=>window.IECI_T.showPanel('azienda')); await p.waitForTimeout(300);
await A.mostra(p,'[data-b="company.sedeU"]'); await p.click('[data-b="company.sedeU"]'); await p.waitForTimeout(500);
ok(await S(()=>document.getElementById('co-sedel').disabled),'«sono la stessa»: il campo della sede legale non serve più');
await S(()=>window.IECI_T.renderDoc&&window.IECI_T.renderDoc()); await p.waitForTimeout(400);
const cop2=await S(()=>[...document.querySelectorAll('#doc .cover .cv-sede')].length), pf2=await S(()=>document.querySelector('#doc .pg-f span').textContent);
ok(cop2===0&&/Sede legale: Via dei Pesci 82\/D/.test(pf2),'stessa sede: in copertina un indirizzo solo, in fondo «Sede legale: Via dei Pesci 82/D…»');
console.log(fail?'FAIL '+fail:'FAIL 0','ERR',JSON.stringify(errs));await b.close()})();
