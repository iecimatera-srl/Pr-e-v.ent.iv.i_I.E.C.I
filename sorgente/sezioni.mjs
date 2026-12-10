// IECI world: prepara le sezioni (Di.Co, Di.Co guidata, Strumenti, Disegni) accanto a IECI preventivi.
// I file in sezioni/ sono le app così come sono state fatte; qui sotto ci sono, tutte in un posto, le poche
// modifiche che servono perché vivano nello stesso sito di Preventivi senza pestarsi i piedi.
// Ogni modifica deve trovare il suo punto una volta sola: se un'app cambia e il punto sparisce, la costruzione si ferma.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const S = p => path.join(ROOT, 'sezioni', p);
const rd = p => fs.readFileSync(S(p), 'utf8');

// pagine e file che finiscono nell'app pubblicata (oltre a quelli di Preventivi)
export const PAGINE = ['dico.html', 'dico-guidata.html', 'strumenti.html', 'c124.html', 'gsc60.html', 'disegni.html'];
export const FILE = ['logo-ieci-520.webp', 'logo-ieci-1200.webp', 'favicon-64.png', 'lib-three.min.js', 'lib-three-orbit.js'];
export const GENERATI = ['logo3d.js'];

function sostituisci(testo, vecchio, nuovo, dove) {
  const n = testo.split(vecchio).length - 1;
  if (n !== 1) throw new Error(dove + ': punto da modificare trovato ' + n + ' volte invece di una: ' + vecchio.slice(0, 80));
  return testo.replace(vecchio, () => nuovo);
}

const TESTA = '<link rel="manifest" href="manifest.webmanifest" crossorigin="use-credentials"><meta name="theme-color" content="#2F65AE"><link rel="apple-touch-icon" href="icon-180.png">';

const MODIFICHE = {
  'dico.html': [
    // «Cancella tutti i dati» di Di.Co toglie solo i dati di Di.Co, non quelli di Preventivi che ora stanno nello stesso sito
    ['try{ localStorage.clear(); }catch(e){}',
     "try{ Object.keys(localStorage).forEach(function(k){ if(/^dico-/.test(k)) localStorage.removeItem(k); }); }catch(e){}"],
    // gli aggiornamenti li fa IECI world per tutte le app insieme: Di.Co non controlla più version.json da sola
    ['var HTTP=/^https?:$/.test(location.protocol), updBusy=false;',
     'var HTTP=false, updBusy=false; /* IECI world: aggiornamenti comuni a tutte le app */'],
    // configurazione guidata: crea solo l'archivio privato dei dati, non più un sito a parte per Di.Co
    ["    li=wzLog('Sito dell\\'app «'+an+'»…');\n    return wzEnsure(login,an,false,tok,'App IECI Di.Co');\n  }).then(function(r){\n    if(r.repo.private===true) throw Object.assign(new Error('«'+an+'» è privato: GitHub Pages gratuito richiede un repository pubblico. Rendilo pubblico (Settings → Danger Zone) oppure scegli un altro nome. Nel sito resta solo il programma, mai i tuoi dati.'),{status:0});\n    appRepo=login+'/'+an; wzDone(li,(r.created?'Creato':'Trovato')+' il repository dell\\'app '+appRepo);\n    li=wzLog('Preparo i rami…');\n    return Promise.all([wzWaitRef(dataRepo,tok,0),wzWaitRef(appRepo,tok,0)]);",
     "    appRepo=''; li=wzLog('Preparo l\\'archivio…');\n    return wzWaitRef(dataRepo,tok,0);"],
    ["WZ.login=login; WZ.data=dataRepo; WZ.app=appRepo; WZ.url='https://'+login.toLowerCase()+'.github.io/'+an+'/'; WZ.ok=true; wzStore();",
     "WZ.login=login; WZ.data=dataRepo; WZ.app=''; WZ.url=location.origin+location.pathname.replace(/[^\\/]*$/,''); WZ.ok=true; WZ.pub=true; wzStore();"],
    ['!/^[\\w.-]+$/.test(an)||dn===an', 'false'],
    ["Manda il link su WhatsApp</a>", "Manda il link su WhatsApp</a>"],
    ["<li>Apri «IECI Di.Co» dall'icona. Da qui in poi si aggiorna da sola.</li>", "<li>Apri «IECI world» dall'icona e tocca <b>Di.Co</b>. Da qui in poi si aggiorna da sola.</li>"],
    ["'Apri con Chrome e installa IECI Di.Co: '", "'Apri con Chrome e installa IECI world: '"],
    ['<summary><span>Configurazione guidata: GitHub e app Android</span></summary>', '<summary><span>Configurazione guidata: sincronizza con GitHub</span></summary>'],
    // pubblicare, aggiornare e installare si fa da IECI world: queste parti di Di.Co restano nascoste
    ['</head>', '<style>#acc-pub,#acc-upd,#wz-s3,#wz-steps li:nth-child(3),label.f:has(#wz-app){display:none!important}</style>' + TESTA + '</head>'],
  ],
  'dico-guidata.html': [
    ['<!doctype html><html><head><meta charset=utf8>', '<!DOCTYPE html><html lang="it"><head><meta charset="utf-8">' + TESTA],
  ],
  'strumenti.html': [
    ['</head>', TESTA + '</head>'],
  ],
  'c124.html': [
    ['<a class="ib-back" href="index.html">', '<a class="ib-back" href="strumenti.html">'],
    ['src="https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js"', 'src="lib-three.min.js"'],
    ['src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"', 'src="lib-three-orbit.js"'],
    ['</head>', TESTA + '</head>'],
  ],
  'gsc60.html': [
    ['<a class="ib-back" href="index.html">', '<a class="ib-back" href="strumenti.html">'],
    ['src="https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js"', 'src="lib-three.min.js"'],
    ['src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"', 'src="lib-three-orbit.js"'],
    ['</head>', TESTA + '</head>'],
  ],
  'disegni.html': [
    ['</head>', TESTA + '</head>'],
  ],
};

// la schermata iniziale, da mettere in testa a index.html dell'app pubblicata
export function mondo() { return rd('_mondo.html'); }

// scrive le sezioni pronte nella cartella dell'app
export function costruisciSezioni(dest) {
  const ritorno = rd('_ritorno.html');
  for (const p of PAGINE) {
    let t = rd(p);
    for (const [a, b] of MODIFICHE[p] || []) if (a !== b) t = sostituisci(t, a, b, p);
    const k = t.lastIndexOf('</body>');
    if (k < 0) throw new Error(p + ': manca </body>');
    t = t.slice(0, k) + ritorno + t.slice(k);
    fs.writeFileSync(path.join(dest, p), t);
  }
  for (const f of FILE) fs.copyFileSync(S(f), path.join(dest, f));
  // logo 3D: i contorni del logo (sezioni/logo3d/contorni.json) + il programma che li trasforma in 3D
  const cont = JSON.parse(rd('logo3d/contorni.json'));
  fs.writeFileSync(path.join(dest, 'logo3d.js'), 'window.IECI_LOGO=' + JSON.stringify(cont) + ';\n' + rd('logo3d/logo3d.js'));
}
