/* ===== Livelli = impianti =====
   Nei preventivi con più impianti (Sicurezza, «Più impianti») i livelli dell'offerta sono gli impianti stessi:
   stessi nomi, stessi loghi/icone e stesso ordine all'inizio del preventivo (impianti, prodotti) e alla fine
   (preventivo economico). Ogni voce sta nel livello del suo impianto, senza spunte; le «Voci comuni», se ci sono,
   sono l'ultimo livello. Nomi, loghi e ordine si cambiano in un posto solo: «Impianti».
   Totali liberi per impianto: S.tiers.ttR[id impianto] ('_c' = voci comuni), così seguono l'impianto anche se lo sposti. */
function tierImp(){ return !!(S.tiers&&S.tiers.on)&&impOn()&&!brOn()&&!vcBothFlag()&&S.rooms.length>0; }
function tierImpList(){
  var l=S.rooms.map(function(r){ return {id:r.id,name:r.name||IMPNAME[r.kind]||'Impianto',kind:r.kind,room:r}; });
  if(S.lines.some(function(x){ return !x.opt&&!x.off&&!roomById(x.r); })) l.push({id:'_c',name:'Voci comuni',kind:'imp',room:null});
  return l;
}
function tierImpSync(){
  var L=tierImpList(), nm=L.map(function(g){ return g.name; });
  /* prima volta: i totali scritti per livello passano all'impianto con lo stesso nome (o nella stessa posizione) */
  if(!S.tiers.ttR||typeof S.tiers.ttR!=='object'){ var R={}, tt=S.tiers.tt||[], old=(S.tiers.namesPrima||S.tiers.names||[]).map(function(x){ return String(x||'').trim().toLowerCase(); });
    var oldK=old.map(icoDaTesto), usati={};
    L.forEach(function(g,i){ var k=old.indexOf(g.name.trim().toLowerCase()); if(k<0||usati[k]){ k=oldK.indexOf(g.kind); } if(k<0||usati[k]) k=usati[i]?-1:i; if(k>-1){ usati[k]=1; if(num(tt[k])) R[g.id]=tt[k]; } });
    S.tiers.ttR=R; }
  if(S.tiers.names.length!==nm.length||S.tiers.names.some(function(x,i){ return x!==nm[i]; })) S.tiers.names=nm;
  return L;
}
function tierTT(j){ if(tierImp()){ var g=tierImpList()[j]; return g?(S.tiers.ttR||{})[g.id]:''; } return (S.tiers.tt||[])[j]; }
function tierTTpath(j){ if(tierImp()){ var g=tierImpList()[j]; return 'tiers.ttR.'+(g?g.id:'_c'); } return 'tiers.tt.'+j; }
function inTierImp(l,j){ var g=tierImpList()[j]; if(!g) return false; return g.id==='_c'?!roomById(l.r):l.r===g.id; }
(function(T){ if(!T) return; T.tierImp=tierImp; T.tierImpList=tierImpList; })(window.IECI_T);
