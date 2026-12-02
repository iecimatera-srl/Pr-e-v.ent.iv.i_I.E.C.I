// «Schede nello stesso ordine delle voci del preventivo»: le schede prodotto (nel preventivo e nel pannello) seguono
// l'ordine delle voci; spostando una voce, la sua scheda si sposta con lei. Senza voce: in fondo.
const A=require('./_amb.cjs');
let fail=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fail++;};
(async()=>{const b=await A.chromium.launch();
const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(A.SA);await p.waitForFunction(()=>window.IECI_T&&window.IECI_T.S,null,{timeout:30000});await p.waitForTimeout(800);
const S=(f,a)=>p.evaluate(f,a);
await S(()=>{ const T=window.IECI_T, s=T.S(); s.model='dom'; s.style.prodOrd=false; s.style.prodLayout='flow';
  s.products=['Alfa','Beta','Gamma','Senza voce'].map((n,i)=>({id:'q'+i,name:n,brand:'',code:'',desc:'Scheda '+n,specs:'',link:'',tags:'',photos:[]}));
  s.lines=[{d:'Gamma',u:'cad',q:1,p:10,s:0,pid:'q2'},{d:'Alfa',u:'cad',q:1,p:10,s:0,pid:'q0'},{d:'Posa in opera',u:'h',q:2,p:30,s:0},{d:'Beta',u:'cad',q:1,p:10,s:0,pid:'q1'}];
  T.touch(); T.renderAll(); });
const doc=async()=>{ await S(()=>window.IECI_T.renderDoc()); await p.waitForTimeout(500); return S(()=>[...document.querySelectorAll('#doc .prod h3')].map(h=>h.textContent).join(',')); };
ok(await doc()==='Alfa,Beta,Gamma,Senza voce','senza l\'opzione: le schede restano nel loro ordine');
await S(()=>window.IECI_T.showPanel('prodotti')); await p.waitForTimeout(300);
await A.mostra(p,'#p-ord'); await p.click('#p-ord'); await p.waitForTimeout(500);
ok(await doc()==='Gamma,Alfa,Beta,Senza voce','con «stesso ordine delle voci»: Gamma, Alfa, Beta come le voci (quella senza voce in fondo)');
ok(await S(()=>window.IECI_T.S().products.map(x=>x.name).join(','))==='Gamma,Alfa,Beta,Senza voce','anche nel pannello Prodotti le schede sono in quell\'ordine');
// sposto la voce Beta in cima
await S(()=>{ const T=window.IECI_T, s=T.S(); const l=s.lines.splice(3,1)[0]; s.lines.unshift(l); T.touch(); T.renderAll(); }); await p.waitForTimeout(400);
ok(await doc()==='Beta,Gamma,Alfa,Senza voce','spostata la voce Beta in cima: la sua scheda va in cima');
ok(await S(()=>window.IECI_T.S().products.map(x=>x.name).join(','))==='Beta,Gamma,Alfa,Senza voce','…anche nel pannello');
console.log(fail?'FAIL '+fail:'FAIL 0','ERR',JSON.stringify(errs));await b.close()})();
