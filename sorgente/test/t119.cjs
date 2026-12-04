// Più impianti in un preventivo: tipo «Sicurezza» (videosorveglianza + allarme + controllo accessi) e «Più impianti» negli
// altri tipi. Voci divise per impianto con il loro totale; Prodotti divisi per impianto con intestazione e totale; in cima il
// quadro degli impianti, in fondo il riepilogo con il totale generale (anche con «+ IVA»).
const A=require('./_amb.cjs');
let fail=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fail++;};
(async()=>{const b=await A.chromium.launch();
const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.goto(A.SA);await p.waitForFunction(()=>window.IECI_T&&window.IECI_T.S,null,{timeout:30000});await p.waitForTimeout(800);
const S=(f,a)=>p.evaluate(f,a);
await S(()=>document.querySelector('[data-m="sic"]').click()); await p.waitForTimeout(500);
let st=await S(()=>{ const s=window.IECI_T.S(); return {r:s.rooms.map(r=>r.name),c:(s.cat.sic||[]).length,acc:(s.cat.sic||[]).filter(i=>i[3]==='Controllo accessi').length}; });
ok(st.r.join('|')==='Videosorveglianza|Allarme antintrusione|Controllo accessi','tipo «Sicurezza»: i tre impianti già pronti ('+st.r.join(', ')+')');
ok(st.acc>=8,'listino con le voci del controllo accessi ('+st.acc+') oltre a telecamere e allarme ('+st.c+' voci)');
await S(()=>{ const T=window.IECI_T,s=T.S(); s.lines=[]; s.products=[]; s.style.showProdotti=true; T.touch(); T.renderAll(); T.showPanel('prev'); }); await p.waitForTimeout(300);
const scegli=r=>S(r=>{ const b=[...document.querySelectorAll('#rooms [data-room]')].find(x=>x.textContent.includes(r)); b.click(); },r);
const piu=n=>S(n=>{ const row=[...document.querySelectorAll('#cat .crow')].find(r=>r.querySelector('.d').textContent===n); row.querySelector('[data-add]').click(); },n);
await scegli('Videosorveglianza'); await p.waitForTimeout(200);
ok(await S(()=>![...document.querySelectorAll('#cat .crow .d')].some(d=>/Sensore volumetrico|Lettore di prossimità/.test(d.textContent))),'scelto «Videosorveglianza»: il listino mostra le sue voci (e quelle comuni), non quelle di allarme e accessi');
for(const n of ['Telecamera IP 4 MP bullet PoE','NVR 8 canali 4K']) { await piu(n); await p.waitForTimeout(150); }
await scegli('Allarme'); await p.waitForTimeout(200); await piu('Centrale di allarme ibrida filare / radio'); await p.waitForTimeout(150); await piu('Sensore volumetrico PIR'); await p.waitForTimeout(150);
await scegli('Controllo accessi'); await p.waitForTimeout(200); await piu('Lettore di prossimità RFID / badge'); await p.waitForTimeout(150);
await scegli('Voci comuni'); await p.waitForTimeout(200); await piu('Programmazione, collaudo e formazione al cliente'); await p.waitForTimeout(300);
st=await S(()=>{ const s=window.IECI_T.S(); return s.lines.map(l=>((s.rooms.find(r=>r.id===l.r)||{}).name||'comuni')); });
ok(st.join('|')==='Videosorveglianza|Videosorveglianza|Allarme antintrusione|Allarme antintrusione|Controllo accessi|comuni','ogni voce va nel suo impianto');
// dal «tutte le voci» una voce d'allarme mentre è scelto Videosorveglianza va comunque nell'Allarme
await scegli('Videosorveglianza'); await S(()=>document.getElementById('cat-f').click()); await p.waitForTimeout(200); await piu('Sirena interna'); await p.waitForTimeout(200);
ok(await S(()=>{ const s=window.IECI_T.S(), l=s.lines.find(x=>x.d==='Sirena interna'); return (s.rooms.find(r=>r.id===l.r)||{}).name==='Allarme antintrusione'; }),'una voce dell\'allarme aggiunta da «tutte le voci» va da sola nell\'impianto Allarme');
await S(()=>{ const s=window.IECI_T.S(); s.products.forEach(x=>{ x.on=true; }); window.IECI_T.touch(); window.IECI_T.renderDoc(); }); await p.waitForTimeout(800);
const d=await S(()=>{ const q=s=>[...document.querySelectorAll(s)].map(x=>x.innerText.replace(/\s+/g,' ')); return {rmh:q('#doc tr.rmh'),strip:q('#doc .imps .pcmp-c'),head:q('#doc .pgrp'),gen:q('#doc .impg'),riep:q('#doc .impr'),T:window.IECI_T.S()}; });
console.log('     '+JSON.stringify(d.rmh)); console.log('     '+JSON.stringify(d.head));
ok(d.rmh.length===4&&/VIDEOSORVEGLIANZA.*totale impianto 425,00 €/.test(d.rmh[0])&&/ALLARME.*totale impianto 495,00 €/.test(d.rmh[1])&&/CONTROLLO ACCESSI.*150,00 €/.test(d.rmh[2]),'nel prezzo: voci divise per impianto, con il totale di ognuno');
ok(d.strip.length===3&&/Videosorveglianza.*425,00/.test(d.strip[0])&&/Allarme.*495,00/.test(d.strip[1])&&/Controllo accessi.*150,00/.test(d.strip[2]),'Prodotti: in cima il quadro dei 3 impianti con il loro totale');
ok(d.head.length===3&&/IMPIANTO 1.*Videosorveglianza.*2 prodotti.*TOTALE IMPIANTO 425,00/i.test(d.head[0])&&/Controllo accessi/.test(d.head[2]),'Prodotti: ogni impianto con la sua intestazione, i suoi prodotti e il suo totale');
ok(/Riepilogo degli impianti.*Videosorveglianza 425,00.*Allarme antintrusione 495,00.*Controllo accessi 150,00.*Voci comuni 180,00.*Totale lavori 1\.250,00.*IVA 22% 275,00.*TOTALE GENERALE.*1\.525,00 €/i.test(d.riep[0]||''),'in fondo: riepilogo per impianto e totale generale 1.525,00 €');
ok(d.gen.length>=2&&/TOTALE GENERALE.*1\.525,00/i.test(d.gen[0]),'il totale generale anche in cima, sotto il quadro degli impianti');
ok(await S(()=>{ const ps=[...document.querySelectorAll('#doc .pgrp')]; const cards=ps.map(h=>{ let n=0,x=h.nextElementSibling; while(x&&!x.matches('.pgrp,.impr')){ if(x.matches('.prod')) n++; if(x.matches('.pfit')) n+=x.querySelectorAll('.prod').length; x=x.nextElementSibling; } return n; }); return cards.join(',')==='2,3,1'||cards.join(',')==='2,3,1'; }),'i prodotti stanno sotto il loro impianto (2 · 3 · 1)');
// «+ IVA, senza cifre»
await S(()=>{ window.IECI_T.S().meta.ivaX=true; window.IECI_T.touch(); window.IECI_T.renderDoc(); }); await p.waitForTimeout(500);
ok(/TOTALE GENERALE.*1\.250,00 € \+ IVA/i.test(await S(()=>[...document.querySelectorAll('#doc .impr')].pop().innerText.replace(/\s+/g,' '))),'con «+ IVA, senza cifre»: totale generale «1.250,00 € + IVA»');
await S(()=>{ window.IECI_T.S().meta.ivaX=false; window.IECI_T.touch(); });
// testo del preventivo
ok(/VIDEOSORVEGLIANZA \(425,00 €\)/.test(await S(()=>window.IECI_T.plainText())),'nel testo del preventivo: le voci divise per impianto');
// «Più impianti» in un altro tipo
await S(()=>document.querySelector('[data-m="aut"]').click()); await p.waitForTimeout(400);
await S(()=>{ const T=window.IECI_T,s=T.S(); s.lines=[{d:'Motore cancello scorrevole',u:'cad',q:1,p:600,s:0},{d:'Fotocellule',u:'coppia',q:1,p:90,s:0}]; T.touch(); T.renderAll(); T.showPanel('prev'); }); await p.waitForTimeout(300);
ok(await S(()=>!document.getElementById('imp-tg-row').hidden&&document.getElementById('acc-rooms').hidden),'negli altri tipi c\'è l\'interruttore «Più impianti» (spento)');
await A.mostra(p,'#imp-tg'); await p.click('#imp-tg'); await p.waitForTimeout(400);
st=await S(()=>{ const s=window.IECI_T.S(); return {r:s.rooms.map(r=>r.name),l:s.lines.map(l=>(s.rooms.find(r=>r.id===l.r)||{}).name||'comuni'),box:!document.getElementById('acc-rooms').hidden}; });
ok(st.box&&st.r.join()==='Automazioni'&&st.l.every(x=>x==='Automazioni'),'acceso: le voci che c\'erano vanno nel primo impianto «Automazioni»');
await S(()=>document.querySelector('#rooms [data-addroom="vci"]').click()); await p.waitForTimeout(300);
await S(()=>{ const T=window.IECI_T,s=T.S(); s.lines.push({d:'Videocitofono monofamiliare',u:'cad',q:1,p:350,s:0,r:s.curRoom}); T.touch(); T.renderAll(); T.renderDoc(); }); await p.waitForTimeout(600);
const rr=await S(()=>[...document.querySelectorAll('#doc tr.rmh')].map(x=>x.innerText.replace(/\s+/g,' ')));
ok(rr.length===2&&/AUTOMAZIONI.*690,00/.test(rr[0])&&/VIDEOCITOFONIA.*350,00/.test(rr[1]),'automazioni + videocitofonia: due impianti con il loro totale '+JSON.stringify(rr));
await p.click('#imp-tg'); await p.waitForTimeout(400);
ok(await S(()=>!document.querySelector('#doc tr.rmh')&&document.getElementById('acc-rooms').hidden),'spento: il preventivo torna in un solo blocco');
// videocitofono (una soluzione): anche qui «Più impianti»
await S(()=>document.querySelector('[data-m="vcit"]').click()); await p.waitForTimeout(500);
await S(()=>{ const T=window.IECI_T,s=T.S(); s.cond.kind='video'; s.tiers.on=false; s.imp=false; s.lines=[{d:'Monitor interno a colori 7"',u:'cad',q:6,p:180,s:0},{d:'Pulsantiera esterna',u:'cad',q:1,p:400,s:0}]; T.touch(); T.renderAll(); T.showPanel('prev'); }); await p.waitForTimeout(400);
ok(await S(()=>!document.getElementById('imp-tg-row').hidden),'videocitofono: c\'è anche qui «Più impianti»');
await A.mostra(p,'#imp-tg'); await p.click('#imp-tg'); await p.waitForTimeout(400);
await S(()=>document.querySelector('#rooms [data-addroom="vid"]').click()); await p.waitForTimeout(300);
await S(()=>{ const T=window.IECI_T,s=T.S(); s.lines.push({d:'Telecamera IP 4 MP bullet PoE',u:'cad',q:2,p:135,s:0,r:s.curRoom}); T.touch(); T.renderAll(); T.renderDoc(); }); await p.waitForTimeout(700);
const vr=await S(()=>[...document.querySelectorAll('#doc tr.rmh')].map(x=>x.innerText.replace(/\s+/g,' ')));
ok(vr.length===2&&/VIDEOCITOFONIA.*1\.480,00/.test(vr[0])&&/VIDEOSORVEGLIANZA.*270,00/.test(vr[1]),'videocitofonia + videosorveglianza: due impianti con il loro totale '+JSON.stringify(vr));
ok(await S(()=>/a condomino/i.test(document.getElementById('doc').innerText)),'resta la quota a condomino');
await S(()=>{ const T=window.IECI_T,s=T.S(); s.cond.kind='both'; s.tiers.on=true; T.touch(); T.renderAll(); }); await p.waitForTimeout(400);
ok(await S(()=>document.getElementById('imp-tg-row').hidden&&!document.querySelector('#doc tr.rmh')),'confrontando videocitofono e citofono l\'interruttore non c\'è (lì si confrontano le soluzioni)');
// l'assistente che legge i documenti: telecamere + allarme + accessi → tipo «Sicurezza», ogni voce nel suo impianto
const dt=await S(()=>{ const r=d=>({d0:d,d:d,q:1,cost:100}); return window.IECI_T.docTipo([r('Telecamera bullet 4 MP'),r('NVR 8 canali'),r('Centrale allarme Ksenia lares'),r('Sensore volumetrico doppia tecnologia'),r('Lettore badge RFID'),r('Elettroserratura 12V')]).model; });
ok(dt==='sic','documento con telecamere, allarme e lettori badge: l\'assistente propone il tipo «Sicurezza» ('+dt+')');
await S(()=>document.querySelector('[data-m="sic"]').click()); await p.waitForTimeout(300);
const dove=await S(()=>{ const T=window.IECI_T, s=T.S(), n=id=>(s.rooms.find(r=>r.id===id)||{}).name||'comuni'; return ['Telecamera dome 2 MP','Sirena esterna allarme','Lettore di prossimità RFID','Programmazione impianto'].map(d=>n(T.impDaTesto(d))); });
ok(dove.join('|')==='Videosorveglianza|Allarme antintrusione|Controllo accessi|comuni','dal documento ogni voce va nel suo impianto ('+dove.join(', ')+')');
console.log(fail?'FAIL '+fail:'FAIL 0','ERR',JSON.stringify(errs));await b.close()})();
