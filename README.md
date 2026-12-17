# Laboratorio di Carrozzeria — Didattica interattiva

App web statica (HTML, CSS, JS senza framework) con 6 postazioni: smontaggio, lattoneria, levabolli (PDR),
carteggiatura e stuccatura, incartamento, verniciatura. Ogni postazione ha scheda tecnica, esercitazione e quiz
(5 livelli × 20 domande). Due modalità: **Lezione** (guidata) e **Verifica** (senza suggerimenti, con punteggio).

## Nuova grafica e percorso guidato
La nuova identità grafica (grafite, fondo caldo, arancio sicurezza) è la versione corrente dell'app.

**Cosa cambia**
- Home: saluto, grande riquadro **Continua da qui**, anello di avanzamento, le 6 fasi come percorso; pianta e veicolo 3D sotto.
- Postazione: passi **1 Scheda → 2 Esercitazione → 3 Quiz** con spunte; su telefono **Cosa fare ora** resta in basso.
- Elenco DPI completo e sempre visibile in griglia, anche su telefono: niente scorrimento orizzontale.
- Testi in forma normale invece che tutti maiuscoli (conversione solo a schermo, `js/case.js`). **Aa** rimette tutto maiuscolo.

Contenuti, domande, procedure, punteggi, monete, CSV e salvataggi sono gli stessi.

**Ripristino della versione precedente**: esistono il tag `stabile-pre-rivoluzione-2026-12-13` e le copie ZIP/bundle fuori dal repository.

## Come si apre
Apri `index.html` nel browser (nessun server, nessuna connessione: il font Barlow è in `fonts/`).

## Veicolo 3D
In cima alla home (auto da ruotare: un clic o un tocco su una parte la evidenzia e ne scrive il nome; senza WebGL c'è l'elenco delle parti), nella sezione *Veicolo di riferimento* e nelle prove di smontaggio, lattoneria, levabolli, incartamento e verniciatura
c'è un'auto 3D: trascina per ruotare, rotella o pizzico per lo zoom, frecce e `+`/`-` da tastiera. Sotto il modello ci sono i pulsanti
di rotazione, **+** / **−** per lo zoom (con limiti minimo e massimo) e vista iniziale.
Si clicca direttamente la parte, oppure il suo nome sotto il modello. Tutto è locale (nessun CDN) e funziona col doppio clic.
Ovunque c'è il veicolo scelto in home con la tendina **VEICOLO**, accanto a **COLORE**. Il registro contiene la Toyota Innova Zenix (predefinita) e altri 22 veicoli Sketchfab scelti da Lorenzo (licenze e crediti in `CREDITS.md`; 5 sono CC BY-NC-SA, solo uso non commerciale). Si carica solo il veicolo scelto. Valgono il colore e la finitura scelti in home (tendina COLORE, anche RGB), con sfondo bianco, rotazione in ogni direzione e zoom a pizzico/rotella. Senza WebGL o senza modello compare un messaggio e le prove restano fattibili dall'elenco delle parti.
La carteggiatura è una simulazione 2D del pannello, con la Innova 3D sopra e la portiera disegnata nel colore scelto. Fonti e licenze in `CREDITS.md`.

## Aggiungere un veicolo
Il registro è `js/vehicles.js` (23 veicoli, Toyota predefinita); la scelta si salva nel browser con la chiave `lab.vehicle`.

1. **Licenza**: verificala modello per modello, sulla pagina di download (uso, modifica e redistribuzione consentiti, attribuzione richiesta).
2. Scarica il GLB in una cartella vuota, fuori dal repository. Poi, dalla radice del progetto:
   ```
   python3 -I tools/optimize-vehicle.py <percorso/scaricato.glb> --validate
   python3 -I tools/optimize-vehicle.py <percorso/scaricato.glb> --id <id-veicolo> --name "<Nome>" \
     --author "<Autore>" --license "<Licenza>" --license-url <url-licenza> --source <url-pagina>
   ```
   Opzioni: `--ratio <0-1>` (decimazione, richiede `gltf-transform`), `--rotation-y 180`, `--manifest-only`.
   Lo script non scarica nulla e non tocca il registro: scrive `models/<id-veicolo>.glb` e `models/vehicles-manifest.json`.
3. Incolla in `LIST` (`js/vehicles.js`) la voce stampata dallo script (la stessa è in `models/vehicles-manifest.json`,
   senza i campi `original`, `optimized`, `done`, `skipped`).
