/* ===== GLOSSARIO ILLUSTRATO =====
   Voce: [termine, categoria, icona, definizione, uso in carrozzeria, postazione?]. Icone disegnate qui, nessuna immagine esterna. */
(function(){
  const LAB = window.LAB;
  const ICONS = {
    leva:'M4 20l11-11c2-2 2-4 4-5l1 2c-2 1-2 3-4 5L5 21z',
    tassello:'M5 19h14M7 19l2-5h6l2 5M12 14V5M9 8l3-3 3 3',
    martello:'M13 3l8 8-3 3-8-8zM12 9L3 18l3 3 9-9',
    tampone:'M3 14h18v5H3zM6 14c0-6 12-6 12 0',
    disco:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6zM12 5v1M12 18v1M5 12h1M18 12h1',
    barattolo:'M6 7h12v13H6zM5 4h14v3H5zM6 12h12',
    tubo:'M9 3h6v3H9zM8 6h8l-1 15H9zM9 17h6',
    goccia:'M12 3c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12zM9 15a3 3 0 0 0 3 3',
    rotolo:'M9 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16zM9 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6zM9 20h12v-5h-4',
    pistola:'M4 7h11v5H4zM15 8h4v3h-4M8 12l-2 9h4l2-9M8 7V3h5v4',
    ugello:'M3 9h7l5 3-5 3H3zM17 8l4-2M17 12h4M17 16l4 2',
    manometro:'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16zM12 12l4-4M8 16h8',
    cabina:'M3 21V7l9-4 9 4v14M7 21V11h10v10M7 14h10',
    maschera:LAB.iconPath('ffp'), filtri:LAB.iconPath('carboni'), guanto:LAB.iconPath('guanti'),
    lampada:'M4 9h16v5H4zM7 9v5M11 9v5M15 9v5M12 14v4M8 21h8M12 3v3',
    punti:'M4 20h16M12 20V9M8 9h8M10 9V4h4v5'
  };
  const C = {a:'Attrezzi', p:'Prodotti', t:'Tecniche', s:'Sicurezza e impianti'};
  const V = [
    ['Levabolli (PDR)','t','leva','Riparazione a freddo delle ammaccature senza stucco né vernice.','Grandine e piccoli bolli con vernice integra.','levabolli'],
    ['Leva levabolli','a','leva','Asta sagomata che spinge la lamiera da dietro.','Si lavora con piccole spinte guardando il riflesso.','levabolli'],
    ['Tassello a colla','a','tassello','Piccola testa incollata a caldo sul bollo per tirarlo da fuori.','Punti non raggiungibili da dietro.','levabolli'],
    ['Lampada a righe','a','lampada','Luce a strisce che rende visibili le deformazioni nel riflesso.','Mappare i bolli e controllare il risultato.','levabolli'],
    ['Saldatrice a punti (tiro)','a','punti','Salda perni o rondelle sulla lamiera nuda per poterla tirare.','Ammaccature senza accesso dal retro.','lattoneria'],
    ['Martello e tasso','a','martello','Martello da lattoniere e contrappeso in acciaio.','Raddrizzare a mano la lamiera senza stirarla.','lattoneria'],
    ['Tampone','a','tampone','Supporto rigido o lungo per la carta abrasiva.','Livella e rivela alti e bassi.','carteggiatura'],
    ['Levigatrice rotorbitale','a','disco','Utensile che ruota e orbita il disco abrasivo.','Carteggiare stucco e fondo in modo uniforme.','carteggiatura'],
    ['Grane abrasive','p','disco','Il numero P indica la finezza: più è alto, più la grana è fine.','Indicativamente P80 per sgrossare, P180-P240 per lo stucco, P400-P500 per il fondo. Segui la scheda tecnica.','carteggiatura'],
    ['Stucco','p','tubo','Riempitivo, di solito bicomponente, per piccole irregolarità.','Si stende sottile e si carteggia; non sostituisce la lamiera in forma.','carteggiatura'],
    ['Indurente (catalizzatore)','p','tubo','Componente che fa reticolare stucchi, fondi e trasparenti.','Va dosato nel rapporto indicato dal produttore.','carteggiatura'],
    ['Primer','p','barattolo','Strato sottile che dà adesione e protezione al supporto.','Su lamiera nuda, plastica o alluminio con il prodotto adatto.','verniciatura'],
    ['Fondo riempitivo','p','barattolo','Strato più corposo che uniforma la superficie prima del colore.','Si applica su stucco e primer, poi si carteggia.','verniciatura'],
    ['Base (colore)','p','barattolo','Strato che dà il colore e l\'effetto metallizzato o perlato.','Si applica a mani leggere con appassimento tra una e l\'altra.','verniciatura'],
    ['Trasparente','p','barattolo','Strato finale incolore che dà lucido e protegge la base.','Chiude il ciclo a doppio strato; i tipi 2K vogliono l\'indurente.','verniciatura'],
    ['Diluente','p','goccia','Solvente che porta la vernice alla viscosità di spruzzo.','Si usa il tipo e la quantità della scheda tecnica.','verniciatura'],
    ['Sgrassante (antisiliconico)','p','goccia','Detergente a solvente che toglie grassi, cere e siliconi.','Si passa con un panno e si asciuga con un secondo panno pulito.','verniciatura'],
    ['Promotore di adesione','p','goccia','Primo strato che fa aderire il ciclo su plastiche difficili.','Paraurti e modanature in plastica.','verniciatura'],
    ['Pasta lucidante','p','tubo','Abrasivo finissimo per togliere segni e piccoli difetti.','Rifinitura su trasparente indurito.','verniciatura'],
    ['Mascheratura','t','rotolo','Copertura con nastro, carta e film di ciò che non va verniciato.','Protegge vetri, gomme, maniglie e pannelli vicini.','incartamento'],
    ['Cordolino (nastro in schiuma)','p','rotolo','Nastro in schiuma che chiude le fessure con un bordo morbido.','Evita scalini e polvere di vernice nei vani porta.','incartamento'],
    ['Sfumatura','t','ugello','Passaggio graduale del colore per nascondere il confine della riparazione.','Quando il ritocco non arriva al bordo del pannello.','verniciatura'],
    ['Appassimento','t','cabina','Attesa perché i solventi evaporino tra una mano e l\'altra.','Saltarlo causa colature, opacità o bolle.','verniciatura'],
    ['Buccia d\'arancia','t','pistola','Difetto: superficie ondulata simile alla scorza.','Si riduce regolando viscosità, pressione, distanza e passate.','verniciatura'],
    ['Pistola a spruzzo','a','pistola','Atomizza il prodotto con aria compressa; le HVLP riducono la nebbia.','Applicare primer, fondo, base e trasparente.','verniciatura'],
    ['Ugello','a','ugello','Foro calibrato della pistola; la misura è in millimetri.','Più grande per i fondi, più piccolo per base e trasparente.','verniciatura'],
    ['Pressione di spruzzo','s','manometro','Pressione dell\'aria alla pistola, misurata in bar.','Va regolata secondo il produttore: troppa fa nebbia, poca atomizza male.','verniciatura'],
    ['Cabina di verniciatura','s','cabina','Locale ventilato e filtrato, con temperatura controllata.','Riduce polvere sul lavoro e vapori per l\'operatore.','verniciatura'],
    ['Mascherina FFP2/FFP3','s','maschera','Filtra la polvere fine, non i vapori.','Carteggiatura di stucco, fondo e metallo.','carteggiatura'],
    ['Filtri a carboni attivi','s','filtri','Trattengono i vapori organici dei solventi.','Sgrassatura, stucco e verniciatura; con isocianati controlla la scheda di sicurezza.','verniciatura'],
    ['Guanti in nitrile','s','guanto','Guanti resistenti a molti solventi.','Manipolare prodotti chimici senza contatto con la pelle.','verniciatura'],
    ['Scheda tecnica e di sicurezza','s','barattolo','Documenti del produttore con dosi, tempi e rischi.','Si consultano prima di aprire un prodotto.']
  ];
  const PHOTO = {'Martello e tasso':'martelli-tassi','Saldatrice a punti (tiro)':'tiro-lamiera','Levigatrice rotorbitale':'levigatrice','Grane abrasive':'disco-abrasivo','Stucco':'armadio-stucco','Pasta lucidante':'detailing','Pistola a spruzzo':'pistola','Ugello':'pistola','Primer':'armadio-vernici','Fondo riempitivo':'armadio-vernici','Base (colore)':'armadio-vernici','Trasparente':'armadio-vernici','Diluente':'armadio-vernici','Sgrassante (antisiliconico)':'armadio-vernici','Indurente (catalizzatore)':'armadio-vernici'};
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');   // via gli accenti
  const G = LAB.glossary = {
    categories: Object.values(C),
    items: V.map(v=>({term:v[0], cat:C[v[1]], icon:v[2], def:v[3], use:v[4], station:v[5]||null, photo:PHOTO[v[0]]||null})),
    path: n => ICONS[n]||'',
    /* tutte le parole devono comparire; senza accenti e maiuscole */
    search(text, cat){
      const words = norm(text||'').split(/\s+/).filter(Boolean);
      return G.items.filter(x=>(!cat || x.cat===cat) && words.every(w=>norm(x.term+' '+x.def+' '+x.use+' '+x.cat).includes(w)));
    }
  };

  function render(box){
    box.innerHTML = '<div class="card"><label class="wide">Cerca nel glossario<input type="search" class="gq" autocomplete="off" placeholder="es. stucco, pistola, polvere"></label>'+
      '<div class="gcats" role="group" aria-label="Categorie">'+[''].concat(G.categories).map(c=>'<button type="button" class="tbtn'+(c?'':' on')+'" data-c="'+c+'" aria-pressed="'+!c+'">'+(c||'Tutte')+'</button>').join('')+'</div>'+
      '<p class="gcount" role="status" aria-live="polite"></p></div><div class="glist"></div>';
    const q = box.querySelector('.gq'), list = box.querySelector('.glist'), count = box.querySelector('.gcount');
    let cat = '';
    const setCat = c => { cat = c; box.querySelectorAll('.gcats button').forEach(b=>{ const on = b.dataset.c===c; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); };
    function update(){
      const found = G.search(q.value, cat);
      count.textContent = found.length+(found.length===1?' voce':' voci')+' su '+G.items.length;
      list.innerHTML = '';
      if(!found.length){
        const e = LAB.el('div','card gempty','<p>Nessuna voce trovata. Prova una parola più corta o un\'altra categoria.</p>');
        const b = LAB.el('button','btn','Mostra tutte le voci'); b.onclick = ()=>{ q.value = ''; setCat(''); update(); };
        e.appendChild(b); list.appendChild(e); return;
      }
      found.forEach(x=>{
        const card = LAB.el('article','card gitem','<span class="gic"><svg class="ico-s" viewBox="0 0 24 24" aria-hidden="true"><path d="'+G.path(x.icon)+'"/></svg></span>'+
          '<div><h3>'+x.term+'</h3><span class="chip">'+x.cat+'</span><p>'+x.def+'</p><p><b>In carrozzeria:</b> '+x.use+'</p></div>');
        if(x.photo){ const img=document.createElement('img'); img.className='gphoto'; img.alt=x.term+' nel laboratorio'; img.loading='lazy'; card.querySelector('.gic').replaceWith(img); LAB.setPhoto(img,x.photo); }
        if(x.station && LAB.stations[x.station]){
          const b = LAB.el('button','btn','Vai a '+LAB.stations[x.station].short.toLowerCase()); b.onclick = ()=>LAB.openStationView(x.station);
          card.lastChild.appendChild(b);
        }
        list.appendChild(card);
      });
    }
    q.addEventListener('input', update);
    box.querySelector('.gcats').onclick = e=>{ const b = e.target.closest('[data-c]'); if(b){ setCat(b.dataset.c); update(); } };
    update();
  }

  LAB.tools.add('glossario', {name:'Glossario illustrato', icon:'info', text:'Attrezzi, prodotti e termini tecnici, con ricerca.', render});
})();
