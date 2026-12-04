// Lettura dei numeri come li scrive una persona: migliaia col punto, decimali con la virgola, simbolo dell'euro, spazi.
const A=require('./_amb.cjs');
let fail=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fail++;};
(async()=>{const b=await A.chromium.launch();
const p=await (await b.newContext()).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(A.SA);await p.waitForFunction(()=>window.IECI_T&&window.IECI_T.num,null,{timeout:30000});
const casi=[['1.250,50',1250.5],['€ 1.250',1250],['€ 1.250,00',1250],['1250.5',1250.5],['12,5 %',12.5],['1.250.000',1250000],['1,250.50',1250.5],['1.215',1.215],['0,045',0.045],['−5',-5],['',0],['abc',0],[135,135],['3',3],['1 250,00',1250]];
const r=await p.evaluate(c=>c.map(([s])=>window.IECI_T.num(s)),casi);
casi.forEach(([s,v],i)=>ok(Math.abs(r[i]-v)<1e-9,JSON.stringify(s)+' → '+r[i]+' (atteso '+v+')'));
console.log(fail?'FAIL '+fail:'FAIL 0','ERR',JSON.stringify(errs));await b.close()})();
