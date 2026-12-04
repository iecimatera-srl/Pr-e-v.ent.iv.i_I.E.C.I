// Annulla / Ripeti sul preventivo: pulsanti in alto, Ctrl+Z e Ctrl+Maiusc+Z, «Annulla» nell'avviso dopo un'eliminazione
// (voce, scheda prodotto, impianto); un preventivo appena aperto parte senza passi indietro.
const A=require('./_amb.cjs');
let fail=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fail++;};
(async()=>{const b=await A.chromium.launch();
const p=await (await b.newContext({viewport:{width:420,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.goto(A.SA);await p.waitForFunction(()=>window.IECI_T&&window.IECI_T.S,null,{timeout:30000});await p.waitForTimeout(800);
const S=(f,a)=>p.evaluate(f,a);
await S(()=>{ const T=window.IECI_T,s=T.S(); s.lines=[{d:'Quadro',u:'cad',q:1,p:1000,s:0},{d:'Punti luce',u:'pt',q:10,p:40,s:0}]; s.products=[{id:'k1',name:'Interruttore',brand:'',code:'',desc:'x',specs:'',link:'',tags:'',photos:[]}]; T.touch(); T.renderAll(); T.annullaSegna(); T.showPanel('prev'); }); await p.waitForTimeout(900);
const righe=()=>S(()=>window.IECI_T.S().lines.map(l=>l.d+':'+l.p).join(','));
// eliminazione di una voce → «Annulla» nell'avviso
await S(()=>document.querySelector('#lines .line[data-i="0"] [data-rm]').click()); await p.waitForTimeout(300);
ok(await righe()==='Punti luce:40'&&await S(()=>/eliminata/.test(document.getElementById('toast').textContent)&&!!document.querySelector('#toast .toast-b')),'voce eliminata: l\'avviso offre «Annulla»');
await S(()=>document.querySelector('#toast .toast-b').click()); await p.waitForTimeout(400);
ok(await righe()==='Quadro:1000,Punti luce:40','«Annulla» nell\'avviso: la voce torna al suo posto');
// modifica di un prezzo → pulsante ↶ e ↷
await S(()=>{ const T=window.IECI_T; T.S().lines[0].p=1200; T.touch(); T.renderAll(); }); await p.waitForTimeout(900);
ok(await S(()=>!document.getElementById('qb-undo').disabled),'il pulsante ↶ in alto è attivo dopo una modifica');
await p.click('#qb-undo'); await p.waitForTimeout(400);
ok(await righe()==='Quadro:1000,Punti luce:40'&&await S(()=>!document.getElementById('qb-redo').disabled),'↶ annulla il prezzo cambiato; ↷ diventa attivo');
await p.click('#qb-redo'); await p.waitForTimeout(400);
ok(await righe()==='Quadro:1200,Punti luce:40','↷ ripete la modifica');
// tastiera (fuori dai campi)
await S(()=>document.activeElement&&document.activeElement.blur()); await p.keyboard.press('Control+z'); await p.waitForTimeout(400);
ok(await righe()==='Quadro:1000,Punti luce:40','Ctrl+Z annulla');
await p.keyboard.press('Control+Shift+z'); await p.waitForTimeout(400);
ok(await righe()==='Quadro:1200,Punti luce:40','Ctrl+Maiusc+Z ripete');
// dentro un campo di testo Ctrl+Z resta quello del campo
await S(()=>window.IECI_T.showPanel('prev')); const und0=await S(()=>window.IECI_T.und().indietro);
await p.focus('#lines .line[data-i="0"] [data-f="d"]'); await p.keyboard.press('Control+z'); await p.waitForTimeout(300);
ok(await righe()==='Quadro:1200,Punti luce:40','dentro un campo di testo Ctrl+Z non tocca il preventivo');
// scheda prodotto eliminata
await S(()=>window.IECI_T.showPanel('prodotti')); await p.waitForTimeout(300);
await S(()=>document.querySelector('#plist [data-act="rm"]').click()); await p.waitForTimeout(300);
ok(await S(()=>window.IECI_T.S().products.length===0),'scheda prodotto eliminata');
await S(()=>document.querySelector('#toast .toast-b').click()); await p.waitForTimeout(400);
ok(await S(()=>window.IECI_T.S().products.map(x=>x.name).join()==='Interruttore'),'«Annulla»: la scheda torna con i suoi dati');
// impianto eliminato (tipo Sicurezza)
await S(()=>document.querySelector('[data-m="sic"]').click()); await p.waitForTimeout(400); await S(()=>window.IECI_T.annullaSegna());
await S(()=>window.IECI_T.showPanel('prev')); await S(()=>document.querySelector('#rooms [data-room]').click()); await p.waitForTimeout(200);
await S(()=>document.querySelector('#rooms [data-rmact="del"]').click()); await p.waitForTimeout(400);
ok(await S(()=>window.IECI_T.S().rooms.length===2),'impianto eliminato');
await S(()=>document.querySelector('#toast .toast-b').click()); await p.waitForTimeout(400);
ok(await S(()=>window.IECI_T.S().rooms.map(r=>r.name).join('|')==='Videosorveglianza|Allarme antintrusione|Controllo accessi'),'«Annulla»: l\'impianto torna');
// nuovo preventivo: niente da annullare
await S(()=>document.getElementById('qb-new').click()); await p.waitForTimeout(600);
ok(await S(()=>document.getElementById('qb-undo').disabled&&window.IECI_T.und().indietro===0),'preventivo nuovo: si parte senza passi indietro (non si torna nel preventivo di prima)');
console.log(fail?'FAIL '+fail:'FAIL 0','ERR',JSON.stringify(errs));await b.close()})();
