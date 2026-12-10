# IECI world (IECI preventivi e le altre app): il codice sorgente

Questa cartella contiene il **sorgente** dell'app, diviso in moduli ordinati.
L'app che usi (la pagina pubblicata in questo repository, il file singolo e il pacchetto Windows) viene **costruita** da qui con un comando.

## IECI world

L'app pubblicata si chiama **IECI world**: all'apertura mostra una schermata con tutte le app dell'azienda.

- **Preventivi** è l'app di sempre (`app/`, `html/`, `css/`) e resta in `index.html`.
- **Di.Co** (`dico.html` e `dico-guidata.html`), **Strumenti** (`strumenti.html`, `c124.html`, `gsc60.html`) e **Disegni** (`disegni.html`) stanno in `sezioni/`, così come sono state fatte.
- `sezioni/_mondo.html` è la schermata iniziale; `sezioni/_ritorno.html` la linguetta per tornarci da ogni app.
- `sezioni.mjs` raccoglie le poche modifiche che servono perché le app convivano nello stesso sito (per esempio «Cancella tutto» di Di.Co tocca solo i dati di Di.Co, gli aggiornamenti sono comuni). Se un punto da modificare non si trova più, la costruzione si ferma.
- La schermata iniziale entra solo nell'app pubblicata: file singolo, pacchetto Windows e test restano su Preventivi.
- I file in `sezioni/` sono il codice vero delle app: le modifiche si fanno lì (non nelle vecchie app su Claude).

### Velocità (dicembre 2026)

- **Immagini una volta sola** (`app/21b-immagini-locali.js`): nella memoria del dispositivo (IndexedDB) ogni immagine grande
  (il logo dell'intestazione è ~700 KB ed era ripetuto in ogni preventivo) è salvata una volta sola come `img:codice`;
  l'archivio salvato tiene `idbf:codice`. In memoria, copie, sincronizzazione ed esportazioni le immagini restano quelle vere.
  Con 150 preventivi: archivio salvato da ~108 MB a ~1,5 MB, memoria da ~155 a ~40 MB, «Salva» senza blocchi. Prova: `t132`.
- L'archivio si scrive subito quando l'app va in secondo piano (prima una modifica degli ultimi 0,3 s poteva perdersi).
- Sincronizzazione GitHub: la copia leggera si fa senza riscrivere le foto (`ghfCopiaLeggera`, identica alla precedente).
- App pubblicata: il programma è in `app-<versione>.js` (il telefono lo tiene già tradotto); il service worker chiede alla rete
  solo se le pagine sono cambiate («304», pochi byte invece di 2 MB a ogni apertura) e prende librerie e immagini dalla copia
  della versione installata.
- Schermata iniziale: il logo 3D parte dopo che l'app è pronta, si ferma quando non si vede, 30 immagini al secondo da fermo.


| Cartella | Contenuto |
|---|---|
| `app/` | Il programma (JavaScript), diviso in 29 moduli per area: modelli e listini, prontuario materiali e libreria marche, assistente, loghi e foto dal web, controllo prima dell'invio, totali, fascicolo, videocitofono, confronto marche, PIN, archivio, sincronizzazione, fornitori, salvataggi… |
| `html/` | La pagina, divisa per pannello del menu (Dati, Preventivo, Prodotti, Invio, Messaggi…) |
| `css/` | La grafica, divisa per area (editor, copertina, prodotti, preventivo…) |
| `librerie/` | Librerie esterne incluse nell'app (PDF, immagini) |
| `risorse/` | Immagini incorporate (logo predefinito, icona) |
| `statici/` | Icone, service worker, file del pacchetto Windows e guide |
| `test/` | I test automatici nel browser |
| `strumenti/` | Controlli automatici ed esecuzione dei test |
| `sezioni/` | Le altre app di IECI world e la schermata iniziale |
| `composizione.txt` | L'ordine in cui i pezzi formano l'app |
| `build.mjs` | Costruisce l'app |

## Comandi

Serve solo [Node.js](https://nodejs.org) (versione 18 o successiva).

```
npm install              # una volta: strumenti di controllo e test
node strumenti/verifica.mjs   # controlli automatici (TypeScript, funzioni doppie, elementi della pagina)
node strumenti/test.mjs       # costruisce l'app ed esegue i test nel browser
node build.mjs                # costruisce in dist/: file singolo, pacchetto Windows, app e i due zip
node build.mjs --pubblica     # come sopra, e aggiorna l'app pubblicata nella radice del repository
```

## Come si rilascia una versione

1. Modifica i moduli in `app/`, `html/`, `css/`.
2. Aggiorna `APP_VER` in `app/01-avvio-e-modelli.js` (formato `AAAA.MM.GG.N`).
3. `node strumenti/verifica.mjs` e `node strumenti/test.mjs` devono essere superati.
4. `node build.mjs --pubblica`, poi commit e push: telefono e PC si aggiornano da soli.

## Controlli su GitHub

- **Verifica del sorgente** parte a ogni modifica: esegue i controlli e verifica che l'app pubblicata corrisponda esattamente al sorgente.
- **Test completi** si avvia a mano (Actions → Test completi → Run workflow) ed esegue tutti i test nel browser.

## Cosa non c'è qui

Nessun dato dei clienti, nessun preventivo e nessun codice di accesso: quelli restano sui tuoi dispositivi e nel tuo archivio GitHub **privato**.
