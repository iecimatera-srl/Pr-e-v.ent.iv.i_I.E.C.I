/* ---------- offerte, opzioni, totali ---------- */
function mainLines(){ return activeLines().filter(function(l){return !l.opt;}); }
function optLines(){ return activeLines().filter(function(l){return !!l.opt;}); }
function tierN(){ if(tierImp()) return Math.max(1,tierImpSync().length); return Math.max(2,Math.min(3,parseInt(S.tiers.n,10)||3)); }
function tierRec(){ var r=parseInt(S.tiers.rec,10); return (r>=0&&r<tierN())?r:-1; }
function tierSel(){ var r=parseInt(S.tiers.sel,10); return (r>=0&&r<tierN())?r:-1; }
function inTier(l,j){ if(tierImp()) return inTierImp(l,j); return !l.tm||l.tm.indexOf(j)>-1; }
var ECJ=null, VM_OFF=false;
function econVal(){ if(ECJ!=null&&brOn()) return (sysList()[ECJ]||{}).tot; if(ECJ!=null&&tierFree()) return tierTT(ECJ); if(ECJ!=null&&vcBothFlag()){ return ECJ===0?S.cond.tc:S.cond.tv; } return S.econ.total; }
function tiersOn(){ return !!S.tiers.on; }
/* livelli con totale libero: scrivi tu il totale di ogni livello (S.tiers.tt), nessun prezzo sulle voci */
function tierFree(){ return econOn()&&!!S.tiers.on&&!brOn()&&!vcBothFlag(); }
function econOn(){ return !!(S.econ&&S.econ.mode==='totale'); }
function FREE(){ return econOn(); }
function agreedOn(){ return !!(S.econ&&S.econ.mode!=='totale'&&!S.tiers.on&&num(S.econ.agreed)>0); }
/* «+ IVA» senza cifre: in fase di preventivo spesso l'aliquota non si sa ancora. Tutti gli importi restano
   imponibili e ogni totale si legge «4.500,00 € + IVA», senza la cifra dell'IVA né il totale ivato. */
function ivaX(){ return !!(S.meta&&S.meta.ivaX); }
function eurT(v){ return eur(v)+(ivaX()?' + IVA':''); }                 // un totale, con «+ IVA» se serve
function ivaSuf(){ return ivaX()?' + IVA':' IVA inclusa'; }               // dopo un importo, nelle frasi
function totLbl(){ return ivaX()?'Totale':'Totale IVA inclusa'; }        // etichetta del totale
function totLblK(){ return ivaX()?'Totale + IVA':'Totale IVA incl.'; }    // etichetta breve (riquadri)
function fromTot(v){
  var r=num(S.meta.iva), imp, iva, tot; v=r2(v);
  if(ivaX()) return {imp:v,iva:0,tot:v};
  if(S.econ.vat==='excl'){ imp=v; iva=r2(imp*r/100); tot=r2(imp+iva); } else { tot=v; imp=r2(tot/(1+r/100)); iva=r2(tot-imp); }
  return {imp:imp,iva:iva,tot:tot};
}
function calc(sub){
  sub=r2(sub);
  var disc,imp,iva,tot,f,ag=false;
  if(econOn()){ f=fromTot(num(econVal())); var ex=vmExtra(); if(ex){ f.imp=r2(f.imp+ex); f.iva=ivaX()?0:r2(f.imp*num(S.meta.iva)/100); f.tot=r2(f.imp+f.iva); } sub=f.imp; disc=0; imp=f.imp; iva=f.iva; tot=f.tot; }
  else {
    disc=r2(sub*num(S.meta.disc)/100); imp=r2(sub-disc);
    if(agreedOn()){ f=fromTot(num(S.econ.agreed)); if(f.imp<sub){ imp=f.imp; disc=r2(sub-imp); iva=f.iva; tot=f.tot; ag=true; } }
    if(!ag){ iva=ivaX()?0:r2(imp*num(S.meta.iva)/100); tot=r2(imp+iva); }
  }
  var dep=r2(tot*num(S.meta.dep)/100);
  return {sub:sub,disc:disc,imp:imp,iva:iva,tot:tot,dep:dep,saldo:r2(tot-dep),ag:ag};
}
function totals(j){
  var L=mainLines(); if(VM_OFF) L=L.filter(function(l){return !l.vm;}); if(j!=null) L=L.filter(function(l){return inTier(l,j);});
  ECJ=(j==null)?null:j; var r=calc(L.reduce(function(a,l){return a+lineTotal(l);},0)); ECJ=null; return r;
}
function acceptedCalc(){
  if(tierFree()&&tierSel()<0){ if(tierSomma()) return tierSommaTot(); var b=null; for(var k=0;k<tierN();k++){ var t=totals(k); if(!b||t.tot<b.tot) b=t; } return b; }
  ECJ=((vcBothFlag()||brOn()||tierFree())&&tierSel()>=0)?tierSel():null; var r=calc(acceptedLines().reduce(function(a,l){return a+lineTotal(l);},0)); ECJ=null; return r; }
/* somma dei livelli: quando i livelli non sono alternative ma si sommano (lotti, fasi, piani…), oltre al totale di ognuno
   si mostra il totale di tutti i livelli (Livelli › «Mostra anche la somma di tutti i livelli») */
function tierSomma(){ return !!(S.tiers&&S.tiers.sum)&&tiersOn()&&!brOn(); }
function tierSommaTot(){ var n=tierN(), o={sub:0,disc:0,imp:0,iva:0,tot:0,dep:0,saldo:0}, j, t, k; for(j=0;j<n;j++){ t=totals(j); for(k in o) o[k]=r2(o[k]+(num(t[k])||0)); } return o; }
function tierSommaLbl(){ var l=String(S.tiers&&S.tiers.sumL||'').trim(); return l||(vcBoth()?'Totale delle due soluzioni':'Totale di tutti i livelli'); }
function headTotal(){
  if(tierSomma()&&tierSel()<0) return eur(tierSommaTot().tot);
  if(tiersOn()&&tierSel()<0){ var n=tierN(),m=Infinity,j; for(j=0;j<n;j++) m=Math.min(m,totals(j).tot); return 'da '+eur(m); }
  return eur(acceptedCalc().tot);
}
