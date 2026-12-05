// Prodotti › «Grandezza di foto e loghi»: un solo selettore per tutte le schede (anche quelle aggiunte dopo),
// i selettori delle singole schede lasciano il posto a una riga; «Diversa per ogni scheda» riparte dal valore unico;
// è un'impostazione generale (resta aprendo un altro preventivo).
const A=require('./_amb.cjs');
let fail=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fail++;};
(async()=>{const b=await A.chromium.launch();
const p=await (await b.newContext({viewport:{width:1200,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept().catch(()=>{}));
await p.goto(A.SA);await p.waitForFunction(()=>window.IECI_T&&window.IECI_T.psz,null,{timeout:30000});await p.waitForTimeout(700);
const E=(f,a)=>p.evaluate(f,a), W=t=>p.waitForTimeout(t||200);
await E(()=>{ const T=window.IECI_T,s=T.S(); const c=document.createElement('canvas'); c.width=120; c.height=90; const x=c.getContext('2d'); x.fillStyle='#08c'; x.fillRect(0,0,120,90); const ph=c.toDataURL('image/png'); c.width=100; c.height=30; c.getContext('2d').fillRect(0,0,100,30); const lg=c.toDataURL('image/png');
  T.DB().logos=[{id:'l1',name:'Marcauno',img:lg,src:'',upd:1}];
  s.products=[{id:'a',name:'Uno',brand:'Marcauno',photos:[ph],ps:30,ls:14},{id:'b',name:'Due',brand:'Marcauno',photos:[ph]},{id:'c',name:'Tre',brand:'',photos:[ph],ps:60}].map(o=>Object.assign({code:'',desc:'x',specs:'',link:'',tags:''},o));
  s.lines=s.products.map(o=>({d:o.name,u:'cad',q:1,p:10,s:0,pid:o.id})); s.show.prodotti=true; delete s.style.psU; delete s.style.lsU; T.touch(); T.renderAll(); T.showPanel('prodotti'); }); await W(500);
const box=()=>E(()=>({t:document.getElementById('p-sz').innerText,cards:document.querySelectorAll('#plist [data-pf="ps"]').length,lcards:document.querySelectorAll('#plist [data-pf="ls"]').length,hint:document.querySelectorAll('#plist .psu-h').length}));
let r=await box();
ok(/Grandezza di foto e loghi/.test(r.t)&&/Ora diverse: da 30% a 60%/.test(r.t),'il riquadro in alto dice com\'è adesso: «Ora diverse: da 30% a 60%»');
ok(r.cards===3,'in «Diversa per ogni scheda» ogni scheda ha il suo selettore');
await E(()=>document.querySelector('[data-psz="ps:u"]').click()); await W(300);
r=await box(); const u0=await E(()=>window.IECI_T.S().style.psU);
ok([30,45,60].includes(u0)&&r.cards===0&&r.hint>=3,'«Uguale per tutte»: parte da un valore già usato ('+u0+'%), spariscono i selettori delle schede');
await E(()=>{ const s=document.querySelector('[data-pszr="ps"]'); s.focus(); s.value='80'; s.dispatchEvent(new Event('input',{bubbles:true})); }); await W(100);
ok(await E(()=>document.querySelector('#p-sz .psz-v').textContent==='80%'&&document.activeElement===document.querySelector('[data-pszr="ps"]')),'trascinando: il numero cambia e il selettore resta in mano');
await E(()=>document.querySelector('[data-pszr="ps"]').dispatchEvent(new Event('change',{bubbles:true}))); await E(()=>window.IECI_T.renderDoc()); await W(700);
r=await E(()=>[...document.querySelectorAll('#doc .p-ph')].map(x=>x.style.width));
ok(r.length===3&&r.every(w=>w==='80%'),'nel preventivo tutte le foto a 80% ('+r.join(',')+')');
// prodotto aggiunto dopo
await E(()=>{ const T=window.IECI_T,s=T.S(); s.products.push({id:'d',name:'Quattro',brand:'',code:'',desc:'',specs:'',link:'',tags:'',photos:[s.products[0].photos[0]],ps:25}); s.lines.push({d:'Quattro',u:'cad',q:1,p:1,s:0,pid:'d'}); T.touch(); T.renderAll(); T.renderDoc(); }); await W(700);
r=await E(()=>[...document.querySelectorAll('#doc .p-ph')].map(x=>x.style.width));
ok(r.length===4&&r.every(w=>w==='80%'),'anche la scheda aggiunta dopo (con la sua grandezza 25%) va a 80%');
// loghi
await E(()=>document.querySelector('[data-psz="ls:u"]').click()); await W(300);
await E(()=>{ const s=document.querySelector('[data-pszr="ls"]'); s.value='40'; s.dispatchEvent(new Event('input',{bubbles:true})); s.dispatchEvent(new Event('change',{bubbles:true})); window.IECI_T.renderDoc(); }); await W(700);
r=await E(()=>({h:[...document.querySelectorAll('#doc .brand.lg img')].map(i=>i.style.height||getComputedStyle(i).height),ls:document.querySelectorAll('#plist [data-pf="ls"]').length}));
ok(r.h.length>=2&&r.h.every(h=>h==='40px'),'loghi tutti a 40 px nel preventivo ('+r.h.join(',')+')');
ok(r.ls===0,'nelle schede il selettore del logo lascia il posto alla riga');
// impostazione generale: resta aprendo un altro preventivo
const qid=await E(()=>{ const T=window.IECI_T,s=T.S(); const a=s.style.psU,l=s.style.lsU; delete s.style.psU; delete s.style.lsU; T.saveQuote(true); s.style.psU=a; s.style.lsU=l; T.touch(); return s.qid; });
await E(id=>{ document.getElementById('qb-new').click(); window.IECI_T.openQuote(id); },qid); await W(400);
ok(await E(()=>window.IECI_T.S().style.psU===80&&window.IECI_T.S().style.lsU===40),'riaprendo un preventivo salvato prima resta 80% / 40 px');
// Diversa per ogni scheda: ripartono tutte dal valore unico
await E(()=>window.IECI_T.showPanel('prodotti')); await W(200);
await E(()=>document.querySelector('[data-psz="ps:d"]').click()); await W(300);
r=await E(()=>({u:window.IECI_T.S().style.psU,ps:window.IECI_T.S().products.map(p=>p.ps),cards:[...document.querySelectorAll('#plist [data-pf="ps"]')].map(x=>x.value)}));
ok(!r.u&&r.ps.every(v=>v===80)&&r.cards.length===4&&r.cards.every(v=>v==='80'),'«Diversa per ogni scheda»: tornano i selettori, tutti da 80%');
ok(await E(()=>/Ora tutte a 80%/.test(document.getElementById('p-sz').innerText)),'il riquadro dice «Ora tutte a 80%»');
// «Usa questa grandezza per tutti i loghi» in una scheda = «uguale per tutti»
await E(()=>document.querySelector('[data-psz="ls:d"]').click()); await W(300);
await E(()=>{ document.querySelectorAll('#plist details.pe').forEach(d=>d.open=true); }); await W(200);
await E(()=>document.querySelector('#plist [data-act="lsall"]').click()); await W(300);
ok(await E(()=>window.IECI_T.S().style.lsU===40&&document.querySelector('[data-psz="ls:u"]').getAttribute('aria-pressed')==='true'),'«Usa questa grandezza per tutti i loghi» accende «Uguale per tutti»');
console.log(fail?'FAIL '+fail:'FAIL 0','ERR',JSON.stringify(errs));await b.close()})();
