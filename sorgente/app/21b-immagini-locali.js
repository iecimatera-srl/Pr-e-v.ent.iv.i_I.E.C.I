/* ===== Immagini salvate una volta sola nella memoria del dispositivo =====
   Ogni preventivo salvato porta con sé il logo dell'intestazione (quello predefinito pesa ~700 KB) e spesso le stesse
   foto dei prodotti: con 150 preventivi l'archivio arrivava a 100 MB, riscritti per intero a ogni salvataggio e riletti
   a ogni avvio (telefono lento, memoria piena). Adesso, solo nella memoria del dispositivo (IndexedDB), ogni immagine
   grande è salvata una volta sola sotto la chiave «img:codice» e l'archivio tiene il riferimento «idbf:codice».
   In memoria, nella sincronizzazione, nelle copie e nei file esportati le immagini restano quelle di sempre: i riferimenti
   esistono solo dentro IndexedDB e si risolvono quando i dati si leggono. Stessa immagine = stessa stringa in memoria. */
var IMGLOC={soglia:20000, salvate:{}, ultimeS:{}, pulito:false, istanze:new Map()};
function imlGrande(v){ return typeof v==='string'&&v.length>IMGLOC.soglia&&v.indexOf('data:image/')===0; }
// sostituisce sul posto ogni immagine grande con «idbf:codice»; restituisce {img:{codice:dato}, rimetti()}
function imlCompatta(radice){
  var img={}, tolte=[];
  (function giro(x,d){
    if(d>16||!x||typeof x!=='object') return;
    if(Array.isArray(x)){ for(var i=0;i<x.length;i++){ var v=x[i]; if(imlGrande(v)){ var c=ghfCodice(v); img[c]=v; tolte.push([x,i,v]); x[i]='idbf:'+c; } else if(v&&typeof v==='object') giro(v,d+1); } return; }
    for(var k in x){ if(!Object.prototype.hasOwnProperty.call(x,k)) continue; var w=x[k]; if(imlGrande(w)){ var cc=ghfCodice(w); img[cc]=w; tolte.push([x,k,w]); x[k]='idbf:'+cc; } else if(w&&typeof w==='object') giro(w,d+1); }
  })(radice,0);
  return {img:img, rimetti:function(){ for(var i=tolte.length-1;i>=0;i--){ var t=tolte[i]; t[0][t[1]]=t[2]; } tolte=[]; }};
}
// riferimenti «idbf:» presenti in un oggetto letto da IndexedDB
function imlRif(radice){
  var r={};
  (function giro(x,d){
    if(d>16||!x||typeof x!=='object') return;
    if(Array.isArray(x)){ for(var i=0;i<x.length;i++){ var v=x[i]; if(typeof v==='string'){ if(v.indexOf('idbf:')===0) r[v.slice(5)]=1; } else if(v&&typeof v==='object') giro(v,d+1); } return; }
    for(var k in x){ if(!Object.prototype.hasOwnProperty.call(x,k)) continue; var w=x[k]; if(typeof w==='string'){ if(w.indexOf('idbf:')===0) r[w.slice(5)]=1; } else if(w&&typeof w==='object') giro(w,d+1); }
  })(radice,0);
  return Object.keys(r);
}
// rimette le immagini al posto dei riferimenti (una sola stringa per immagine, anche se compare in 100 preventivi)
function imlRimetti(radice,dati){
  (function giro(x,d){
    if(d>16||!x||typeof x!=='object') return;
    if(Array.isArray(x)){ for(var i=0;i<x.length;i++){ var v=x[i]; if(typeof v==='string'){ if(v.indexOf('idbf:')===0&&dati[v.slice(5)]) x[i]=dati[v.slice(5)]; } else if(v&&typeof v==='object') giro(v,d+1); } return; }
    for(var k in x){ if(!Object.prototype.hasOwnProperty.call(x,k)) continue; var w=x[k]; if(typeof w==='string'){ if(w.indexOf('idbf:')===0&&dati[w.slice(5)]) x[k]=dati[w.slice(5)]; } else if(w&&typeof w==='object') giro(w,d+1); }
  })(radice,0);
}
// scrive valore+immagini nuove nella stessa transazione (o tutto o niente); poi rimette le immagini in memoria
function imlScrivi(chiave,valore,dopo){
  var tx=IDB.transaction('kv','readwrite'), st=tx.objectStore('kv'), cp=imlCompatta(valore), nuove=[];
  try{
    st.put(valore,chiave);
    Object.keys(cp.img).forEach(function(c){ if(!IMGLOC.salvate[c]){ st.put(cp.img[c],'img:'+c); nuove.push(c); } });
  } finally { cp.rimetti(); }
  if(chiave===KEY) IMGLOC.ultimeS=cp.img;
  tx.oncomplete=function(){ nuove.forEach(function(c){ IMGLOC.salvate[c]=1; }); if(dopo) dopo(tx,cp.img); };
  return tx;
}
// legge un valore e rimette le sue immagini (le chiavi «img:» lette restano note come già salvate)
function imlLeggi(chiave,cb){
  var tx=IDB.transaction('kv'), st=tx.objectStore('kv'), q=st.get(chiave);
  q.onerror=function(){ cb(null); };
  q.onsuccess=function(){
    var v=q.result, cod=v&&typeof v==='object'?imlRif(v):[];
    if(!cod.length){ cb(v); return; }
    var dati={}, n=cod.length, mancano=0;
    cod.forEach(function(c){ var g=st.get('img:'+c); g.onsuccess=function(){ if(typeof g.result==='string'){ dati[c]=imlUna(g.result); IMGLOC.salvate[c]=1; } else mancano++; if(--n===0) fine(); }; g.onerror=function(){ mancano++; if(--n===0) fine(); }; });
    function fine(){ imlRimetti(v,dati); if(chiave===KEY) IMGLOC.ultimeS=dati; if(mancano&&window.console) console.warn('IECI: '+mancano+' immagini non trovate nella memoria del dispositivo'); cb(v); }
  };
}
// una sola stringa in memoria per ogni immagine uguale
function imlUna(s){ var c=ghfCodice(s), u=IMGLOC.istanze.get(c); if(u) return u; IMGLOC.istanze.set(c,s); return s; }
// una volta per sessione, dopo un salvataggio dell'archivio riuscito: toglie le immagini che nessuno usa più
function imlPulisci(){
  if(IMGLOC.pulito||!IDB) return; IMGLOC.pulito=true;
  setTimeout(function(){
    if(saveT||dbT) { IMGLOC.pulito=false; return; }     // c'è un salvataggio in corso: ci riprovo al prossimo
    var usate={};
    [imlCompatta(DB), imlCompatta(S)].forEach(function(cp){ Object.keys(cp.img).forEach(function(c){ usate[c]=1; }); cp.rimetti(); });
    Object.keys(IMGLOC.ultimeS||{}).forEach(function(c){ usate[c]=1; });
    try{
      var tx=IDB.transaction('kv','readwrite'), st=tx.objectStore('kv'), q=st.getAllKeys();
      q.onsuccess=function(){ (q.result||[]).forEach(function(k){ if(typeof k==='string'&&k.indexOf('img:')===0&&!usate[k.slice(4)]){ st.delete(k); delete IMGLOC.salvate[k.slice(4)]; } }); };
    }catch(e){}
  },5000);
}
