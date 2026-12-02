// Prodotti per pagina: scelta anche nella scheda Prodotti (automatico, 1, 2, 3, 4). Le schede non si tagliano mai tra
// due pagine; con un numero fisso, se non ci stanno, si rimpiccioliscono e restano in quella pagina.
const A=require('./_amb.cjs');
let fail=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fail++;};
(async()=>{const b=await A.chromium.launch();
const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(A.SA);await p.waitForFunction(()=>window.IECI_T&&window.IECI_T.S,null,{timeout:30000});await p.waitForTimeout(800);
const S=(f,a)=>p.evaluate(f,a);
// 7 prodotti con foto alte e testi lunghi (schede alte)
await S(()=>{ const T=window.IECI_T, s=T.S(); const c=document.createElement('canvas'); c.width=300; c.height=520; const x=c.getContext('2d'); x.fillStyle='#357'; x.fillRect(0,0,300,520); const f=c.toDataURL('image/jpeg',.8);
  s.products=[]; for(let i=1;i<=7;i++) s.products.push({id:'pp'+i,name:'Prodotto '+i,brand:'Vimar',code:'C'+i,desc:'Descrizione lunga del prodotto numero '+i+'. '.repeat(1)+'Adatto a impianti civili, montaggio semplice, garanzia del costruttore. '.repeat(4),specs:'Tensione: 230 V\nPotenza: 10 W\nGrado IP: 44\nColore: bianco\nDimensioni: 10x10 cm',link:'',tags:'casa, sicurezza',photos:[f,f,f],ps:60});
  s.style.showProdotti=true; T.touch(); T.renderAll(); });
const misura=async()=>{ await S(()=>{ document.getElementById('doc').classList.add('cattura'); }); await p.waitForTimeout(800); await S(()=>window.IECI_T.impagina()); await p.waitForTimeout(300); return S(()=>{ const pages=[...document.querySelectorAll('#doc .page')].filter(pg=>pg.querySelector('.prod')); const s0=pages[0]?pages[0].getBoundingClientRect().width/794:1;
  return {pagine:pages.map(pg=>({n:pg.querySelectorAll('.prod').length,h:Math.round(pg.getBoundingClientRect().height/s0),z:(pg.querySelector('.pfit')||{style:{}}).style.zoom||''})), schede:document.querySelectorAll('#doc .prod').length, nomi:[...document.querySelectorAll('#doc .prod h3')].map(h=>h.textContent)}; }); };
const layout=async v=>{ await S(()=>window.IECI_T.showPanel('prodotti')); await A.mostra(p,'#p-playout'); await p.selectOption('#p-playout',v); await p.waitForTimeout(500); await S(()=>document.getElementById('doc').classList.remove('cattura')); await S(()=>window.IECI_T.renderDoc()); await p.waitForTimeout(1500); return misura(); };
ok(await S(()=>!!document.getElementById('p-playout')),'nella scheda Prodotti c\'è «Prodotti per pagina nel preventivo»');
let m=await layout('flow'); console.log('     automatico: '+JSON.stringify(m.pagine));
ok(m.schede===7&&new Set(m.nomi).size===7,'automatico: 7 schede intere, nessuna tagliata in due ('+m.schede+' pezzi)');
ok(m.pagine.every(x=>x.h<=1124),'automatico: nessuna pagina più lunga di un A4');
for(const [v,n] of [['one',1],['two',2],['three',3],['four',4]]){
  m=await layout(v); console.log('     '+n+' per pagina: '+JSON.stringify(m.pagine));
  ok(m.schede===7&&m.pagine.every(x=>x.n<=n)&&m.pagine.filter(x=>x.n===n).length===Math.floor(7/n)&&m.pagine.every(x=>x.h<=1124),n+' per pagina: ogni pagina ha al massimo '+n+' schede intere, tutte dentro l\'A4');
}
ok(await S(()=>window.IECI_T.S().style.prodLayout==='four'&&document.getElementById('s-playout').value==='four'),'la scelta è la stessa anche in «Disposizione delle pagine»');
console.log(fail?'FAIL '+fail:'FAIL 0','ERR',JSON.stringify(errs));await b.close()})();
