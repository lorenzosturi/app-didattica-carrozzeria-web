/* ===== PERCORSO GUIDATO =====
   6 fasi (= postazioni). Una fase è completata con esercitazione + un livello di quiz. Nessuna fase è bloccata.
   L'avanzamento si ricava dai risultati già salvati (per studente e per modalità): niente dati nuovi.
   shortcut: lab.results tiene gli ultimi 1000 risultati del PC; se non bastano, salvare l'avanzamento per studente. */
(function(){
  const LAB = window.LAB;
  const esc = s => String(s).replace(/[<>&]/g,'');
  const name = id => LAB.stations[id].short;
  const num = id => LAB.order.indexOf(id)+1;
  const LEARN = {
    smontaggio:'Smontare la portiera senza danni, nell\'ordine giusto.',
    lattoneria:'Leggere l\'ammaccatura e riportare in forma la lamiera.',
    levabolli:'Togliere i bolli a freddo, senza stucco né vernice.',
    carteggiatura:'Preparare il fondo: grane, stucco e livellamento.',
    incartamento:'Mascherare bene ciò che non va verniciato.',
    verniciatura:'Applicare fondo, base e trasparente in sicurezza.'
  };
  const mine = () => LAB.store.get('lab.results', []).filter(r=>(r.student||'')===LAB.student && r.mode===LAB.state.mode);
  /* dove sta il pulsante di ogni fase sull'auto 3D: [posizione in frazioni dell'ingombro, verso della superficie].
     x -1 = fianco destro, y 1 = tetto, z 1 = muso (vedi LAB.viewer3d, opzione pins) */
  const PINS = {
    smontaggio:   [[-.98,.25,.1],  [-1,0,0]],
    lattoneria:   [[-1,-.3,-.25],  [-1,0,0]],
    levabolli:    [[0,.92,-.15],   [0,1,0]],
    carteggiatura:[[-.95,-.05,-.72],[-1,0,0]],
    incartamento: [[-.35,-.35,.98],[0,0,1]],
    verniciatura: [[0,.35,.62],    [0,1,0]]
  };

  let car3d = null;
  function vehicle(){
    const fig = LAB.el('figure','car'), pins = [];
    fig.setAttribute('aria-label','Auto in 3D con i punti di lavoro delle sei fasi');
    LAB.order.forEach(id=>{
      const nx = P.next(), b = LAB.el('button','pin '+P.status(id)+(nx&&nx.sid===id?' next':''), P.status(id)==='done' ? '✓' : String(num(id)));
      b.type = 'button'; b.dataset.st = id;
      b.title = name(id); b.setAttribute('aria-label','Apri la fase '+num(id)+': '+name(id));
      b.onclick = ()=>LAB.openStationView(id); fig.appendChild(b); pins.push({el:b, at:PINS[id][0], n:PINS[id][1]});
    });
    const COLORS = [['Grigio','#6b7280'],['Rosso','#b00000'],['Blu','#0b3d91'],['Verde','#0e6b3a'],['Giallo','#e8a812'],['Arancio','#d35400'],['Nero','#15181c'],['Bianco','#e8e8e6']];
    const FINISHES = [['lucido','Lucido'],['opaco','Opaco'],['metallizzato','Metallizzato']];
    const saved = LAB.store.get('lab.paint', null);
    // versione 2: il nuovo default grigio metallizzato sostituisce il vecchio rosso lucido salvato automaticamente
    const paint = {color: saved&&saved.version===2&&/^#[0-9a-f]{6}$/i.test(saved.color||'') ? saved.color.toLowerCase() : '#6b7280',
                   finish: saved&&saved.version===2&&FINISHES.some(f=>f[0]===saved.finish) ? saved.finish : 'metallizzato'};
    if(car3d) car3d.unmount();   // la home si ridisegna anche al cambio modalità
    const note = LAB.el('p','car-msg'), caption = LAB.el('figcaption');
    note.setAttribute('role','status'); note.hidden = true;
    const several = LAB.vehicles.list().length>1;
    car3d = LAB.viewer3d.mount(fig, {view:'hero', pins, paint,
      onReady:({paintable})=>{ note.hidden = paintable; note.textContent = paintable ? '' : 'Carrozzeria non riconosciuta su questo modello: colore e finitura non applicati.'; },
      onFail:()=>{
        if(several){ fig.classList.add('err'); note.hidden = false; note.textContent = 'Vista 3D di questo veicolo non disponibile. Scegline un altro, oppure apri le fasi dall\'elenco «Il tuo percorso».'; return; }
        fig.className = 'car off'; fig.removeAttribute('aria-label');
        fig.innerHTML = '<p>Vista 3D non disponibile su questo dispositivo. Le sei fasi si aprono dall\'elenco «Il tuo percorso».</p>';
      }});
    /* due tendine, una sola aperta per volta */
    const tools = LAB.el('div','cartools'), panels = [];
    function dropdown(cls, html, id, what){
      const toggle = LAB.el('button', cls, html), bar = LAB.el('div','paintbar');
      toggle.type='button'; toggle.setAttribute('aria-controls',id); bar.id=id; bar.hidden=true; bar.setAttribute('role','group'); bar.setAttribute('aria-label',what);
      const open = on=>{ bar.hidden=!on; toggle.setAttribute('aria-expanded',String(on)); toggle.setAttribute('aria-label',(on?'Chiudi':'Apri')+' la scelta: '+what); };
      toggle.onclick=()=>{ const on = bar.hidden; panels.forEach(f=>f(false)); open(on); };
      panels.push(open); open(false); tools.appendChild(toggle); return {toggle, bar};
    }
    const {toggle, bar} = dropdown('paint-toggle','<span aria-hidden="true"></span>COLORE','paint-panel','colore e finitura della carrozzeria');
    const veh = dropdown('paint-toggle veh-toggle','VEICOLO','vehicle-panel','veicolo');
    veh.bar.classList.add('vehbar');
    const mark = ()=>{ const v = LAB.vehicles.current();
      veh.bar.querySelectorAll('button').forEach(b=>{ const on = b.dataset.v===v.id; b.setAttribute('aria-pressed',String(on)); on ? b.setAttribute('aria-current','true') : b.removeAttribute('aria-current'); });
      caption.textContent = LAB.vehicles.credit(v); };
    LAB.vehicles.list().forEach(v=>{
      const b = LAB.el('button','veh-item'); b.type='button'; b.dataset.v=v.id;
      b.appendChild(LAB.el('strong')).textContent = v.name;
      b.appendChild(LAB.el('small')).textContent = v.author+' · '+v.license;
      b.onclick = ()=>{ if(!LAB.vehicles.select(v.id)) return; fig.classList.remove('err'); note.hidden = true; mark(); car3d.setVehicle(v.id); };
      veh.bar.appendChild(b);
    });
    mark();
    const sw = LAB.el('div','swatches'), fin = LAB.el('div','finishes'), rgb = LAB.el('div','rgb');
    rgb.innerHTML = '<strong>RGB</strong>';
    const rgbInputs = ['R','G','B'].map((label,i)=>{
      const row = LAB.el('label','rgb-row','<span>'+label+'</span>');
      const range = document.createElement('input'); range.type='range'; range.min='0'; range.max='255'; range.step='1';
      range.setAttribute('aria-label','Canale '+label+' da 0 a 255');
      const num = document.createElement('input'); num.type='number'; num.min='0'; num.max='255'; num.step='1'; num.inputMode='numeric';
      num.setAttribute('aria-label','Valore '+label+' da 0 a 255');
      const set = v=>{ if(v===''||!Number.isFinite(Number(v))) return;
        const parts=[1,3,5].map(k=>parseInt(paint.color.slice(k,k+2),16));
        parts[i]=Math.max(0,Math.min(255,Math.round(Number(v))));
        paint.color='#'+parts.map(x=>x.toString(16).padStart(2,'0')).join(''); apply(); };
      range.oninput=()=>set(range.value); num.oninput=()=>set(num.value); num.onchange=()=>apply();
      row.appendChild(range); row.appendChild(num); rgb.appendChild(row); return {range,num};
    });
    const apply = ()=>{ LAB.store.set('lab.paint', {version:2,...paint}); car3d.paint({...paint});
      toggle.querySelector('span').style.background=paint.color;
      sw.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.c===paint.color)));
      fin.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.f===paint.finish)));
      rgbInputs.forEach(({range,num},i)=>{ const v=parseInt(paint.color.slice(1+i*2,3+i*2),16); range.value=v; if(document.activeElement!==num) num.value=v; }); };
    COLORS.forEach(([label,c])=>{ const b = LAB.el('button','swatch'); b.type='button'; b.dataset.c=c; b.style.background=c;
      b.title = label; b.setAttribute('aria-label','Colore '+label); b.onclick=()=>{ paint.color=c; apply(); }; sw.appendChild(b); });
    FINISHES.forEach(([f,label])=>{ const b = LAB.el('button','finish',label); b.type='button'; b.dataset.f=f;
      b.onclick=()=>{ paint.finish=f; apply(); }; fin.appendChild(b); });
    bar.appendChild(sw); bar.appendChild(fin); bar.appendChild(rgb);
    fig.appendChild(tools); fig.appendChild(bar); fig.appendChild(veh.bar); apply();
    fig.appendChild(note); fig.appendChild(caption);
    return fig;
  }

  const P = LAB.path = {
    done(sid){
      const r = mine().filter(x=>x.station===sid);
      return {ex:r.some(x=>x.kind==='esercitazione'), quiz:r.some(x=>x.kind==='quiz')};
    },
    status(sid){
      const d = P.done(sid);
      return d.ex&&d.quiz ? 'done' : (d.ex||d.quiz||LAB.state.lastStation===sid) ? 'cur' : 'todo';
    },
    count(){ return LAB.order.filter(id=>P.status(id)==='done').length; },
    /* prossimo passo: prima si chiude la fase "from", poi la prima incompleta che segue (ripartendo dall'inizio).
       Ritorna {sid, tab:'s'|'e'|'q'} oppure null se il percorso è finito. */
    next(from){
      const n = LAB.order.length, i = from ? LAB.order.indexOf(from) : 0;
      for(let k=0;k<n;k++){
        const sid = LAB.order[(i+k)%n], d = P.done(sid);
        if(d.ex && d.quiz) continue;
        return {sid:sid, tab: !d.ex&&!d.quiz&&sid!==from ? 's' : !d.ex ? 'e' : 'q'};
      }
      return null;
    },
    /* pulsante principale "continua": etichetta e azione, a partire dalla fase "from" */
    action(from){
      const x = P.next(from);
      if(!x) return {label:'VEDI IL RIEPILOGO FINALE', fn:()=>P.summary()};
      const where = 'FASE '+num(x.sid)+' DI 6 · '+name(x.sid);
      const verb = x.sid!==from ? 'CONTINUA ALLA FASE SUCCESSIVA' : x.tab==='q' ? 'CONTINUA: FAI IL QUIZ' : 'CONTINUA: FAI L\'ESERCITAZIONE';
      return {label:verb+'<small>'+where+'</small>', fn:()=>LAB.openStationView(x.sid, x.tab)};
    },

    /* riquadro "Cosa fare ora": una frase e un solo pulsante grande */
    nowBox(box, text, label, fn, title){
      box.className = 'now';
      box.innerHTML = '<div><h3>'+(title||'COSA FARE ORA')+'</h3><p>'+text+'</p></div>';
      const b = LAB.el('button','btn primary', label); b.onclick = fn; box.appendChild(b);
    },

    successButtons(sid){
      return [Object.assign({cls:'primary'}, P.action(sid)),
        {label:'RIVEDI QUESTA FASE', fn:()=>LAB.openStationView(sid,'s')},
        {label:'TORNA AL PERCORSO', fn:()=>LAB.showMap()}];
    },
    successTitle(sid, kind){
      if(!P.next(sid)) return 'HAI COMPLETATO IL PERCORSO';
      return P.status(sid)==='done' ? 'FASE '+num(sid)+' DI 6 COMPLETATA' : kind+' COMPLETAT'+(kind==='QUIZ'?'O':'A');
    },

    /* fine esercitazione: i pulsanti stanno sopra i dettagli, così sono visibili anche su telefono */
    completeExercise(sid, details){
      LAB.state.exFinished = true;
      const bg = LAB.modal('<h2 class="kg">'+P.successTitle(sid,'ESERCITAZIONE')+'</h2><div class="details">'+details+'</div>',
        P.successButtons(sid).concat([
          {label:'RIPETI L\'ESERCITAZIONE', cls:'minor', fn:()=>LAB.emit('restart')},
          {label:'VEDI REGISTRO ERRORI', cls:'minor', fn:()=>LAB.toggleDrawer(true)}]));
      const m = bg.querySelector('.modal'); m.insertBefore(m.querySelector('.btns'), m.querySelector('.details'));
      m.querySelector('.btns button').focus();   // spostando i pulsanti il focus si perde
      if(LAB.state.refreshNow) LAB.state.refreshNow();
    },

    summary(){
      const all = mine();
      const rows = LAB.order.map(id=>{
        const r = all.filter(x=>x.station===id), q = r.filter(x=>x.kind==='quiz'), e = r.filter(x=>x.kind==='esercitazione').pop();
        const best = q.reduce((a,x)=>!a||x.score>a.score?x:a, null);
        return '<li><b>'+name(id)+'</b>: '+(e?'esercitazione fatta (errori: '+e.errors+')':'esercitazione da fare')+
          ' · '+(best?'quiz '+best.score+'/'+best.of:'quiz da fare')+'</li>';
      }).join('');
      LAB.modal('<h2 class="kg">HAI COMPLETATO IL PERCORSO</h2><p>'+(LAB.student?'<b>'+esc(LAB.student)+'</b>, hai':'Hai')+' concluso tutte le 6 fasi.</p><ol>'+rows+'</ol>',
        [{label:'ESPORTA RISULTATI', cls:'primary', fn:()=>{ LAB.exportResults(); P.summary(); }},
         {label:'TERMINA SESSIONE', cls:'red', fn:()=>LAB.endSession()},
         {label:'TORNA AL PERCORSO', fn:()=>LAB.showMap()}]);
    },

    /* home: saluto con anello, veicolo, "Continua da qui" e le 6 fasi */
    render(box){
      const n = P.count(), next = P.next(), LABEL = {done:'✓ COMPLETATA', cur:'IN CORSO', todo:'DA FARE'};
      const mode = LAB.state.mode==='verifica' ? 'Verifica' : 'Lezione';
      // anello a sei segmenti: ognuno si colora quando la sua fase è completata
      const ring = LAB.order.map((id,i)=>(P.status(id)==='done'?'var(--st-'+id+')':'var(--line-2)')+' '+(i*60+3)+'deg '+(i*60+57)+'deg, #0000 0 '+(i*60+63)+'deg').join(',');
      box.innerHTML = '<header class="greet"><div>'+
        '<h2>'+(LAB.student ? 'Ciao, '+esc(LAB.student) : 'Benvenuto in officina')+'</h2>'+
        '<p>Modalità '+mode+': sei fasi, dalla portiera smontata alla vernice finita.</p></div>'+
        '<div class="ring" style="background:conic-gradient(from -3deg,#0000 0 3deg,'+ring+')" role="progressbar" aria-label="Fasi completate" aria-valuemin="0" aria-valuemax="6" aria-valuenow="'+n+'"><span><b>'+n+'</b>di 6</span></div></header>';
      box.appendChild(LAB.photoFigure('interno','Il laboratorio vero: banchi di lavoro e carrelli attrezzi.','labbanner'));
      const hero = LAB.el('div','hero'), now = LAB.el('div'); box.appendChild(hero); hero.appendChild(vehicle()); hero.appendChild(now);
      if(next) now.dataset.st = next.sid;
      if(!next) P.nowBox(now, '<strong>Percorso completato</strong>Controlla il riepilogo, poi esporta o termina.', 'VEDI IL RIEPILOGO FINALE', P.summary, 'Continua da qui');
      else {
        const started = P.status(next.sid)==='cur';
        P.nowBox(now, '<em>Fase '+num(next.sid)+' di 6</em><strong>'+name(next.sid)+'</strong>'+LEARN[next.sid],
          (started?'Riprendi':'Inizia')+' la fase '+num(next.sid), ()=>LAB.openStationView(next.sid, next.tab), 'Continua da qui');
      }
      box.appendChild(LAB.el('h3','sect','Il tuo percorso'));
      const ol = LAB.el('ol','path');
      LAB.order.forEach(id=>{
        const s = P.status(id), d = P.done(id), li = LAB.el('li',s); li.dataset.st = id;
        const mark = (label, v) => '<span class="mark'+(v?' ok':'')+'">'+(v?'✓ ':'○ ')+label+'<span class="sr">: '+(v?'fatto':'da fare')+'</span></span>';
        const b = LAB.el('button', s, '<span class="n">'+(s==='done'?'✓':num(id))+'</span><span class="ic">'+LAB.icon(id)+'</span>'+
          '<span class="t">'+name(id)+'<small>'+LEARN[id]+'</small></span>'+
          '<span class="meta"><span class="badge '+s+'">'+LABEL[s]+'</span>'+mark('Esercitazione',d.ex)+mark('Quiz',d.quiz)+'</span>');
        b.onclick = ()=>LAB.openStationView(id); li.appendChild(b); ol.appendChild(li);
      });
      box.appendChild(ol);
      box.appendChild(LAB.el('h3','sect','Il laboratorio vero'));
      const gal = LAB.el('div','labgallery');
      [['porta','La porta del Laboratorio Carrozzieri'],['porta-sfondo','Ingresso a porta aperta'],['banco-alto','Banco di lavoro con morse, dall\'alto'],['banco-morse','Banco e morse'],['carrello','Carrello attrezzi'],['cassetti-chiavi','Cassetto delle chiavi'],['cassetti-cacciaviti','Cacciaviti, bussole e punzoni'],['martelli-tassi','Martelli e tassi da lattoniere'],['armadio-lattoneria','Armadio lattoneria'],['tiro-lamiera','Pistola di tiro per lamiera'],['levigatrice','Levigatrice rotorbitale'],['disco-abrasivo','Disco abrasivo con fori di aspirazione'],['armadio-stucco','Stucco e carte abrasive'],['detailing','Armadio car detailing'],['armadio-vernici','Vernici, fondi e pistole'],['pistola','Pistola a spruzzo']].forEach(([id,cap])=>gal.appendChild(LAB.photoFigure(id,cap)));
      box.appendChild(gal);
    }
  };
})();
