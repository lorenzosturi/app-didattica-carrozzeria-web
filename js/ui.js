/* ===== INTERFACCIA COMUNE: intestazione, barra DPI, registro errori, modali, scheda tecnica ===== */
(function(){
  const LAB = window.LAB;
  const $ = (s,r)=> (r||document).querySelector(s);
  LAB.$ = $;
  LAB.el = function(tag, cls, html){ const e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; };

  /* ---- Modale generica (alert/confirm non funzionano nel frame) ---- */
  LAB.modal = function(html, buttons){
    const bg = LAB.el('div','modalbg'); const m = LAB.el('div','modal'); m.innerHTML = html;
    const bar = LAB.el('div','btns');
    const close = ()=>{ bg.remove(); if(!document.querySelector('.modalbg')) document.body.classList.remove('lock'); };
    (buttons||[{label:'OK', cls:'blue'}]).forEach(b=>{
      const bt = LAB.el('button','btn '+(b.cls||''), b.label);
      // keep: la finestra resta aperta se fn ritorna false (dati non validi)
      bt.onclick = ()=>{ if(b.keep){ if(b.fn() !== false) close(); return; } close(); if(b.fn) b.fn(); };
      bar.appendChild(bt);
    });
    m.appendChild(bar); m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true'); bg.appendChild(m); document.body.appendChild(bg);
    document.body.classList.add('lock');   // la pagina dietro non scorre mentre la modale è aperta
    bar.querySelector('button').focus(); return bg;
  };

  /* su telefono scorre la pagina intera: a ogni cambio schermata si riparte dall'alto,
     altrimenti la nuova vista si apre a metà scroll, con titolo e comandi fuori schermo */
  LAB.scrollTop = function(){ window.scrollTo(0,0); const v = $('#view'); if(v) v.scrollTop = 0; };
  LAB.scrollToEl = function(el){
    if(!el) return;
    if(window.innerWidth<=760) window.scrollTo({top:Math.max(0, el.getBoundingClientRect().top+window.scrollY-76), behavior:'smooth'});
    else el.scrollIntoView({block:'start'});
  };
  const isPhone = ()=> window.innerWidth<=760 || (window.innerHeight<=540 && window.matchMedia('(pointer:coarse)').matches);

  /* ---- Costruzione scheletro ---- */
  LAB.buildShell = function(){
    const app = $('#app');
    app.innerHTML = '';
    const hdr = LAB.el('div','hdr');
    hdr.innerHTML = '<div class="brand"><h1>Laboratorio di Carrozzeria<small>Didattica interattiva · CFP ENAIP Magenta</small></h1></div>';
    const seg = LAB.el('div','seg'); seg.id='modeseg'; seg.setAttribute('role','group'); seg.setAttribute('aria-label','Modalità');
    // l'insegnante apre l'app con ?modo=verifica: lo studente non può passare alla Lezione
    const locked = /[?&]modo=verifica\b/.test(location.search);
    if(locked) LAB.state.mode = 'verifica';
    seg.innerHTML = (locked?'':'<button data-m="lezione">LEZIONE (GUIDATA)</button>')+'<button data-m="verifica">VERIFICA</button>';
    seg.onclick = e=>{
      const b = e.target.closest('button'); if(!b) return;
      const m = b.dataset.m; if(m===LAB.state.mode) return;
      const inEx = LAB.state.exerciseActive;   // esercitazione o scenario
      const inQuiz = !!(LAB.state.quiz && LAB.state.quiz.active && LAB.state.quiz.active());
      if(inEx || inQuiz){
        LAB.modal('<h2 class="kr">CAMBIARE MODALITÀ?</h2><p>CAMBIANDO MODALITÀ '+(inEx?'L\'ESERCITAZIONE IN CORSO':'IL QUIZ IN CORSO')+' <span class="kr">RICOMINCIA DA ZERO</span>.</p>',
          [{label:'SÌ, CAMBIA', cls:'red', fn:()=>{ LAB.setMode(m); if(inEx) LAB.emit('restart'); }},{label:'ANNULLA'}]);
      } else LAB.setMode(m);
    };
    hdr.appendChild(seg);
    const cb = LAB.el('div','coinbadge'); cb.id='coinbadge'; hdr.appendChild(cb);
    const sb = LAB.el('button','hbtn namebtn'); sb.id='stbtn'; sb.innerHTML = LAB.icon('utente')+'<span></span>'; sb.lastChild.textContent = LAB.student||'INSERISCI IL TUO NOME';
    sb.onclick = ()=>LAB.askName();
    hdr.appendChild(sb);
    const pb = LAB.el('button','hbtn profbtn','Professore'); pb.id='profbtn';
    pb.onclick = ()=>LAB.prof.enter();
    hdr.appendChild(pb);
    const xb = LAB.el('button','hbtn exportbtn',LAB.icon('scarica')+'<span class="full-lab">Esporta</span><span class="short-lab">CSV</span>');
    xb.setAttribute('aria-label','Esporta risultati'); xb.title = 'Esporta risultati (CSV)';
    xb.onclick = ()=>{ if(!LAB.exportResults()) LAB.modal('<h2>NESSUN RISULTATO</h2><p>COMPLETA UNA PROVA O UN QUIZ: I RISULTATI SI SALVANO DA SOLI.</p>'); };
    hdr.appendChild(xb);
    const lc = LAB.el('button','hbtn lcbtn','Aa'); lc.title = 'Testo tutto maiuscolo / normale'; lc.setAttribute('aria-label','Testo tutto maiuscolo');
    const setCaps = on => { document.body.classList.toggle('caps', on); lc.setAttribute('aria-pressed', on); LAB.store.set('lab.caps', on); };
    setCaps(!!LAB.store.get('lab.caps', false));
    lc.onclick = ()=>setCaps(!document.body.classList.contains('caps'));
    hdr.appendChild(lc);
    const sc = LAB.el('div','score'); sc.id='score'; sc.style.display='none'; hdr.appendChild(sc);
    const eb = LAB.el('button','hbtn errbtn'); eb.id='errbtn'; eb.onclick=()=>LAB.toggleDrawer(true); hdr.appendChild(eb);
    const endb = LAB.el('button','hbtn endbtn', LAB.icon('uscita')+'<span>Termina sessione</span>'); endb.id='endbtn';
    endb.title = 'Chiude la sessione dello studente e torna alla schermata iniziale';
    endb.onclick = ()=>LAB.endSession();
    hdr.appendChild(endb);
    app.appendChild(hdr);

    const dpi = LAB.el('div','dpibar'); dpi.id='dpibar'; app.appendChild(dpi);
    const view = LAB.el('div'); view.id='view'; app.appendChild(view);

    const dr = LAB.el('div','drawer'); dr.id='drawer';
    dr.innerHTML = '<header><h3>REGISTRO ERRORI</h3><button class="btn" id="drclose">CHIUDI</button></header><div class="body" id="drbody"></div>';
    document.body.appendChild(dr);
    $('#drclose').onclick = ()=>LAB.toggleDrawer(false);

    LAB.on('mode', refreshHeader); LAB.on('coins', onCoins); LAB.on('errors', refreshHeader); LAB.on('dpi', renderDpi);
    LAB.on('nav', refreshHeader);
    const later = ()=>setTimeout(()=>{ if(LAB.state.view==='station' && LAB.state.refreshNow) LAB.state.refreshNow(); }, 0);
    LAB.on('dpi', later);
    document.addEventListener('click', e=>{ if(e.target.closest && e.target.closest('#view .ex')) later(); });
    LAB.on('mode', ()=>{ const p = $('#pathbox'); if(LAB.state.view==='map' && p) LAB.path.render(p); else later(); });
    LAB.on('restart', ()=>{ if(LAB.state.restartFn) LAB.state.restartFn(); });
    refreshHeader(); renderDpi();
  };

  /* required = richiesta d'avvio: niente "Annulla", l'app dietro non è usabile finché non c'è nome e cognome */
  LAB.askName = function(intro, required){
    const app = $('#app');
    const save = ()=>{
      const inp = bg.querySelector('#stname');
      if(!LAB.setStudent(inp.value)){
        bg.querySelector('#sterr').hidden = false; inp.setAttribute('aria-invalid','true'); inp.focus(); return false;
      }
      app.inert = false;
      return true;
    };
    const buttons = [{label:'SALVA E INIZIA', cls:'green', keep:true, fn:save}];
    if(!required) buttons.push({label:'ANNULLA'});
    const bg = LAB.modal((intro||'<h2>CHI SEI?</h2><p>SCRIVI NOME E COGNOME: SERVONO PER SALVARE MONETE, RECORD E RISULTATI DI OGNI STUDENTE.</p>')+
      '<input id="stname" maxlength="40" autocomplete="name" autocapitalize="words" enterkeyhint="done" aria-label="Nome e cognome" aria-describedby="sterr" placeholder="NOME E COGNOME">'+
      '<p id="sterr" class="kr" role="alert" hidden>SERVONO DUE PAROLE: NOME E COGNOME.</p>', buttons);
    const inp = bg.querySelector('#stname'); inp.value = LAB.student;
    inp.addEventListener('keydown', e=>{ if(e.key==='Enter'){ e.preventDefault(); bg.querySelector('.btns .btn').click(); } });
    if(required) app.inert = true;
    setTimeout(()=>inp.focus(), 60);
    return bg;
  };

  /* all'avvio: chiede il nome una sola volta (anche dopo "Termina sessione") */
  LAB.requireName = function(){
    let ended = false;
    try{ ended = !!sessionStorage.getItem('lab.ended'); sessionStorage.removeItem('lab.ended'); }catch(e){}
    if(LAB.isNamed()) return;
    LAB.askName(ended ? '<h2 class="kg">SESSIONE TERMINATA</h2><p>MONETE, RECORD E RISULTATI SONO SALVATI. <b>CHI INIZIA ADESSO?</b> SCRIVI NOME E COGNOME.</p>' : '', true);
  };

  /* TERMINE SESSIONE: conferma sempre, più esplicita se un'attività è in corso.
     Risultati e monete già ottenuti restano salvati sotto il nome dello studente. */
  LAB.endSession = function(){
    const st = LAB.state;
    const inEx = st.exerciseActive;
    const inQuiz = !!(st.quiz && st.quiz.active && st.quiz.active());
    const busy = inEx || inQuiz;
    const who = LAB.student ? 'DI <b>'+LAB.student.replace(/[<>&]/g,'')+'</b> ' : '';
    const hasResults = LAB.store.get('lab.results', []).length>0;
    const finish = exported=>{
      LAB.stopCurrent(); LAB.clearSession();
      try{ sessionStorage.setItem('lab.ended','1'); sessionStorage.removeItem('lab.entered'); sessionStorage.removeItem('lab.named'); }catch(e){}   // il prossimo trova la porta chiusa
      setTimeout(()=>location.reload(), exported?700:0);   // lascia partire il download del CSV
    };
    const buttons = [{label:'ANNULLA'}];
    if(hasResults) buttons.push({label:'ESPORTA RISULTATI E TERMINA', cls:'blue', fn:()=>finish(LAB.exportResults())});
    buttons.push({label:'TERMINA SESSIONE', cls:'red', fn:()=>finish(false)});
    LAB.modal('<h2 class="kr">TERMINARE LA SESSIONE '+who+'?</h2>'+
      (busy ? '<p><span class="kr">ATTENZIONE:</span> '+(inEx?'L\'ESERCITAZIONE':'IL QUIZ')+' IN CORSO VIENE INTERROTTO E <b>NON</b> VIENE SALVATO.</p>' : '')+
      '<p>MONETE, RECORD E RISULTATI GIÀ COMPLETATI RESTANO SALVATI'+(LAB.student?' SOTTO IL NOME DI <b>'+LAB.student.replace(/[<>&]/g,'')+'</b>':'')+'. '+
      'SI TORNA ALLA SCHERMATA INIZIALE E SI CHIEDE IL NOME DEL PROSSIMO STUDENTE.</p>', buttons);
  };

  /* su telefono, scelto l'attrezzo si porta in vista il veicolo: niente scroll a mano tra elenco e scena */
  document.addEventListener('click', e=>{
    if(!isPhone()) return;
    const b = e.target.closest && e.target.closest('.pal .tbtn');
    if(!b || b.classList.contains('optbtn')) return;
    const stage = document.querySelector('.stagebox');
    if(stage) setTimeout(()=>LAB.scrollToEl(stage), 80);
  });

  function onCoins(d){
    refreshHeader();
    if(!d) return;
    const cb = document.getElementById('coinbadge'); if(!cb) return;
    const f = document.createElement('div'); f.className = 'coinfloat '+(d>0?'up':'down'); f.textContent = (d>0?'+':'')+d;
    cb.appendChild(f); setTimeout(()=>{ try{ f.remove(); }catch(e){} }, 1600);
    cb.classList.remove('pop'); void cb.offsetWidth; cb.classList.add('pop');
  }
  function refreshHeader(){
    const st = LAB.state;
    document.querySelectorAll('#modeseg button').forEach(b=>{
      b.className = b.dataset.m===st.mode ? 'on '+st.mode : '';
      b.setAttribute('aria-pressed', b.dataset.m===st.mode);
    });
    const sid = st.stationId, inSt = st.view==='station' && sid;
    const n = inSt ? LAB.runErrors(sid).length : 0;
    $('#errbtn').innerHTML = '<span class="full-lab">REGISTRO ERRORI</span><span class="short-lab">ERRORI</span>'+(n?'<span class="n">'+n+'</span>':'');
    const cbd = $('#coinbadge'); if(cbd){ let v = cbd.querySelector('.cv'); if(!v){ cbd.innerHTML = LAB.icon('moneta')+'<span class="cv"></span><span class="sr"> monete</span>'; v = cbd.querySelector('.cv'); } v.textContent = LAB.coins.total(); }
    const sc = $('#score');
    if(inSt && st.mode==='verifica'){
      const v = LAB.score(sid); sc.style.display=''; sc.className='score'+(v<60?' low':''); sc.textContent='PUNTEGGIO: '+v+'/100';
    } else sc.style.display='none';
    renderDrawer();
  }

  function renderDpi(){
    const bar = $('#dpibar'); if(!bar) return;
    const st = LAB.state, need = (st.mode==='lezione') ? (st.needed||[]) : [];
    const had = bar.contains(document.activeElement) && document.activeElement.dataset.dpi;
    bar.innerHTML = '<span class="lab"><span class="full-lab">DPI OBBLIGATORI:</span><span class="short-lab">DPI obbligatori</span></span>';
    LAB.DPI.forEach(d=>{
      const b = LAB.el('button','dpi'+(st.dpi.has(d.id)?' on':'')+(need.includes(d.id)?' need':''));
      b.innerHTML = '<span class="ic">'+LAB.icon(d.id)+'</span><span>'+d.label+'</span>';
      b.onclick = ()=>LAB.toggleDpi(d.id);
      b.title = d.why; b.setAttribute('aria-pressed', st.dpi.has(d.id)); b.dataset.dpi = d.id;
      bar.appendChild(b);
    });
    bar.appendChild(LAB.el('span','cnt', st.dpi.size+'/'+LAB.DPI.length+' INDOSSATI'));
    if(had) bar.querySelector('[data-dpi="'+had+'"]').focus();
  }

  LAB.toggleDrawer = function(open){ $('#drawer').classList.toggle('open', open); document.body.classList.toggle('lock', open); if(open){ renderDrawer(); $('#drclose').focus(); } };
  document.addEventListener('keydown', e=>{ const d = $('#drawer'); if(e.key==='Escape' && d && d.classList.contains('open')){ LAB.toggleDrawer(false); $('#errbtn').focus(); } });
  function renderDrawer(){
    const body = $('#drbody'); if(!body) return;
    const st = LAB.state, sid = st.stationId;
    const list = sid ? LAB.runErrors(sid) : [];
    if(!list.length){ body.innerHTML = '<p class="kg">NESSUN ERRORE REGISTRATO. OTTIMO!</p>'; return; }
    body.innerHTML = list.slice().reverse().map(e=>
      '<div class="erow"><span class="p">'+(e.penalty?'-'+e.penalty:(e.mode==='lezione'?'LEZIONE':'0'))+'</span><b class="kr">'+e.title+'</b>'+
      '<div>'+e.msg+'</div><div class="m">'+new Date(e.t).toLocaleTimeString('it-IT')+'</div></div>').join('');
  }

  /* ---- Scheda tecnica (comune a tutte le postazioni) ---- */
  LAB.renderScheda = function(def){
    const s = def.scheda, root = LAB.el('div');
    const li = a => a.map(x=>'<li>'+x+'</li>').join('');
    let h = '<div class="grid2">';
    h += '<div class="card"><h3>OBIETTIVI</h3><ul>'+li(s.obiettivi)+'</ul></div>';
    h += '<div class="card green"><h3>SEQUENZA OPERATIVA</h3><ol>'+li(s.sequenza)+'</ol></div>';
    h += '<div class="card"><h3>DPI OBBLIGATORI</h3><div class="chips">'+s.dpi.map(id=>{
      const d=LAB.dpiById(id); return '<span class="chip">'+LAB.icon(d.id)+''+d.label+'</span>';}).join('')+'</div>'+
      (s.dpiNote?'<p>'+s.dpiNote+'</p>':'')+'</div>';
    h += '<div class="card"><h3>ATTREZZATURE E MATERIALI</h3><ul>'+li(s.attrezzi)+'</ul></div>';
    h += '<div class="card red"><h3>ERRORI FREQUENTI</h3><ul>'+li(s.errori)+'</ul></div>';
    (s.extra||[]).forEach(c=>{ h += '<div class="card '+(c.cls||'')+'"><h3>'+c.t+'</h3><ul>'+li(c.items)+'</ul></div>'; });
    if(s.dati) h += '<div class="card"><h3>DATI TECNICI</h3><ul>'+li(s.dati)+'</ul></div>';
    if(s.fonti) h += '<div class="card"><h3>FONTI</h3><div class="src">'+s.fonti+'</div><div class="src">Veicolo 3D: '+LAB.vehicles.credit(LAB.vehicles.current())+'</div></div>';
    h += '</div>';
    root.innerHTML = h;
    const FOTO = {
      smontaggio:[['cassetti-chiavi','Chiavi ordinate nel cassetto: si prende e si rimette a posto.'],['cassetti-cacciaviti','Cacciaviti, bussole e punzoni per smontare senza danni.']],
      lattoneria:[['martelli-tassi','Martelli e tassi veri del laboratorio.'],['armadio-lattoneria','L\'armadio della lattoneria.'],['banco-morse','Banco con morse per lavorare la lamiera.']],
      carteggiatura:[['levigatrice','Levigatrice rotorbitale del laboratorio.'],['disco-abrasivo','Disco abrasivo: i fori servono all\'aspirazione della polvere.'],['armadio-stucco','Stucco e carte abrasive, ogni cosa al suo posto.']],
      incartamento:[['banco-alto','Banco libero e pulito prima di mascherare.'],['detailing','Prodotti di finitura e detailing.']],
      verniciatura:[['pistola','Pistola a spruzzo: regolazioni di ventaglio, prodotto e aria.'],['armadio-vernici','Fondi, trasparenti, sgrassanti e pistole.']]
    }[def.id] || [];
    if(FOTO.length){
      const sec = LAB.el('section','stationphotos'); sec.appendChild(LAB.el('h3','sect','Nel laboratorio vero'));
      const gal = LAB.el('div','labgallery'); FOTO.forEach(([id,cap])=>gal.appendChild(LAB.photoFigure(id,cap)));
      sec.appendChild(gal); root.insertBefore(sec, root.firstChild);
    }
    return root;
  };

  /* ---- Contenitore postazione con linguetta SCHEDA / ESERCITAZIONE ---- */
  LAB.openStationView = function(id, tab){
    const def = LAB.stations[id], st = LAB.state;
    if(!LAB.active().includes(id)){ LAB.showMap(); return; }   // fase non assegnata dal professore
    LAB.stopCurrent();
    st.stationId = id; st.view = 'station'; st.exerciseActive = false; st.needed = []; st.lastStation = id; document.body.classList.remove('inex');
    const view = $('#view'); view.innerHTML = '';
    const box = LAB.el('div','station'); box.dataset.st = id;
    const head = LAB.el('div','sthead');
    const back = LAB.el('button','btn back','<span aria-hidden="true">←</span> Torna al percorso'); back.onclick = ()=>LAB.showMap();
    head.appendChild(back);
    const badge = LAB.el('span','badge'); head.appendChild(badge);
    const h2 = LAB.el('h2',null,'<span class="num">FASE '+def.num+' DI 6</span> '+def.name); h2.dataset.num = def.num;
    head.appendChild(h2);
    const tabs = LAB.el('div','tabs'); tabs.setAttribute('role','group'); tabs.setAttribute('aria-label','Passi della fase');
    const tS = LAB.el('button','on'), tE = LAB.el('button');
    const hasQuiz = !!(LAB.quizData && LAB.quizData[id]);
    const tQ = LAB.el('button');
    tabs.appendChild(tS); tabs.appendChild(tE); if(hasQuiz) tabs.appendChild(tQ);
    head.appendChild(tabs);
    box.appendChild(head);
    const now = LAB.el('div'); box.appendChild(now);
    const content = LAB.el('div'); box.appendChild(content); view.appendChild(box);
    const setTab = which => { [[tS,'s'],[tE,'e'],[tQ,'q']].forEach(([b,k])=>{ b.className = which===k?'on':''; b.setAttribute('aria-pressed', which===k); which===k ? b.setAttribute('aria-current','step') : b.removeAttribute('aria-current'); }); current = which; document.body.classList.toggle('inex', which==='e'); };
    let current = 's';

    /* stato della fase, linguette e riquadro "Cosa fare ora" (il quiz ha il suo, in quiz.js) */
    function refresh(){
      if(st.stationId!==id || !content.isConnected) return;
      const d = LAB.path.done(id), s = LAB.path.status(id);
      badge.className = 'badge '+s; badge.textContent = {done:'✓ COMPLETATA', cur:'IN CORSO', todo:'DA FARE'}[s];
      const step = (b, n, label, ok) => {
        b.classList.toggle('ok', ok);
        b.innerHTML = '<span class="dot" aria-hidden="true">'+(ok?'✓':n)+'</span><span>'+label+'</span>'+(ok?'<span class="sr"> (fatto)</span>':'');
      };
      step(tS, 1, 'Scheda', current!=='s' || d.ex || d.quiz); step(tE, 2, 'Esercitazione', d.ex); step(tQ, 3, 'Quiz', d.quiz);
      now.hidden = current==='q';
      if(current==='s'){
        if(!d.ex) LAB.path.nowBox(now, 'Leggi la scheda qui sotto, poi fai l\'esercitazione.', 'INIZIA L\'ESERCITAZIONE', showEx);
        else if(!d.quiz) LAB.path.nowBox(now, 'Esercitazione fatta. Per completare la fase manca il quiz.', 'FAI IL QUIZ', showQuiz);
        else { const a = LAB.path.action(id); LAB.path.nowBox(now, 'Questa fase è completata.', a.label, a.fn); }
      } else if(current==='e') exNow(d);
    }
    function exNow(d){
      if(st.exFinished){ const a = LAB.path.action(id); LAB.path.nowBox(now, 'Esercitazione completata.', a.label, a.fn); return; }
      const lez = st.mode==='lezione', miss = lez ? (st.needed||[]).filter(x=>!st.dpi.has(x)) : [];
      const go = sel => () => LAB.scrollToEl(content.querySelector(sel));
      const cur = content.querySelector('.steps li.cur span:last-child');
      const step = cur && lez ? '<b>'+cur.textContent+'</b>: ' : '';
      if(miss.length) LAB.path.nowBox(now, 'Indossa i DPI evidenziati nella barra: <b>'+miss.map(x=>LAB.dpiById(x).label).join(', ')+'</b>.', 'VAI AI DPI',
        ()=>{ LAB.scrollToEl($('#dpibar')); const b = $('#dpibar [data-dpi="'+miss[0]+'"]'); if(b) b.focus({preventScroll:true}); });
      else if(content.querySelector('.pal .optbtn')) LAB.path.nowBox(now, step+'rispondi alla domanda.', 'VAI ALLA DOMANDA', go('.pal h5'));
      else LAB.path.nowBox(now, lez ? step+'scegli l\'attrezzo, poi lavora sul veicolo.' : 'Scegli DPI, attrezzo e operazione, poi lavora sul veicolo.', 'VAI AGLI ATTREZZI', go('.pal'));
    }
    st.refreshNow = refresh;

    function showScheda(){
      LAB.stopCurrent(); setTab('s'); st.exerciseActive = false; LAB.setNeeded([]);
      content.innerHTML=''; content.appendChild(LAB.renderScheda(def)); LAB.emit('nav'); refresh(); LAB.scrollTop();
    }
    function showEx(){
      LAB.stopCurrent(); setTab('e'); content.innerHTML='';
      st.exerciseActive = true; st.exFinished = false;
      LAB.newRun(id);
      st.current = def;
      def.mount(content, {});
      LAB.emit('nav'); refresh(); LAB.scrollTop();
    }
    function showQuiz(){
      LAB.stopCurrent(); setTab('q'); st.exerciseActive = false; LAB.setNeeded([]); content.innerHTML='';
      st.quiz = LAB.mountQuiz(content, Object.assign({stationId:id}, LAB.quizData[id]));
      LAB.emit('nav'); refresh(); LAB.scrollTop();
    }
    tS.onclick = showScheda; tE.onclick = showEx; tQ.onclick = showQuiz;
    st.restartFn = ()=>{ if(st.view==='station' && st.stationId===id && st.exerciseActive){ showEx(); } };
    if(tab==='e') showEx(); else if(hasQuiz && (tab==='q' || def.startOnQuiz)) showQuiz(); else showScheda();
  };

  /* ferma esercitazione o quiz in corso */
  LAB.stopCurrent = function(){
    const st = LAB.state;
    if(LAB.viewer3d) LAB.viewer3d.disposeAll();
    if(st.current && st.current.unmount){ try{ st.current.unmount(); }catch(e){} }
    st.current = null;
    if(st.quiz && st.quiz.unmount){ try{ st.quiz.unmount(); }catch(e){} }
    st.quiz = null;
  };

  LAB.showMap = function(){
    const st = LAB.state;
    LAB.stopCurrent(); document.body.classList.remove('inex'); st.view='map'; st.stationId=null; st.exerciseActive=false; st.needed=[];
    LAB.renderMap($('#view')); LAB.emit('nav'); LAB.emit('dpi'); LAB.scrollTop();
  };
})();
