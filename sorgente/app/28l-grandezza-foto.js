/* ===== Grandezza di foto e loghi: un solo selettore per tutte le schede =====
   «Uguale per tutte»: un valore vale per ogni scheda prodotto (anche quelle aggiunte dopo, prese dalla libreria o dei
   modelli del posto interno) e i selettori delle singole schede lasciano il posto a una riga che lo ricorda.
   «Diversa per ogni scheda»: torna il selettore in ogni scheda, che parte dal valore che c'era.
   È un'impostazione generale: resta uguale aprendo qualsiasi preventivo. Dati: S.style.psU (%), S.style.lsU (px); 0 = spento. */
var PSZ={t:0,ps:{min:15,max:100,st:5,u:'%',def:45,n:'Foto'},ls:{min:12,max:64,st:2,u:' px',def:18,n:'Loghi'}};
function pszVal(k,p){ return k==='ps'?prodPs(p):logoH(p); }
function pszChi(k){ return (S.products||[]).filter(function(p){ return k==='ps'?(p.photos||[]).length&&!(p.x&&p.x.photos):iwVero(p.brand)&&brandLogo(p.brand); }); }
/* il valore più usato adesso: è da lì che parte «Uguale per tutte», così non cambia niente finché non sposti il selettore */
function pszComune(k){ var c={}, best=0, v=0; pszChi(k).forEach(function(p){ var x=pszVal(k,p); c[x]=(c[x]||0)+1; if(c[x]>best){ best=c[x]; v=x; } }); return v||(k==='ls'?(num(S.style.logoH)||18):PSZ.ps.def); }
function pszRiga(k){
  var d=PSZ[k], u=num(S.style[k+'U']), l=pszChi(k), vals=l.map(function(p){ return pszVal(k,p); }), mn=Math.min.apply(null,vals), mx=Math.max.apply(null,vals);
  var ora=!l.length?(k==='ps'?'Nessuna scheda con foto, per ora':'Nessun logo nelle schede, per ora'):mn===mx?'Ora tutte a '+mn+d.u:'Ora diverse: da '+mn+d.u+' a '+mx+d.u;
  return '<div class="psz-r" data-psk="'+k+'"><div class="psz-h"><b>'+d.n+'</b><span class="psz-tg" role="group" aria-label="'+d.n+'"><button type="button" class="tab" data-psz="'+k+':u" aria-pressed="'+(!!u)+'">'+(k==='ps'?'Uguale per tutte':'Uguale per tutti')+'</button><button type="button" class="tab" data-psz="'+k+':d" aria-pressed="'+(!u)+'">Diversa per ogni scheda</button></span></div>'+
    (u?'<label class="f psz-s"><span>Grandezza '+(k==='ps'?'delle foto':'dei loghi')+': <b class="psz-v">'+u+d.u+'</b></span><input type="range" min="'+d.min+'" max="'+d.max+'" step="'+d.st+'" value="'+u+'" data-pszr="'+k+'" aria-label="Grandezza '+(k==='ps'?'delle foto':'dei loghi')+' per tutte le schede"></label>'
      :'<small class="hint">'+ora+'. Ognuna si regola nella sua scheda.</small>')+'</div>';
}
function renderPsz(forza){ var el=$('p-sz'); if(!el) return; var a=document.activeElement; if(!forza&&a&&a.type==='range'&&el.contains(a)&&Date.now()-PSZ.t<4000) return; /* non interrompere il trascinamento */ el.innerHTML='<div class="psz-t"><b>Grandezza di foto e loghi nel preventivo</b><small>Un solo selettore per tutte le schede, anche quelle che aggiungerai.</small></div>'+pszRiga('ps')+pszRiga('ls'); }
function pszUguale(k,v){
  var d=PSZ[k]; v=Math.max(d.min,Math.min(d.max,Math.round(num(v)||pszComune(k))));
  S.style[k+'U']=v; if(k==='ls') S.style.logoH=v; (S.products||[]).forEach(function(p){ p[k]=v; }); /* anche nelle schede: se poi torni a «Diversa» partono da qui */
  renderProducts(); renderPsz(true); try{ if(typeof renderVm==='function') renderVm(); }catch(e){} touch();
  toast((k==='ps'?'Foto':'Loghi')+' a '+v+d.u+' in tutte le schede, anche nelle prossime');
}
function pszDiversa(k){
  var d=PSZ[k], v=num(S.style[k+'U']); if(!v){ renderPsz(); return; }
  /* ogni scheda riparte dal valore unico di adesso: nel preventivo non cambia nulla finché non le regoli una per una */
  (S.products||[]).forEach(function(p){ p[k]=v; }); S.style[k+'U']=0;
  renderProducts(); renderPsz(true); try{ if(typeof renderVm==='function') renderVm(); }catch(e){} touch();
  toast('Ora ogni scheda ha il suo selettore (partono tutte da '+v+d.u+')');
}
(function(){
  var el=$('p-sz'); if(!el) return;
  el.addEventListener('click',function(e){ var b=e.target.closest('[data-psz]'); if(!b) return; var a=b.getAttribute('data-psz').split(':'); if(a[1]==='u'){ if(!num(S.style[a[0]+'U'])) pszUguale(a[0]); } else pszDiversa(a[0]); });
  /* mentre trascini: cambia il numero e il preventivo (il disegno è già rimandato da touch); a fine trascinamento si aggiornano le schede */
  el.addEventListener('input',function(e){ var k=e.target.getAttribute('data-pszr'); if(!k) return; PSZ.t=Date.now(); var v=num(e.target.value); S.style[k+'U']=v; if(k==='ls') S.style.logoH=v; var b=e.target.closest('.psz-r').querySelector('.psz-v'); if(b) b.textContent=v+PSZ[k].u; touch(); });
  el.addEventListener('change',function(e){ var k=e.target.getAttribute('data-pszr'); if(!k) return; keepFocus($('plist'),renderProducts0); try{ if(typeof renderVm==='function') renderVm(); }catch(x){} });
})();
(function(T){ if(!T) return; T.tierSommaTot=tierSommaTot; T.psz={uguale:pszUguale,diversa:pszDiversa,comune:pszComune,ps:function(p){ return prodPs(p); },ls:function(p){ return logoH(p); }}; })(window.IECI_T);
