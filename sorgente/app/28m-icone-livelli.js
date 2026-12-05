/* ===== Icona di ogni livello =====
   Nel riquadro dei livelli, sotto il nome di ogni livello: il numero, una delle icone dei tipi di impianto
   (videosorveglianza, allarme, controllo accessi, elettrico…) oppure un'immagine tua (dal dispositivo o dal web,
   con lo sfondo tolto come per le altre immagini). Di base l'icona si sceglie da sola dal nome del livello.
   Se per quel tipo di impianto hai messo un logo o un'immagine (Impianti), il livello usa quella.
   Dati: S.tiers.ico[j] ('' = dal nome, 'n' = numero, oppure il tipo: 'vid', 'all'…), S.tiers.img[j] (immagine tua). */
function tierIcoArr(k){ if(!Array.isArray(S.tiers[k])) S.tiers[k]=[]; return S.tiers[k]; }
function tierIcoDaNome(j){ return icoDaTesto(S.tiers.names[j]); }
function icoDaTesto(nm){
  nm=String(nm||''); if(!nm.trim()||typeof docN!=='function') return 'n';
  var n=docN(nm), T=typeof DOC_TIPI!=='undefined'?DOC_TIPI:{};
  if(/controllo accessi|accessi|badge|lettor/.test(n)||(typeof DOC_ACC!=='undefined'&&DOC_ACC.test(n))) return 'acc';
  if(/videosorveglian|telecamer|tvcc|cctv/.test(n)||(T.vid&&T.vid.test(n))) return 'vid';
  if(/allarm|antintrus|antifurt/.test(n)||(T.all&&T.all.test(n))) return 'all';
  if(/videocitofon|citofon/.test(n)) return 'vci';
  if(/automazion|cancell|serrand|tapparell/.test(n)||(T.aut&&T.aut.test(n))) return 'aut';
  if(/fotovoltaic|pannelli solari/.test(n)||(T.fv&&T.fv.test(n))) return 'fv';
  if(/antenn|\btv\b|satellit/.test(n)||(T.tv&&T.tv.test(n))) return 'tv';
  if(/rete dati|\bdati\b|wifi|wi-fi|switch/.test(n)) return 'rete';
  if(/elettric|quadro|illuminaz|prese|punti luce/.test(n)) return 'el';
  return 'n';
}
function tierIco(j){ if(tierImp()){ var g=tierImpList()[j]; return g?g.kind:'n'; } var v=tierIcoArr('ico')[j]; return v==='n'||IMPICO[v]?v:tierIcoDaNome(j); }
/* immagine del livello: la tua, altrimenti quella del tipo di impianto (se l'hai messa in Impianti) */
function tierImg(j){ if(tierImp()){ var g=tierImpList()[j]; return g&&g.room?impImg(g.room.kind):''; } var u=tierIcoArr('img')[j]; if(u) return u; var k=tierIco(j); return k!=='n'&&typeof impImg==='function'?impImg(k):''; }
/* l'icona nel preventivo (intestazione del livello) */
function tierIcoHtml(j,cls){
  var u=tierImg(j); if(u) return '<img class="imgi" src="'+u+'" alt="">';
  var k=tierIco(j); return k==='n'?'':roomSvg(k,cls||'rsvg');
}
function tierIcoBox(j){
  var cur=tierIco(j), auto=!tierIcoArr('ico')[j], my=tierIcoArr('img')[j];
  return '<div class="tico" data-tj="'+j+'"><span class="tico-l">Icona'+(auto?' <small>(scelta dal nome)</small>':'')+'</span><div class="tico-r">'+
    (my?'<span class="tico-img"><img src="'+imgB(my)+'" alt="Immagine del livello"></span><button type="button" class="btn ghost sm" data-timgx="'+j+'">Togli l\'immagine</button>'
      :'<button type="button" class="tico-b tico-n" data-tico="'+j+':n" aria-pressed="'+(cur==='n')+'" title="Numero">'+(j+1)+'</button>'+
       IMPORD.map(function(k){ return '<button type="button" class="tico-b" data-tico="'+j+':'+k+'" aria-pressed="'+(cur===k)+'" title="'+esc(IMPNAME[k])+'" aria-label="'+esc(IMPNAME[k])+'">'+(impImg(k)?'<img src="'+imgB(impImg(k))+'" alt="">':roomSvg(k,'rsvg'))+'</button>'; }).join(''))+
    '</div><div class="tico-a"><button type="button" class="btn sm" data-tweb="'+j+'">Immagine dal web</button><label class="btn ghost sm">Dal dispositivo<input type="file" accept="image/*" data-timg="'+j+'" hidden></label></div></div>';
}
function tierImgMetti(j,bl,c){
  var t=String(bl&&bl.type||''); if(t&&!/^image\//.test(t)){ toast('Questo file non è un\'immagine'); return; }
  readImage(bl,480,t!=='image/jpeg',function(u){ if(!u) return; var mode=cutOn()?'cut':'keep'; if(mode==='cut') toast('Tolgo lo sfondo…');
    impLavora(u,mode,function(r){ tierIcoArr('img')[j]=r||u; renderTiers(); touch(); toast('Icona del livello «'+(S.tiers.names[j]||('Livello '+(j+1)))+'» messa'+(c&&c.lic&&!iwFree(c.lic)?' · '+c.lic:'')); }); });
}
(function(){
  var B=$('tier-box'); if(!B) return;
  B.addEventListener('click',function(e){
    var b=e.target.closest('[data-tico]'); if(b){ var a=b.getAttribute('data-tico').split(':'); tierIcoArr('ico')[+a[0]]=a[1]; renderTiers(); touch(); return; }
    b=e.target.closest('[data-timgx]'); if(b){ var j=+b.getAttribute('data-timgx'), old=tierIcoArr('img')[j]; tierIcoArr('img')[j]=''; renderTiers(); touch();
      toastAzione('Immagine del livello tolta','Annulla',function(){ tierIcoArr('img')[j]=old; renderTiers(); touch(); }); return; }
    b=e.target.closest('[data-tweb]'); if(b){ var k=+b.getAttribute('data-tweb'), nm=S.tiers.names[k]||('Livello '+(k+1)), ic=tierIco(k);
      iwOpen({kind:'imp',q:(ic!=='n'&&IMP_Q[ic])||nm,label:'Icona per il livello <b>'+esc(nm)+'</b>: tocca l\'immagine che ti piace.',apply:function(bl,c,cb){ tierImgMetti(k,bl,c); cb(true); iwClose(); }}); }
  });
  B.addEventListener('change',function(e){ var i=e.target.closest('[data-timg]'); if(!i) return; var f=i.files&&i.files[0]; if(f) tierImgMetti(+i.getAttribute('data-timg'),f,{src:'Dal dispositivo',lic:''}); i.value=''; });
})();
(function(T){ if(!T) return; T.tierIco=tierIco; T.tierImg=tierImg; })(window.IECI_T);