4. Se il muso risulta dietro aggiungi `rotationY:180`. Se la carrozzeria non viene riconosciuta (avviso in home, colore non applicato)
   aggiungi `paintMaterials:['<nome esatto del materiale>']`: i nomi sono nell'output dello script.
5. **Versioni cache**: in `index.html` aggiorna `?v=` di `js/vehicles.js`. Se cambi un GLB già in registro, cambia anche il suo `version`.
6. In `CREDITS.md` aggiungi autore, fonte, licenza e modifiche.
7. In `tests/check-vehicle-selector.js` aggiorna l'elenco dei veicoli attesi, poi esegui tutti i `tests/check-*.js`.

**Attenzione**: una voce con `url` (file `.glb`) si carica solo da server `http`/`https`. Col doppio clic (`file://`) serve il modello incorporato
in blocchi (`chunks` + `global`), come per la Toyota; lo script non genera i blocchi.

## Ingresso: la porta del laboratorio
L'app si apre davanti a una porta chiusa: si entra con **APRI LA PORTA** (mouse, dito o tastiera; vale anche il tocco sulla porta).
L'ingresso è ricordato in `sessionStorage` (`lab.entered`): una ricarica, per esempio dopo aver salvato il nome, non richiude la porta
nella stessa scheda. **Termina sessione** lo cancella e il prossimo studente la ritrova chiusa; lo stesso succede chiudendo la scheda.
È un'introduzione, non una protezione: non blocca chi sa usare gli strumenti del browser.

### Foto della porta vera
Salvala come `img/porta-lab.jpg` (nome esatto, tutto minuscolo): viene usata da sola, senza toccare il codice.
Finché manca si vede la porta disegnata.

- Porta **chiusa**, telefono **verticale**, inquadratura **dritta di fronte**, telefono parallelo alla porta (non inclinato).
- Tutta la porta e il telaio, con un po' di margine attorno.
- Niente flash diretto, niente persone, niente foto mosse.
- Facoltative: una seconda foto a porta **aperta** dalla stessa posizione; un primo piano di maniglia e cartelli.
  Per ora l'app non le usa: conservale da parte.
