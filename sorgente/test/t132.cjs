// Immagini salvate una volta sola nella memoria del dispositivo (21b): un archivio scritto dalla versione di prima
// (logo ripetuto in ogni preventivo) si apre uguale, al primo salvataggio diventa leggero, si riapre con tutte le immagini;
// copie di sicurezza e sincronizzazione continuano a contenere le immagini vere; le immagini non più usate si tolgono.
const A=require('./_amb.cjs');
let fail=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fail++;};
(async()=>{const b=await A.chromium.launch();
const ctx=await b.newContext({viewport:{width:1200,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept().catch(()=>{}));
const pronto=async()=>{ await p.waitForFunction(()=>window.IECI_T&&window.IECI_T.db&&window.IECI_T.S,null,{timeout:30000}); await p.waitForTimeout(1500); };
const idb=(f,a)=>p.evaluate(f,a);
const leggiIdb=()=>idb(()=>new Promise(r=>{const o=indexedDB.open('preventivi-ieci',1);o.onsuccess=()=>{const st=o.result.transaction('kv').objectStore('kv');const k=st.getAllKeys();k.onsuccess=()=>{const out={keys:k.result.map(String),val:{}};let n=k.result.length;if(!n)return r(out);k.result.forEach(key=>{const g=st.get(key);g.onsuccess=()=>{out.val[key]=g.result;if(--n===0)r(out);};});};};}));
await p.goto(A.SA);await pronto();
// 1) archivio «come prima»: 40 preventivi, ognuno con il logo intero dentro, e un logo di marca nella libreria
// una foto vera (rumore colorato, ~100 KB) come quelle dei prodotti
const FOTO=await idb(()=>{const c=document.createElement('canvas');c.width=c.height=360;const x=c.getContext('2d');const d=x.createImageData(360,360);for(let i=0;i<d.data.length;i++)d.data[i]=(i*7919)%251;x.putImageData(d,0,0);return c.toDataURL('image/jpeg',0.9);});
ok(FOTO.length>30000,'foto di prova: '+Math.round(FOTO.length/1000)+' KB');
await idb(FOTO=>{ const T=window.IECI_T, S=T.S(), DB=T.db();
  const d=JSON.parse(JSON.stringify(S)); delete d.cat; 
  const qs=[]; for(let i=0;i<40;i++){ const x=JSON.parse(JSON.stringify(d)); x.client.name='Cliente '+i; qs.push({id:'q'+i,num:'2026/'+(i+1),st:'bozza',name:'Cliente '+i,client:'Cliente '+i,tot:100+i,upd:Date.now()-i*1000,data:x}); }
  const vecchio=JSON.parse(JSON.stringify(DB)); vecchio.quotes=qs; vecchio.logos=[{id:'l1',name:'Hikvision',img:FOTO,src:'',upd:Date.now()}];
  return new Promise(r=>{const o=indexedDB.open('preventivi-ieci',1);o.onsuccess=()=>{const tx=o.result.transaction('kv','readwrite');tx.objectStore('kv').put(vecchio,'preventivi-db-v1');tx.oncomplete=r;};});
},FOTO);
await p.reload();await pronto();
let r=await idb(()=>{const D=window.IECI_T.db();return {n:D.quotes.length,logo:D.quotes.every(q=>String(q.data.style.logo).indexOf('data:image/')===0),foto:String((D.logos[0]||{}).img).indexOf('data:image/jpeg')===0,una:D.quotes.every(q=>q.data.style.logo===D.quotes[0].data.style.logo)};});
ok(r.n===40&&r.logo&&r.foto,'archivio della versione di prima: 40 preventivi con il logo, logo di marca in libreria ('+JSON.stringify(r)+')');
// 2) un salvataggio dell'archivio lo scrive leggero
await idb(()=>{ const D=window.IECI_T.db(); D.quotes[0].name='Cliente 0 bis'; });
await p.evaluate(()=>{const e=document.getElementById('q-save');let d=e.closest('details');while(d){d.open=true;d=d.parentElement.closest('details');}e.click();});
await p.waitForTimeout(2500);
let m=await leggiIdb(); const dbs=JSON.stringify(m.val['preventivi-db-v1']); const imgs=m.keys.filter(k=>k.startsWith('img:'));
ok(dbs.length<600000,'archivio salvato leggero: '+(dbs.length/1e6).toFixed(2)+' MB invece di ~'+(40*0.77).toFixed(0)+' MB');
ok(dbs.indexOf('idbf:')>=0&&dbs.indexOf('data:image/png;base64')<0,'nell\'archivio salvato restano i riferimenti, non le immagini');
ok(imgs.length>=2&&imgs.every(k=>typeof m.val[k]==='string'&&m.val[k].indexOf('data:image/')===0),'logo dell\'intestazione e logo di marca salvati una volta sola ('+imgs.length+' immagini)');
ok(JSON.stringify(m.val['preventivi-elettrici-v2']).indexOf('idbf:')>=0,'anche il preventivo aperto è salvato leggero');
// 3) in memoria, nelle copie e nella sincronizzazione le immagini restano quelle vere
r=await idb(()=>{const T=window.IECI_T,D=T.db();const pl=JSON.stringify(T.payload());return {mem:D.quotes.every(q=>q.data.style.logo.indexOf('data:image/')===0),pl:pl.indexOf('idbf:')<0&&pl.indexOf('data:image/png;base64')>=0,s:T.S().style.logo.indexOf('data:image/')===0};});
ok(r.mem&&r.s,'in memoria preventivi e preventivo aperto hanno le immagini vere');
ok(r.pl,'copia di sicurezza / sincronizzazione: immagini vere, nessun riferimento interno');
// sincronizzazione GitHub: la copia leggera fatta senza riscrivere le foto è identica a quella di prima
r=await idb(()=>{const T=window.IECI_T,pl=T.payload();const vecchia=JSON.parse(JSON.stringify(pl));const trV=T.ghfEstrai(vecchia);const n=T.ghfCopiaLeggera(pl);return {uguale:JSON.stringify(vecchia)===JSON.stringify(n.o),foto:Object.keys(trV).sort().join()===Object.keys(n.tr).sort().join(),nf:Object.keys(n.tr).length};});
ok(r.uguale&&r.foto&&r.nf>=2,'sincronizzazione GitHub: copia leggera identica a quella di prima ('+r.nf+' foto come file a parte)');
// 4) riapertura: tutto torna com'era, e una sola stringa per immagine
await p.reload();await pronto();
r=await idb(()=>{const D=window.IECI_T.db();return {n:D.quotes.length,logo:D.quotes.every(q=>String(q.data.style.logo).indexOf('data:image/png')===0),una:D.quotes.every(q=>q.data.style.logo===D.quotes[0].data.style.logo),foto:String((D.logos[0]||{}).img).indexOf('data:image/jpeg')===0&&D.logos[0].img.length>30000,nome:D.quotes[0].name,s:window.IECI_T.S().style.logo.indexOf('data:image/')===0,img:document.querySelector('#doc img')&&document.querySelector('#doc img').src.slice(0,11)};});
ok(r.n>=40&&r.logo&&r.foto&&r.s,'riaperto: 40 preventivi con il logo, logo di marca, preventivo aperto con il logo ('+JSON.stringify(r)+')');
ok(r.nome==='Cliente 0 bis','la modifica salvata c\'è');
// 5) pulizia: un'immagine che nessuno usa più se ne va, quelle usate restano
await idb(()=>new Promise(r=>{const o=indexedDB.open('preventivi-ieci',1);o.onsuccess=()=>{const tx=o.result.transaction('kv','readwrite');tx.objectStore('kv').put('data:image/png;base64,orfana','img:orfana');tx.oncomplete=r;};}));
await p.reload();await pronto();
await idb(()=>{ window.IECI_T.db().quotes[1].name='Cliente 1 bis'; });
await p.evaluate(()=>{const e=document.getElementById('q-save');let d=e.closest('details');while(d){d.open=true;d=d.parentElement.closest('details');}e.click();});
await p.waitForTimeout(8000);
m=await leggiIdb(); const dopo=m.keys.filter(k=>k.startsWith('img:'));
ok(dopo.indexOf('img:orfana')<0,'l\'immagine non usata è stata tolta');
ok(imgs.every(k=>dopo.indexOf(k)>=0),'le immagini usate sono rimaste');
await p.reload();await pronto();
r=await idb(()=>{const D=window.IECI_T.db();return D.quotes.every(q=>q.data.style.logo.indexOf('data:image/png')===0)&&D.logos[0].img.indexOf('data:image/jpeg')===0;});
ok(r,'dopo la pulizia tutto si riapre con le immagini');
// 6) chiudendo l'app subito dopo una modifica all'archivio, la modifica non si perde
await idb(()=>{const e=document.getElementById('k-name');e.value='Cliente veloce';e.dispatchEvent(new Event('input',{bubbles:true}));}); await p.waitForTimeout(300);
await p.evaluate(()=>{const e=document.getElementById('q-save');let d=e.closest('details');while(d){d.open=true;d=d.parentElement.closest('details');}e.click();});
// l'app va in secondo piano subito (il telefono la mette da parte o la chiude): la scrittura parte subito, senza aspettare
await p.evaluate(()=>{ Object.defineProperty(document,'hidden',{value:true,configurable:true}); Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true}); document.dispatchEvent(new Event('visibilitychange')); });
await p.waitForTimeout(120);
const salvato=await idb(()=>new Promise(r=>{const o=indexedDB.open('preventivi-ieci',1);o.onsuccess=()=>{const g=o.result.transaction('kv').objectStore('kv').get('preventivi-db-v1');g.onsuccess=()=>r(JSON.stringify(g.result).indexOf('Cliente veloce')>=0);};}));
ok(salvato,'modifica all\'archivio scritta subito quando l\'app va in secondo piano');
console.log(fail?'FAIL '+fail:'FAIL 0','ERR',JSON.stringify(errs));await b.close();process.exit(fail?1:0)})();
