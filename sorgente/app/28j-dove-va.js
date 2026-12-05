/* ===== «Dove va?»: riga libera e prodotto nuovo, quando il preventivo ha più impianti, proposte o livelli =====
   Prima la riga libera andava nell'impianto selezionato in alto (spesso «Voci comuni», cioè in tutti) e il prodotto
   nuovo finiva sempre «in comune a tutti gli impianti»: poi bisognava togliere le spunte a mano.
   Ora, al momento della creazione, l'app chiede dove va e lo mette solo lì. Con un solo posto possibile non chiede nulla. */
var DV={el:null,cb:null,prima:null};
function dvIcoSys(x,i){ var lg=sysLogo(x); return lg?'<img class="dv-ic dv-lg" src="'+lg+'" alt="">':'<span class="dv-ic dv-let">'+String.fromCharCode(65+i)+'</span>'; }
function dvIcoTier(j){ var lg=typeof tierLogo==='function'?tierLogo(j):''; return lg?'<img class="dv-ic dv-lg" src="'+lg+'" alt="">':'<span class="dv-ic dv-let">'+(j+1)+'</span>'; }
/* i posti possibili per una nuova riga del preventivo */
function dvVoce(){
  if(impOn()&&S.rooms.length) return {cosa:'voce',t:'In quale impianto va la nuova riga?',opz:S.rooms.map(function(r){ return {k:'r:'+r.id,n:r.name,s:IMPNAME[r.kind]&&IMPNAME[r.kind]!==r.name?IMPNAME[r.kind]:'',ico:impIco({room:r},'dv-ic')}; })
    .concat([{k:'r:',n:'Voci comuni',s:'In comune a tutti gli impianti: manodopera, collaudo…',ico:roomSvg('imp','dv-ic')}]),cur:'r:'+curKey()};
  if(brOn()){ var l=sysList(); return {cosa:'voce',t:'In quale '+(vcOn()?'impianto':'proposta')+' va la nuova riga?',opz:l.map(function(x,i){ return {k:'s:'+i,n:sysName(x,i),s:x.b&&sysName(x,i).indexOf(x.b)<0?x.b:'',ico:dvIcoSys(x,i)}; })
    .concat([{k:'s:*',n:vcOn()?'In tutti gli impianti':'In tutte le proposte',s:'La stessa riga conta in ciascun'+(vcOn()?'o':'a'),ico:roomSvg('imp','dv-ic')}]),cur:'s:'+brS().cur}; }
  if(S.tiers&&S.tiers.on){ var n=tierN(), w=vcBoth()?'soluzione':'livello'; var o=[]; for(var j=0;j<n;j++) o.push({k:'t:'+j,n:S.tiers.names[j]||(w+' '+(j+1)),s:'',ico:dvIcoTier(j)});
    return {cosa:'voce',t:'In quale '+w+' va la nuova riga?',opz:o.concat([{k:'t:*',n:vcBoth()?'In tutte e due le soluzioni':'In tutti i livelli',s:'La stessa riga conta in ciascun'+(vcBoth()?'a':'o'),ico:roomSvg('imp','dv-ic')}]),cur:'t:*'}; }
  return null;
}
/* i posti possibili per una nuova scheda in Prodotti */
function dvProdotto(){
  if(impOn()&&S.rooms.length) return {cosa:'prodotto',t:'In quale impianto va il nuovo prodotto?',opz:S.rooms.map(function(r){ return {k:'r:'+r.id,n:r.name,s:IMPNAME[r.kind]&&IMPNAME[r.kind]!==r.name?IMPNAME[r.kind]:'',ico:impIco({room:r},'dv-ic')}; })
    .concat([{k:'r:',n:'Voci comuni',s:'In comune a tutti gli impianti',ico:roomSvg('imp','dv-ic')}]),cur:'r:'+curKey()};
  if(brOn()){ var l=sysList(); return {cosa:'prodotto',t:'In quale '+(vcOn()?'impianto':'proposta')+' va il nuovo prodotto?',opz:l.map(function(x,i){ return {k:'s:'+i,n:sysName(x,i),s:x.b&&sysName(x,i).indexOf(x.b)<0?x.b:'',ico:dvIcoSys(x,i)}; })
    .concat([{k:'s:*',n:'Componenti comuni',s:'Compare una volta sola, per '+(vcOn()?'tutti gli impianti':'tutte le proposte'),ico:roomSvg('imp','dv-ic')}]),cur:'s:'+brS().cur}; }
  if(vcBoth()) return {cosa:'prodotto',t:'In quale soluzione va il nuovo prodotto?',opz:[{k:'v:cit',n:vcSolTitle('cit'),s:'',ico:dvIcoTier(0)},{k:'v:video',n:vcSolTitle('video'),s:'',ico:dvIcoTier(1)},{k:'v:',n:'Tutte e due le soluzioni',s:'Componenti comuni',ico:roomSvg('imp','dv-ic')}],cur:'v:'};
  return null;
}
/* mette la nuova riga dove hai scelto */
function dvMettiVoce(nl,k){
  var t=k.slice(0,2), v=k.slice(2);
  if(t==='r:'){ if(v&&roomById(v)){ nl.r=v; S.curRoom=v; } else { delete nl.r; S.curRoom=''; } }
  else if(t==='s:'){ var l=sysList(); if(v==='*'){ delete nl.tm; delete nl.sy; } else { var i=+v, x=l[i]; if(x){ nl.tm=[i]; nl.sy=x.id; nl.br=x.b||''; } } }
  else if(t==='t:'){ if(v==='*') delete nl.tm; else nl.tm=[+v]; }
}
function dvMettiProdotto(p,k){
  var t=k.slice(0,2), v=k.slice(2);
  if(t==='r:'){ if(v&&roomById(v)) p.imp=v; else delete p.imp; }
  else if(t==='s:'){ if(v==='*') delete p.sys; else { var x=sysList()[+v]; if(x){ p.sys=x.id; if(x.b&&!p.brand) p.brand=x.b; } } }
  else if(t==='v:'){ p.sol=v; }
}
function dvNome(cfg,k){ var o=cfg.opz.filter(function(x){ return x.k===k; })[0]; return o?o.n:''; }
/* la finestrella: un tocco sceglie e crea; Esc, × o un tocco fuori annullano (non crea nulla) */
function dvChiudi(){ if(!DV.el) return; var el=DV.el, pr=DV.prima; DV.el=null; DV.cb=null; el.remove(); document.removeEventListener('keydown',dvTasti,true); if(pr&&pr.focus&&document.contains(pr)) try{ pr.focus({preventScroll:true}); }catch(e){} }
function dvTasti(e){
  if(!DV.el) return;
  if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); dvChiudi(); return; }
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){ var b=[].slice.call(DV.el.querySelectorAll('.dv-o')), i=b.indexOf(document.activeElement); i=i<0?0:(i+(e.key==='ArrowDown'?1:b.length-1))%b.length; b[i].focus(); e.preventDefault(); }
  if(e.key==='Tab'){ var f=[].slice.call(DV.el.querySelectorAll('button')), a=f.indexOf(document.activeElement); if(e.shiftKey&&a<=0){ f[f.length-1].focus(); e.preventDefault(); } else if(!e.shiftKey&&a===f.length-1){ f[0].focus(); e.preventDefault(); } }
}
function dvChiedi(cfg,cb){
  dvChiudi(); DV.prima=document.activeElement; DV.cb=cb;
  var el=document.createElement('div'); el.className='dv-ov'; el.id='dv';
  el.innerHTML='<div class="dv" role="dialog" aria-modal="true" aria-labelledby="dv-t"><div class="dv-h"><b id="dv-t">'+esc(cfg.t)+'</b><button type="button" class="mx dv-x" aria-label="Annulla">×</button></div>'+
    '<div class="dv-l">'+cfg.opz.map(function(o){ return '<button type="button" class="dv-o" data-dv="'+esc(o.k)+'" aria-pressed="'+(o.k===cfg.cur)+'">'+o.ico+'<span><b>'+esc(o.n)+'</b>'+(o.s?'<small>'+esc(o.s)+'</small>':'')+'</span>'+(o.k===cfg.cur?'<em>quello aperto</em>':'')+'</button>'; }).join('')+'</div>'+
    '<p class="dv-p">'+(cfg.cosa==='voce'?'La riga va solo dove scegli. Puoi sempre spostarla dal menu della riga.':'La scheda va solo dove scegli. Puoi sempre cambiarlo dalle caselle della scheda.')+'</p></div>';
  el.addEventListener('click',function(e){
    if(e.target===el||e.target.closest('.dv-x')){ dvChiudi(); return; }
    var b=e.target.closest('[data-dv]'); if(!b) return; var k=b.getAttribute('data-dv'), f=DV.cb; dvChiudi(); if(f) f(k);
  });
  document.body.appendChild(el); DV.el=el; document.addEventListener('keydown',dvTasti,true);
  var c=el.querySelector('.dv-o[aria-pressed="true"]')||el.querySelector('.dv-o'); if(c) try{ c.focus({preventScroll:true}); }catch(e){ c.focus(); }
}
/* porta in vista la nuova riga e mette il cursore nella descrizione */
function dvVaiRiga(i){
  setTimeout(function(){ var row=document.querySelector('#lines .line[data-i="'+i+'"]'); if(!row) return; var t=row.querySelector('[data-f="d"]');
    try{ row.scrollIntoView({block:'center',behavior:'smooth'}); }catch(e){ row.scrollIntoView(); } if(t) try{ t.focus({preventScroll:true}); }catch(e){ t.focus(); } },40);
}
function nuovaRigaLibera(k){
  var nl={d:'',u:'cad',q:1,p:0,s:0};
  if(k==null){ if(grpOn()&&curKey()) nl.r=curKey(); brTag(nl); }
  else dvMettiVoce(nl,k);
  S.lines.push(nl); var i=S.lines.length-1; renderLines(); renderRooms(); if(k!=null&&brOn()) renderCat(); touch(); dvVaiRiga(i);
  return nl;
}
function nuovoProdotto(k){
  var p={id:uid(),name:'',brand:'',code:'',desc:'',specs:'',link:'',tags:'',photos:[]}; if(k!=null) dvMettiProdotto(p,k);
  S.products.push(p); openP[p.id]=true; renderProducts(); touch();
  setTimeout(function(){ var el=document.querySelector('#plist [data-pid="'+p.id+'"]'); if(!el) return; el.open=true; var n=el.querySelector('[data-pf="name"]');
    try{ el.scrollIntoView({block:'center',behavior:'smooth'}); }catch(e){} if(n) try{ n.focus({preventScroll:true}); }catch(e){} },60);
  return p;
}
function rigaLiberaChiedi(){
  var c=dvVoce(); if(!c||c.opz.length<2){ nuovaRigaLibera(null); return; }
  dvChiedi(c,function(k){ nuovaRigaLibera(k); toast('Riga libera aggiunta in «'+dvNome(c,k)+'»: scrivi la descrizione'); });
}
function prodottoChiedi(){
  var c=dvProdotto(); if(!c||c.opz.length<2){ nuovoProdotto(null); return; }
  dvChiedi(c,function(k){ nuovoProdotto(k); toast('Nuovo prodotto in «'+dvNome(c,k)+'»: scrivi il nome'); });
}
(function(T){ if(!T) return; T.dove={voce:dvVoce,prodotto:dvProdotto,aperta:function(){ return !!DV.el; }}; T.logoAggiorna=logoAggiorna; T.impImgTieni=impImgTieni; })(window.IECI_T);
