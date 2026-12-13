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

    /* home: saluto, "Continua da qui", avanzamento e le 6 fasi */
    render(box){
      const n = P.count(), next = P.next(), LABEL = {done:'✓ COMPLETATA', cur:'IN CORSO', todo:'DA FARE'};
      const mode = LAB.state.mode==='verifica' ? 'Verifica' : 'Lezione';
      box.innerHTML = '<header class="greet"><p class="eyebrow">Modalità '+mode+'</p>'+
        '<h2>'+(LAB.student ? 'Ciao, '+esc(LAB.student) : 'Benvenuto in officina')+'</h2>'+
        '<p>Sei fasi, dalla portiera smontata alla vernice finita.</p></header>';
      const hero = LAB.el('div','hero'), now = LAB.el('div'); box.appendChild(hero); hero.appendChild(now);
      if(!next) P.nowBox(now, '<strong>Percorso completato</strong>Controlla il riepilogo, poi esporta o termina.', 'VEDI IL RIEPILOGO FINALE', P.summary, 'Continua da qui');
      else {
        const started = P.status(next.sid)==='cur';
        P.nowBox(now, '<em>Fase '+num(next.sid)+' di 6</em><strong>'+name(next.sid)+'</strong>'+LEARN[next.sid],
          (started?'Riprendi':'Inizia')+' la fase '+num(next.sid), ()=>LAB.openStationView(next.sid, next.tab), 'Continua da qui');
      }
      hero.appendChild(LAB.el('div','progresscard',
        '<div class="ring" style="--p:'+n+'" role="progressbar" aria-label="Fasi completate" aria-valuemin="0" aria-valuemax="6" aria-valuenow="'+n+'"><span>'+n+'/6</span></div>'+
        '<p><strong>Il tuo avanzamento</strong>'+n+' di 6 fasi completate<br>Da completare: '+(6-n)+'</p>'));
      box.appendChild(LAB.el('h3','sect','Il tuo percorso'));
      const ol = LAB.el('ol','path');
      LAB.order.forEach(id=>{
        const s = P.status(id), d = P.done(id), li = LAB.el('li',s);
        const mark = (label, v) => '<span class="mark'+(v?' ok':'')+'">'+(v?'✓ ':'○ ')+label+'<span class="sr">: '+(v?'fatto':'da fare')+'</span></span>';
        const b = LAB.el('button', s, '<span class="n">'+(s==='done'?'✓':num(id))+'</span><span class="ic">'+LAB.icon(id)+'</span>'+
          '<span class="t">'+name(id)+'<small>'+LEARN[id]+'</small></span>'+
          '<span class="meta"><span class="badge '+s+'">'+LABEL[s]+'</span>'+mark('Esercitazione',d.ex)+mark('Quiz',d.quiz)+'</span>');
        b.onclick = ()=>LAB.openStationView(id); li.appendChild(b); ol.appendChild(li);
      });
      box.appendChild(ol);
    }
  };
})();
