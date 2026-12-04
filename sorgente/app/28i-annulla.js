/* ===== Annulla e Ripeti sul preventivo aperto =====
   Ogni modifica al preventivo (voci, prezzi, prodotti, impianti, cliente, testi…) diventa un passo che si può annullare:
   pulsanti ↶ ↷ in alto, Ctrl+Z / Ctrl+Maiusc+Z (o Ctrl+Y) fuori dai campi di testo, e «Annulla» nell'avviso dopo
   ogni eliminazione. Le impostazioni dell'azienda e i listini non entrano qui (hanno il loro salvataggio).
   Le copie non duplicano le foto: le stringhe in JavaScript non si modificano, quindi si tengono per riferimento. */
var UND={pila:[],avanti:[],cur:null,qid:null,t:0,fermo:false};
function undChiavi(){ return Object.keys(S).filter(function(k){ return SEZ.indexOf(k)<0&&k!=='cat'&&k!=='cgroups'&&k!=='curRoom'&&k.indexOf('__')!==0; }); }
function undClona(o){ if(o===null||typeof o!=='object') return o; if(Array.isArray(o)) return o.map(undClona); var r={}; for(var k in o) if(Object.prototype.hasOwnProperty.call(o,k)) r[k]=undClona(o[k]); return r; }
function undFoto(){ var o={}; undChiavi().forEach(function(k){ o[k]=undClona(S[k]); }); return o; }
function undFirma(f){ return JSON.stringify(f,function(k,v){ return (typeof v==='string'&&v.length>300&&v.indexOf('data:')===0)?'#'+v.length+':'+v.slice(-40):v; }); }
/* il preventivo è appena stato aperto (o è nuovo): da qui si parte, senza passi indietro */
function annullaInizio(){ clearTimeout(UND.t); var f=undFoto(); UND={pila:[],avanti:[],cur:{f:f,s:undFirma(f)},qid:S.qid||'',t:0,fermo:false}; undBottoni(); }
/* fotografa lo stato attuale come nuovo passo (se è cambiato) */
function annullaSegna(){
  clearTimeout(UND.t); UND.t=0; if(UND.fermo) return;
  if(!UND.cur){ annullaInizio(); return; }
  var q=S.qid||''; if(UND.qid!==q){ if(UND.qid===''&&q){ UND.qid=q; } else { annullaInizio(); return; } } // un preventivo nuovo che riceve il suo numero resta lo stesso
  var f=undFoto(), s=undFirma(f); if(s===UND.cur.s) return;
  UND.pila.push(UND.cur); if(UND.pila.length>60) UND.pila.shift(); UND.cur={f:f,s:s}; UND.avanti=[]; undBottoni();
}
function annullaPresto(){ if(UND.fermo) return; clearTimeout(UND.t); UND.t=setTimeout(annullaSegna,700); undBottoni(); }
function undApplica(f){
  UND.fermo=true;
  try{ Object.keys(f).forEach(function(k){ S[k]=undClona(f[k]); }); if(S.curRoom&&!roomById(S.curRoom)) S.curRoom=S.rooms[0]?S.rooms[0].id:''; renderAll(); touch(); }
  finally{ UND.fermo=false; clearTimeout(UND.t); }
  undBottoni();
}
function annulla(){
  annullaSegna(); if(!UND.pila.length){ toast('Niente da annullare'); return; }
  UND.avanti.push(UND.cur); UND.cur=UND.pila.pop(); undApplica(UND.cur.f);
  toastAzione('Annullato','Ripeti',ripeti);
}
function ripeti(){
  annullaSegna(); if(!UND.avanti.length){ toast('Niente da ripetere'); return; }
  UND.pila.push(UND.cur); UND.cur=UND.avanti.pop(); undApplica(UND.cur.f);
  toastAzione('Ripetuto','Annulla',annulla);
}
/* dopo un'eliminazione: il passo si fissa subito e l'avviso offre «Annulla» */
function annullaAvviso(msg){ annullaSegna(); toastAzione(msg,'Annulla',annulla); }
function undBottoni(){ var u=$('qb-undo'), r=$('qb-redo'); if(u) u.disabled=!(UND.pila.length||UND.t); if(r) r.disabled=!UND.avanti.length; }
$('qb-undo').addEventListener('click',annulla);
$('qb-redo').addEventListener('click',ripeti);
document.addEventListener('keydown',function(e){
  if(!(e.ctrlKey||e.metaKey)||e.altKey) return; var k=(e.key||'').toLowerCase(); if(k!=='z'&&k!=='y') return;
  var t=e.target; if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return; // dentro un campo vale l'annulla del campo
  e.preventDefault(); if(k==='y'||e.shiftKey) ripeti(); else annulla();
});
annullaInizio();
(function(T){ if(!T) return; T.annulla=annulla; T.ripeti=ripeti; T.und=function(){ return {indietro:UND.pila.length,avanti:UND.avanti.length}; }; T.annullaSegna=annullaSegna; T.num=num; T.docTipo=function(r){ return docTipoLavoro(r); }; T.impDaTesto=impDaTesto; })(window.IECI_T);
