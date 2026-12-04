// Tipo «Sicurezza», comandi: Su/Giù restano nell'impianto; trascinando (o con le frecce sulla maniglia) una voce in un
// altro impianto, passa a quell'impianto; menu «Impianto» della voce e caselle della scheda prodotto sempre uguali;
// immagine/logo per tipo di impianto nel preventivo; con «stesso ordine delle voci» le schede non si spostano a mano.
const A=require('./_amb.cjs');
let fail=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fail++;};
function png(c){ const zlib=require('zlib'); const w=40,h=30, raw=Buffer.alloc((w*3+1)*h); for(let y=0;y<h;y++){ raw[y*(w*3+1)]=0; for(let x=0;x<w;x++){ const o=y*(w*3+1)+1+x*3; raw[o]=c[0]; raw[o+1]=c[1]; raw[o+2]=c[2]; } }
  const crc=b=>{ let c2=~0; for(const x of b){ c2^=x; for(let k=0;k<8;k++) c2=(c2>>>1)^(0xEDB88320&-(c2&1)); } return (~c2)>>>0; };
  const ch=(t,d)=>{ const l=Buffer.alloc(4); l.writeUInt32BE(d.length); const td=Buffer.concat([Buffer.from(t),d]); const cr=Buffer.alloc(4); cr.writeUInt32BE(crc(td)); return Buffer.concat([l,td,cr]); };
  const ih=Buffer.alloc(13); ih.writeUInt32BE(w,0); ih.writeUInt32BE(h,4); ih[8]=8; ih[9]=2;
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',ih),ch('IDAT',zlib.deflateSync(raw)),ch('IEND',Buffer.alloc(0))]); }
(async()=>{const b=await A.chromium.launch();
const p=await (await b.newContext({viewport:{width:420,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.goto(A.SA);await p.waitForFunction(()=>window.IECI_T&&window.IECI_T.S,null,{timeout:30000});await p.waitForTimeout(800);
const S=(f,a)=>p.evaluate(f,a);
await S(()=>document.querySelector('[data-m="sic"]').click()); await p.waitForTimeout(400);
await S(()=>{ const T=window.IECI_T,s=T.S(), R=s.rooms; s.products=[]; s.style.prodOrd=false;
  s.lines=[{d:'Telecamera A',u:'cad',q:1,p:100,s:0,r:R[0].id},{d:'Sensore B',u:'cad',q:1,p:50,s:0,r:R[1].id},{d:'Telecamera C',u:'cad',q:1,p:120,s:0,r:R[0].id},{d:'Lettore D',u:'cad',q:1,p:150,s:0,r:R[2].id},{d:'Sirena E',u:'cad',q:1,p:80,s:0,r:R[1].id}];
  T.touch(); T.renderAll(); T.showPanel('prev'); }); await p.waitForTimeout(400);
const ordine=()=>S(()=>[...document.querySelectorAll('#lines .line')].map(r=>window.IECI_T.S().lines[+r.getAttribute('data-i')].d.split(' ')[1]).join(''));
const impDi=d=>S(d=>{ const s=window.IECI_T.S(), l=s.lines.find(x=>x.d===d); return (s.rooms.find(r=>r.id===l.r)||{}).name||'comuni'; },d);
ok(await ordine()==='ACBEDE'.slice(0,0)+'ACBED','sullo schermo, per impianto: A C (video) · B E (allarme) · D (accessi)');
const bott=async(d,sel)=>{ const i=await S(d=>window.IECI_T.S().lines.findIndex(x=>x.d===d),d); await S(i=>{ const det=document.querySelector('#lines .line[data-i="'+i+'"] .lmore'); if(det) det.open=true; },i); await p.waitForTimeout(150); return S(([i,sel])=>{ const b=document.querySelector('#lines .line[data-i="'+i+'"] '+sel); if(!b) return 'manca'; if(b.disabled) return 'spento'; b.click(); return 'ok'; },[i,sel]); };
ok(await bott('Telecamera A','[data-lup]')==='spento','«Su» spento sulla prima voce dell\'impianto');
ok(await bott('Telecamera C','[data-lup]')==='ok'&&await ordine()==='CABED','«Su» su Telecamera C: sale sopra A, resta in Videosorveglianza');
ok(await bott('Telecamera A','[data-ldn]')==='spento','«Giù» spento sull\'ultima voce dell\'impianto (non salta nell\'allarme)');
ok(await bott('Sirena E','[data-lup]')==='ok'&&await ordine()==='CAEBD','«Su» su Sirena E: sale sopra Sensore B, dentro l\'allarme');
// frecce sulla maniglia (come il trascinamento): Telecamera A giù → finisce nell'impianto Allarme
const grip=async(d,k)=>{ const i=await S(d=>window.IECI_T.S().lines.findIndex(x=>x.d===d),d); await p.focus('#lines .line[data-i="'+i+'"] .grip'); await p.keyboard.press(k); await p.waitForTimeout(300); };
await grip('Telecamera A','ArrowDown');
ok(await ordine()==='CAEBD'&&await impDi('Telecamera A')==='Allarme antintrusione','trascinata giù oltre il bordo: diventa la prima voce dell\'Allarme e passa a quell\'impianto');
await grip('Telecamera A','ArrowUp');
ok(await ordine()==='CAEBD'&&await impDi('Telecamera A')==='Videosorveglianza','e riportata su torna l\'ultima di Videosorveglianza');
// scheda prodotto ↔ menu della voce
await S(()=>{ const T=window.IECI_T,s=T.S(); s.products=[{id:'pa',name:'Telecamera A',brand:'',code:'',desc:'x',specs:'',link:'',tags:'',photos:[]},{id:'pz',name:'Cartello videosorveglianza',brand:'',code:'',desc:'x',specs:'',link:'',tags:'',photos:[]}]; s.lines.find(x=>x.d==='Telecamera A').pid='pa'; T.touch(); T.renderAll(); T.showPanel('prodotti'); }); await p.waitForTimeout(400);
const caselle=n=>S(n=>{ const i=window.IECI_T.S().products.findIndex(x=>x.name===n); return [...document.querySelectorAll('[data-pimp^="'+i+':"]')].filter(x=>x.checked).map(x=>x.closest('label').textContent.trim()).join('|'); },n);
ok(await caselle('Telecamera A')==='Videosorveglianza','scheda «Telecamera A»: spuntato «Videosorveglianza» (come la sua voce)');
await S(()=>{ window.IECI_T.showPanel('prev'); }); await p.waitForTimeout(200);
const ia=await S(()=>window.IECI_T.S().lines.findIndex(x=>x.d==='Telecamera A')); await A.mostra(p,'#lines .line[data-i="'+ia+'"] select[data-f="r"]');
const accId=await S(()=>window.IECI_T.S().rooms[2].id); await p.selectOption('#lines .line[data-i="'+ia+'"] select[data-f="r"]',accId); await p.waitForTimeout(400);
await S(()=>window.IECI_T.showPanel('prodotti')); await p.waitForTimeout(300);
ok(await caselle('Telecamera A')==='Controllo accessi','cambiato il menu della voce in «Controllo accessi»: nella scheda la spunta passa lì');
const pi=await S(()=>window.IECI_T.S().products.findIndex(x=>x.name==='Telecamera A')); const all=await S(()=>window.IECI_T.S().rooms[1].id);
await A.mostra(p,'[data-pimp="'+pi+':'+all+'"]'); await p.click('[data-pimp="'+pi+':'+all+'"]'); await p.waitForTimeout(400);
ok(await caselle('Telecamera A')==='Allarme antintrusione'&&await impDi('Telecamera A')==='Allarme antintrusione','spuntato «Allarme» nella scheda: anche la voce passa all\'allarme');
ok(await S(i=>{ const b=document.querySelector('[data-pimp="'+i+':'+window.IECI_T.S().rooms[1].id+'"]'); b.click(); return b.checked; },pi),'togliendo la spunta all\'unico impianto resta spuntato (si sceglie toccandone un altro)');
// prodotto senza voce: va nell'impianto scelto nella sezione Prodotti
const pz=await S(()=>window.IECI_T.S().products.findIndex(x=>x.id==='pz')); const vid=await S(()=>window.IECI_T.S().rooms[0].id);
await A.mostra(p,'[data-pimp="'+pz+':'+vid+'"]'); await p.click('[data-pimp="'+pz+':'+vid+'"]'); await p.waitForTimeout(400);
await S(()=>window.IECI_T.renderDoc()); await p.waitForTimeout(500);
ok(await S(()=>{ const h=[...document.querySelectorAll('#doc .pgrp')].find(x=>/Videosorveglianza/.test(x.textContent)); let x=h&&h.nextElementSibling, n=[]; while(x&&!x.matches('.pgrp,.impr')){ x.querySelectorAll&&x.matches('.prod')&&n.push(x.querySelector('h3').textContent); x=x.nextElementSibling; } return n.includes('Cartello videosorveglianza'); }),'prodotto senza voce messo in «Videosorveglianza»: nel preventivo compare sotto quell\'impianto');
// immagine per tipo di impianto
await S(()=>window.IECI_T.showPanel('prev')); await S(()=>{ document.querySelector('#rooms [data-room]').click(); }); await p.waitForTimeout(300);
await p.setInputFiles('#rm-img',[{name:'logo.png',mimeType:'image/png',buffer:png([200,30,30])}]); await p.waitForTimeout(900);
ok(await S(()=>/^data:image/.test((window.IECI_T.S().style.impImg||{}).vid||'')),'logo per «Videosorveglianza» salvato');
await S(()=>window.IECI_T.renderDoc()); await p.waitForTimeout(500);
ok(await S(()=>!!document.querySelector('#doc .pgrp img.imgi')&&!!document.querySelector('#doc .imps img.imgi')&&!!document.querySelector('#doc tr.rmh img.imgi')&&!!document.querySelector('#rooms .rchip img.imgi')),'il logo compare nel preventivo: intestazione dell\'impianto, quadro iniziale, tabella prezzi, e nel pulsante dell\'impianto');
await S(()=>document.querySelector('#rooms [data-rmact="imgx"]').click()); await p.waitForTimeout(300);
ok(await S(()=>!(window.IECI_T.S().style.impImg||{}).vid),'«Togli»: torna il disegno');
// impianti: ◀ ▶ cambiano l'ordine anche nel preventivo
await S(()=>window.IECI_T.showPanel('prev')); await S(()=>{ [...document.querySelectorAll('#rooms [data-room]')].find(x=>/Controllo/.test(x.textContent)).click(); }); await p.waitForTimeout(200);
await S(()=>document.querySelector('#rooms [data-rmact="left"]').click()); await p.waitForTimeout(300);
await S(()=>window.IECI_T.renderDoc()); await p.waitForTimeout(500);
ok(await S(()=>window.IECI_T.S().rooms.map(r=>r.name.split(' ')[0]).join('|')==='Videosorveglianza|Controllo|Allarme'&&[...document.querySelectorAll('#doc tr.rmh b')].map(b=>b.textContent.split(' ')[0]).slice(0,3).join('|')==='Videosorveglianza|Controllo|Allarme'),'◀ sul Controllo accessi: passa prima dell\'Allarme, anche nel preventivo');
// stesso ordine delle voci: le schede non si spostano a mano
await S(()=>{ const T=window.IECI_T; T.S().style.prodOrd=true; T.touch(); T.renderAll(); T.showPanel('prodotti'); }); await p.waitForTimeout(400);
ok(await S(()=>!document.querySelector('#plist .grip')&&!document.querySelector('#plist [data-act="up"]')),'con «stesso ordine delle voci» niente maniglie e frecce sulle schede');
console.log(fail?'FAIL '+fail:'FAIL 0','ERR',JSON.stringify(errs));await b.close()})();
