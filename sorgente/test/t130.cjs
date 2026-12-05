// Icona di ogni livello: scelta dal nome (Allarme → allarme…), oppure numero, icona di un tipo di impianto o immagine tua;
// compare nell'intestazione del livello (elenco) e in cima alla colonna (colonne).
const A=require('./_amb.cjs');
let fail=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fail++;};
(async()=>{const b=await A.chromium.launch();
const p=await (await b.newContext({viewport:{width:1200,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept().catch(()=>{}));
await p.goto(A.SA);await p.waitForFunction(()=>window.IECI_T&&window.IECI_T.tierIco,null,{timeout:30000});await p.waitForTimeout(700);
const E=(f,a)=>p.evaluate(f,a), W=t=>p.waitForTimeout(t||200);
await E(()=>document.querySelector('[data-m="dom"]').click()); await W(300);
await E(()=>{ const T=window.IECI_T,s=T.S(); s.econ.mode='totale'; s.econ.vat='excl'; s.tiers.on=true; s.tiers.n=3; s.tiers.names=['Allarme','Videosorveglianza','Lotto finale']; s.tiers.sum=true; s.tiers.sumX=1; s.tiers.lay=''; s.tiers.tt=[2250,2600,2500]; s.tiers.ico=[]; s.tiers.img=[];
  s.lines=[{d:'Centrale',u:'cad',q:1,p:0,s:0,tm:[0]},{d:'Telecamere',u:'cad',q:4,p:0,s:0,tm:[1]},{d:'Collaudo',u:'cad',q:1,p:0,s:0,tm:[2]}]; T.touch(); T.renderAll(); T.showPanel('prev'); T.renderDoc(); }); await W(600);
let r=await E(()=>[0,1,2].map(j=>window.IECI_T.tierIco(j)));
ok(r.join()==='all,vid,n','dal nome: Allarme → allarme, Videosorveglianza → telecamera, Lotto finale → numero ('+r.join()+')');
r=await E(()=>[...document.querySelectorAll('#tier-box .tico')].map(t=>t.querySelector('[aria-pressed="true"]').getAttribute('data-tico')));
ok(r.join()==='0:all,1:vid,2:n','nel riquadro dei livelli ogni livello ha la sua fila di icone, con quella scelta evidenziata');
r=await E(()=>[...document.querySelectorAll('#doc table.lvl tr.lvh')].map(h=>h.querySelector('.ri svg')?'svg':h.querySelector('.ri.lvn')?'n':'?'));
ok(r.join()==='svg,svg,n','nel preventivo: icone per i primi due, numero per il terzo ('+r.join()+')');
await E(()=>document.querySelector('#tier-box [data-tico="2:acc"]').click()); await W(300); await E(()=>window.IECI_T.renderDoc()); await W(600);
ok(await E(()=>window.IECI_T.S().tiers.ico[2]==='acc'&&!!document.querySelectorAll('#doc table.lvl tr.lvh')[2].querySelector('.ri svg')),'scelgo l\'icona del controllo accessi per il terzo livello');
// cambiando il nome, l'icona automatica segue; quella scelta no
await E(()=>{ const i=document.querySelector('#tier-box [data-b="tiers.names.0"]'); i.value='Antenna TV'; i.dispatchEvent(new Event('input',{bubbles:true})); }); await W(300);
ok(await E(()=>window.IECI_T.tierIco(0)==='tv'&&document.querySelector('#tier-box .tico[data-tj="0"] [aria-pressed="true"]').getAttribute('data-tico')==='0:tv'),'rinominando «Antenna TV» l\'icona automatica diventa l\'antenna');
// immagine tua
const png=await E(()=>{ const c=document.createElement('canvas'); c.width=120; c.height=120; const x=c.getContext('2d'); x.fillStyle='#e60'; x.beginPath(); x.arc(60,60,40,0,7); x.fill(); return c.toDataURL('image/png').split(',')[1]; });
await p.setInputFiles('#tier-box input[data-timg="1"]',{name:'i.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')}); await W(1200);
await E(()=>window.IECI_T.renderDoc()); await W(600);
ok(await E(()=>/^data:image/.test(window.IECI_T.S().tiers.img[1])&&!!document.querySelectorAll('#doc table.lvl tr.lvh')[1].querySelector('.ri img')),'immagine dal dispositivo: compare nell\'intestazione del livello');
ok(await E(()=>!!document.querySelector('#tier-box [data-timgx="1"]')),'e si può togliere');
// colonne
await E(()=>{ const T=window.IECI_T,s=T.S(); s.tiers.lay='colonne'; T.touch(); T.renderAll(); T.renderDoc(); }); await W(600);
r=await E(()=>[...document.querySelectorAll('#doc table.cmp thead th')].slice(2).map(th=>th.querySelector('.thlg img')?'img':th.querySelector('.thlg svg')?'svg':'-'));
ok(r.join()==='svg,img,svg','a colonne: icona o immagine in cima a ogni colonna ('+r.join()+')');
await E(()=>document.querySelector('#tier-box [data-timgx="1"]').click()); await W(300);
ok(await E(()=>!window.IECI_T.S().tiers.img[1]),'«Togli l\'immagine» torna all\'icona');
console.log(fail?'FAIL '+fail:'FAIL 0','ERR',JSON.stringify(errs));await b.close()})();