- Copia il **file originale** (cavo, AirDrop, email o Drive "dimensioni originali"), non uno screenshot né l'inoltro compresso di una chat.
- Deve essere un JPEG vero. Se il telefono scatta in HEIC, esporta in JPEG: rinominare il file non basta.
- Orientamento: se sul computer la foto appare coricata, ruotala prima di copiarla.
- Ritaglio (facoltativo, **su una copia**, l'originale resta): tutta l'immagine ruota come anta della porta, quindi l'effetto è
  migliore se la copia è ritagliata vicino al bordo esterno della porta. Le foto verticali con proporzioni tra 9:20 e 4:5 non vengono tagliate.
- Risoluzione: bastano circa 1200-2000 pixel di altezza; una copia sotto 1 MB si carica più in fretta.

## Percorso guidato
Dopo la porta, la schermata principale mostra le 6 fasi in ordine (Completata / In corso / Da fare) e il riquadro **Cosa fare ora**.
Una fase è completata con l'esercitazione più un livello di quiz (qualunque punteggio). Nessuna fase è bloccata: l'ordine è
solo suggerito. L'avanzamento si ricava dai risultati salvati, separato per studente e per modalità.

## Strumenti del laboratorio
Nella schermata del percorso, sotto le 6 fasi, quattro card. Ogni strumento ha **Torna al percorso**.

- **Scenari reali**: portiera ammaccata e graffiata, paraurti crepato, cofano con grandine, parafango con ruggine. Sei passi
  (valutazione, smontaggio e protezione, DPI, attrezzi, ciclo in ordine, controllo finale) con feedback dopo ogni scelta.
  Il riepilogo mostra punteggio (100 meno 8 per errore), tempi e costo indicativi, e apre il preventivo dello stesso lavoro.
  Ogni completamento aggiunge una riga al CSV (`postazione` = `scenario-<nome>`, `tipo` = `scenario`, colonne invariate);
  le monete si prendono una volta per scenario e modalità (più il bonus "nessun errore"). Non contano nelle 6 fasi.
  In Verifica il feedback sulle scelte mancanti dice solo quante sono.
- **Veicolo 3D didattico**: Esploso (tutto o per gruppi), Parti rimovibili, Verniciatura e mascheratura (colori e legenda),
  Danni (ammaccatura, graffio, ruggine, crepa sulla parte scelta, con ciclo consigliato) e **Reset vista**.
  Senza WebGL o senza modello compare un messaggio e tutte le informazioni restano scritte accanto.
- **Preventivo didattico**: ore × tariffa, materiali e ricambi a righe, margine sul subtotale, IVA sull'imponibile;
  stampa del riepilogo o CSV (separatore `;`). Valori preimpostati indicativi, non un listino.
- **Glossario illustrato**: attrezzi, prodotti, tecniche e sicurezza, con ricerca mentre si scrive e filtro per categoria.

Gli strumenti sono accessibili anche in Verifica, glossario compreso.

## Uso in classe
- **Nome e cognome**: richiesti a ogni avvio (e dopo **Termina sessione**); si cambiano dal pulsante in alto. Monete, record dei quiz
  e risultati sono separati per nome (salvati nel browser di quel PC).
- **Professore**: pulsante in alto, con nome e password dell'insegnante. Si scelgono veicolo, colore e finitura, una o più lavorazioni
  (con i loro quiz) e il livello; dopo **Conferma** lo studente vede solo quelle. L'assegnazione resta in quel browser finché il professore
  non la modifica o la annulla. È una barriera didattica, non una protezione.
- **Verniciatura**: fondo, base e trasparente si spruzzano trascinando sul pannello; contano velocità e copertura.
- **Foto del laboratorio**: da rifare. Levabolli non ha foto proprie, quindi la sua scheda non ne mostra.
- **Esporta risultati**: scarica un CSV (`data, studente, postazione, tipo, modalità, livello, punteggio, errori`)
  con tutte le esercitazioni e i quiz completati su quel browser.
- **Verifica bloccata**: apri `index.html?modo=verifica` e lo studente non vede il pulsante Lezione.
- **Aa**: rimette tutti i testi in MAIUSCOLO (utile sulla LIM); premuto di nuovo torna alla forma normale.
- Le monete delle esercitazioni si prendono una sola volta per postazione e modalità (più il bonus "nessun errore").

## Struttura
- `js/core.js` stato, DPI, errori, studente/risultati · `js/coins.js` monete · `js/ui.js` intestazione e schede
- `js/entrance.js` porta d'ingresso · `js/path.js` percorso guidato · `js/map.js` percorso, pianta e veicolo · `js/quiz.js` motore quiz · `js/procedure.js` motore prove a fasi (smontaggio, lattoneria, levabolli, verniciatura)
- `js/vehicles.js` registro veicoli · `js/viewer3d.js` veicolo 3D · `js/icons.js` icone SVG · `css/style.css` stile · `models/`, `js/vendor/` modello e three.js
- `js/stations/*.js` una postazione per file (`LAB.defineStation`) · `js/quiz/*.js` domande, formato `Q(domanda, GIUSTA, simile, sbagliata, sbagliata, spiegazione)`
- `materiali-originali/` foto sorgente e schermate di ricerca (non usate dall'app)

## Controlli
```
node tests/check-quiz.js    # struttura dei quiz e risposta giusta non sempre la più lunga
node tests/check-logic.js   # monete, risultati e chiavi per studente
node tests/check-viewer.js  # parti del veicolo 3D, modello incorporato, pulsanti zoom
node tests/check-vehicle-selector.js # registro veicoli, tendina VEICOLO, ottimizzatore (stessa nota su jsdom)
node tests/check-mobile.js  # layout telefono e termine sessione
node tests/check-path.js    # percorso e pulsante Continua (la prova con i clic richiede jsdom in NODE_PATH)
node tests/check-entrance.js # porta d'ingresso (stessa nota su jsdom)
node tests/check-revolution.js # anteprima: home, stepper, testi, CSS telefono (stessa nota su jsdom)
```
Quando aggiungi domande: la risposta giusta non deve essere riconoscibile dalla lunghezza (il controllo lo segnala).

`node tests/check-novita.js` prova nome e cognome, professore, parti del veicolo, verniciatura e immagini degli attrezzi.

`node tests/check-tools.js` prova gli strumenti del laboratorio (stessa nota su jsdom).
File degli strumenti: `js/tools.js` · `js/scenarios.js` · `js/didactic.js` · `js/quote.js` · `js/glossary.js`.

## DPI (coerenza tra postazioni)
FFP2/FFP3 per la polvere; **carboni attivi** per i vapori (sgrassante, stucco, vernice): vale in tutte le postazioni.
