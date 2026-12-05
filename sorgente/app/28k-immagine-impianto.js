/* ===== Immagine del tipo di impianto: gli stessi strumenti delle foto prodotto e dei loghi =====
   - «Trova sul web»: la stessa finestra delle foto e dei loghi (immagini a licenza libera + loghi ufficiali delle aziende,
     più quelli che hai già), con incolla, link e «dal dispositivo»
   - trascina qui o tocca per caricare
   - sfondo: «Senza sfondo, con alone» oppure «Con sfondo originale», come nelle schede prodotto; l'originale resta
     da parte, così si può tornare indietro quando si vuole
   Tutto lavorato sul dispositivo. Vale per ogni impianto di quel tipo, in tutti i preventivi.
   Dati: S.style.impImg[tipo] (quella usata), S.style.impImgO[tipo] (l'originale), S.style.impBg[tipo] ('cut' | 'keep'). */
/* ricerca proposta: in inglese le raccolte libere (Commons, Openverse) hanno molte più immagini e icone */
var IMP_Q={vid:'cctv camera',all:'burglar alarm',acc:'access control',el:'electrical panel',aut:'automatic gate',vci:'video intercom',tv:'tv antenna',fv:'solar panels',rete:'network switch',imp:'electrician'};
function impBg(kind){ var b=S.style&&S.style.impBg&&S.style.impBg[kind]; return b==='cut'||b==='keep'?b:(cutOn()?'cut':'keep'); }
function impStyle(){ var st=S.style; ['impImg','impImgO','impBg'].forEach(function(k){ if(!st[k]||typeof st[k]!=='object') st[k]={}; }); return st; }
/* toglie lo sfondo (come le foto prodotto: due tentativi, il secondo più deciso) e taglia i bordi vuoti, come i loghi */
function impLavora(orig,mode,cb){
  if(!orig) return cb('',false);
  if(mode!=='cut'||orig.indexOf('data:image/svg')===0) return orig.indexOf('data:image/svg')===0?cb(orig,true):iwTrim(orig,function(t){ cb(t,true); });
  cutHalo(orig,function(r,ok){
    if(ok) return iwTrim(r,function(t){ cb(t,true); });
    cutHalo(orig,function(r2,ok2){ if(ok2) return iwTrim(r2,function(t){ cb(t,true); }); iwTrim(orig,function(t){ cb(t,false); }); },Math.min(95,cutTol()+25));
  });
}
function impMetti(kind,orig,c,cb){
  var st=impStyle(), mode=impBg(kind), nome=IMPNAME[kind]||'impianto';
  if(mode==='cut') toast('Tolgo lo sfondo…');
  impLavora(orig,mode,function(u,ok){
    if(!u){ toast('Immagine non valida'); if(cb) cb(false); return; }
    st.impImgO[kind]=orig; st.impImg[kind]=u; if(!st.impBg[kind]) st.impBg[kind]=mode;
    afterRoomChange(); touch();
    toast(mode==='cut'&&!ok?'Sfondo complesso: immagine lasciata com\'è. Prova «Con sfondo originale» o un\'immagine su sfondo uniforme':'Immagine messa per «'+nome+'»: compare nel preventivo'+(c&&c.lic&&!iwFree(c.lic)?' · '+c.lic:''));
    if(cb) cb(true);
  });
}
/* da file, foto incollata o immagine scaricata: si legge sul dispositivo (PNG e SVG mantengono la trasparenza) */
function impDaBlob(kind,bl,c,cb){
  var t=String(bl&&bl.type||'');
  if(t&&!/^image\//.test(t)){ toast('Questo file non è un\'immagine'); if(cb) cb(false); return; }
  readImage(bl,480,t!=='image/jpeg',function(u){ if(!u){ if(cb) cb(false); return; } impMetti(kind,u,c,cb); });
}
function impSfondo(kind,mode){
  var st=impStyle(); st.impBg[kind]=mode; var orig=st.impImgO[kind]||st.impImg[kind];
  if(!orig){ afterRoomChange(); touch(); toast(mode==='cut'?'Le prossime immagini saranno senza sfondo':'Le prossime immagini restano con lo sfondo originale'); return; }
  if(!st.impImgO[kind]) st.impImgO[kind]=orig;
  if(mode==='cut') toast('Tolgo lo sfondo…');
  impLavora(orig,mode,function(u,ok){
    st.impImg[kind]=u||orig; afterRoomChange(); touch();
    toast(mode==='keep'?'Sfondo originale ripristinato':ok?'Sfondo tolto':'Sfondo complesso: immagine lasciata com\'è. Prova un\'immagine su sfondo più uniforme');
  });
}
/* le impostazioni dell'app (come S.style) non stanno nella pila di Annulla del preventivo: l'Annulla qui rimette proprio questa immagine */
function impTogli(kind){ var st=impStyle(), a=st.impImg[kind]||'', o=st.impImgO[kind]||''; st.impImg[kind]=''; st.impImgO[kind]=''; afterRoomChange(); touch();
  toastAzione('Immagine tolta: torna il disegno','Annulla',function(){ var s2=impStyle(); s2.impImg[kind]=a; s2.impImgO[kind]=o; afterRoomChange(); touch(); toast('Immagine rimessa'); }); }
/* la finestra «Trova sul web» (la stessa delle foto e dei loghi) */
function impWeb(kind){
  var nome=IMPNAME[kind]||'Impianto';
  iwOpen({kind:'imp',q:IMP_Q[kind]||nome,label:'Immagine per <b>'+esc(nome)+'</b>: tocca quella che ti piace. Va al posto del disegno in ogni impianto di questo tipo, in tutti i preventivi. La ricerca è in inglese perché si trovano molte più immagini; per un logo scrivi il nome dell\'azienda.',
    apply:function(bl,c,cb){ impDaBlob(kind,bl,c,function(ok){ cb(ok); if(ok) iwClose(); }); }});
}
/* il riquadro nel pannello «Impianti» */
function impImgBox(r){
  var k=r.kind, u=impImg(k), bm=impBg(k), nome=IMPNAME[k]||'Impianto';
  return '<div class="f rimgf"><span>Logo o immagine per «'+esc(nome)+'»</span>'+
    '<div class="rimg-r">'+(u?'<img class="rimg" src="'+imgB(u)+'" alt="Immagine attuale">':'<span class="rimg rimg-0">'+roomSvg(k,'rsvg')+'</span>')+
      '<div class="rimg-b"><button type="button" class="btn sm" data-rmact="imgweb">Trova sul web</button>'+(u?'<button type="button" class="btn ghost sm" data-rmact="imgx">Togli</button>':'')+'</div></div>'+
    '<label class="drop rimg-drop">'+(u?'Trascina qui un\'altra immagine oppure tocca per cambiarla':'Trascina qui l\'immagine oppure tocca per caricarla')+'<input type="file" accept="image/*" id="rm-img" hidden></label>'+
    '<div class="row rimg-bg"><span class="hint">Sfondo:</span><button type="button" class="tab" data-rmact="bgcut" aria-pressed="'+(bm==='cut')+'">Senza sfondo, con alone</button><button type="button" class="tab" data-rmact="bgkeep" aria-pressed="'+(bm==='keep')+'">Con sfondo originale</button></div>'+
    '<small class="hint">Nel preventivo compare al posto del disegno, accanto al nome dell\'impianto. Vale per ogni impianto di questo tipo, in tutti i preventivi.</small></div>';
}
(function(){
  var R=$('rooms'); if(!R) return;
  R.addEventListener('dragover',function(e){ var d=e.target.closest('.rimg-drop'); if(d){ e.preventDefault(); d.classList.add('over'); } });
  R.addEventListener('dragleave',function(e){ var d=e.target.closest('.rimg-drop'); if(d) d.classList.remove('over'); });
  R.addEventListener('drop',function(e){ var d=e.target.closest('.rimg-drop'); if(!d) return; e.preventDefault(); d.classList.remove('over'); var r=roomById(curKey()), f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0]; if(r&&f) impDaBlob(r.kind,f,{src:'Dal dispositivo',lic:''}); });
})();
(function(T){ if(!T) return; T.imp={web:impWeb,daBlob:impDaBlob,sfondo:impSfondo,bg:impBg}; })(window.IECI_T);
