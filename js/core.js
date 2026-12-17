/* ===== NUCLEO COMUNE =====
   Stato globale, DPI, modalità Lezione/Verifica, registro errori e punteggio.
   Ogni postazione si registra con LAB.defineStation({...}) (vedi js/stations/). */
(function(){
  const LAB = window.LAB = {};

  /* Helper per le parole chiave colorate (BLU = tecnico, ROSSO = pericolo/errore, VERDE = corretto) */
  LAB.B = t => '<span class="kb">'+t+'</span>';
  LAB.R = t => '<span class="kr">'+t+'</span>';
  LAB.G = t => '<span class="kg">'+t+'</span>';

  /* ---- DPI ---- */
  LAB.DPI = [
    {id:'guanti', label:'GUANTI', why:'PROTEGGONO LA PELLE DA SOLVENTI, STUCCO E LAMIERA TAGLIENTE'},
    {id:'occhiali', label:'OCCHIALI', why:'PROTEGGONO DA SCHIZZI, POLVERE E PARTICELLE ABRASIVE'},
    {id:'ffp', label:'MASCHERINA FFP2/FFP3', why:'FERMA LA POLVERE FINE DI CARTEGGIATURA (STUCCO, VERNICE, METALLO). NON PROTEGGE DAI VAPORI'},
    {id:'carboni', label:'MASCHERA CARBONI ATTIVI', why:'FILTRA I VAPORI ORGANICI (SOLVENTI, STIRENE DELLO STUCCO). LA FFP NON BASTA'},
    {id:'otoprotettori', label:'OTOPROTETTORI', why:'LA LEVIGATRICE PRODUCE RUMORE ELEVATO'},
    {id:'scarpe', label:'SCARPE ANTINFORTUNISTICHE', why:'PROTEGGONO DA CADUTA DI ATTREZZI E PORTE SMONTATE'},
    {id:'tuta', label:'TUTA DA LAVORO', why:'PROTEGGE PELLE E VESTITI DA POLVERI, SOLVENTI E STUCCO'}
  ];
  LAB.dpiById = id => LAB.DPI.find(d=>d.id===id);

  /* ---- Stato ---- */
  LAB.state = { mode:'lezione', dpi:new Set(), view:'map', stationId:null, errors:[], runStart:{} };
  const listeners = {};
  LAB.on = (ev,fn)=>{ (listeners[ev]=listeners[ev]||[]).push(fn); };
  LAB.off = (ev,fn)=>{ listeners[ev]=(listeners[ev]||[]).filter(f=>f!==fn); };
  LAB.emit = (ev,data)=>{ (listeners[ev]||[]).forEach(f=>{ try{f(data);}catch(e){console.error(e);} }); };

  LAB.toggleDpi = function(id){
    const s = LAB.state.dpi;
    s.has(id) ? s.delete(id) : s.add(id);
    LAB.emit('dpi');
  };
  /* required = array di id DPI. Ritorna {ok, missing:[id]} */
  LAB.checkDpi = function(required){
    const missing = required.filter(id=>!LAB.state.dpi.has(id));
    return {ok:missing.length===0, missing};
  };
  LAB.setNeeded = function(ids){ LAB.state.needed = ids||[]; LAB.emit('dpi'); };

  /* ---- Modalità ---- */
  LAB.setMode = function(m){
    if(LAB.state.mode===m) return;
    LAB.state.mode = m; LAB.emit('mode',m);
  };

  /* ---- Errori e punteggio ----
     LAB.logError({station, code, title, msg, penalty, key})
     In Lezione l'errore è registrato ma non toglie punti. Lo stesso errore (key) non si ripete
     più di una volta ogni 5 secondi e penalizza al massimo 3 volte. */
  LAB.logError = function(o){
    const st = LAB.state, now = Date.now();
    const key = (o.station||'')+'|'+(o.key||o.code);
    const prev = st.errors.filter(e=>e.k===key && e.run===(st.runStart[o.station]||0));
    if(prev.length && now-prev[prev.length-1].t<5000) return null;
    const pen = (st.mode==='verifica' && prev.length<3) ? (o.penalty||0) : 0;
    const e = {k:key, station:o.station, code:o.code, title:o.title, msg:o.msg, penalty:pen, mode:st.mode, t:now, run:(st.runStart[o.station]||0)};
    st.errors.push(e); LAB.emit('errors',e); return e;
  };
  LAB.runErrors = id => LAB.state.errors.filter(e=>e.station===id && e.run===(LAB.state.runStart[id]||0));
  LAB.score = id => Math.max(0, 100 - LAB.runErrors(id).reduce((a,e)=>a+e.penalty,0));
  LAB.newRun = function(id){ LAB.state.runStart[id] = Date.now(); LAB.emit('errors'); };

  /* ---- Studente, salvataggi e risultati ----
     Ogni studente ha le sue monete e i suoi record (chiavi lab.u.<nome>.*). Senza nome valgono le chiavi lab.*.
     I risultati di esercitazioni e quiz si esportano in CSV dal pulsante in alto. */
  LAB.store = {
    get(k, d){ try{ const v = localStorage.getItem(k); return v==null ? d : JSON.parse(v); }catch(e){ return d; } },
    set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  };
  LAB.student = String(LAB.store.get('lab.student','')||'');
  LAB.key = k => LAB.student ? 'lab.u.'+LAB.student+'.'+k.replace(/^lab\./,'') : k;
  /* nome e cognome: almeno due parole fatte di lettere. Ritorna il nome ripulito oppure '' */
  LAB.fullName = function(n){
    const s = String(n||'').trim().replace(/\s+/g,' ').slice(0,40).trim();
    return /^\p{L}[\p{L}'’.-]*( \p{L}[\p{L}'’.-]*)+$/u.test(s) ? s : '';
  };
  /* 'lab.named' = nome già confermato in questo avvio (sopravvive alla ricarica, non alla chiusura della scheda) */
  LAB.isNamed = function(){
    try{ return !!LAB.fullName(LAB.student) && sessionStorage.getItem('lab.named')==='1'; }catch(e){ return !!LAB.fullName(LAB.student); }
  };
  /* false = nome non valido. La pagina si ricarica solo se cambia studente (monete e record si leggono all'avvio). */
  LAB.setStudent = function(n){
    const s = LAB.fullName(n); if(!s) return false;
    try{ sessionStorage.setItem('lab.named','1'); }catch(e){}
    if(s!==LAB.student){ LAB.store.set('lab.student', s); location.reload(); }
    return true;
  };
  /* fine sessione: si chiude lo studente corrente. Monete, record e risultati restano salvati
     sotto il suo nome (chiavi lab.u.<nome>.* e lab.results): qui si azzera solo la sessione in corso. */
  LAB.clearSession = function(){
    LAB.student = ''; LAB.store.set('lab.student', '');
    LAB.state.dpi = new Set(); LAB.state.needed = []; LAB.state.errors = []; LAB.state.runStart = {};
    LAB.state.view = 'map'; LAB.state.stationId = null; LAB.state.exerciseActive = false;
    if(LAB.state.mode !== 'verifica' || !/[?&]modo=verifica\b/.test((typeof location!=='undefined' && location.search)||'')) LAB.state.mode = 'lezione';
  };
  LAB.recordResult = function(r){
    const all = LAB.store.get('lab.results', []);
    all.push(Object.assign({t:new Date().toISOString(), student:LAB.student, mode:LAB.state.mode}, r));
    LAB.store.set('lab.results', all.slice(-1000));
  };
  LAB.exportResults = function(){
    const all = LAB.store.get('lab.results', []);
    const cols = ['t','student','station','kind','mode','level','score','of','errors'];
    const cell = v => '"'+String(v==null?'':v).replace(/"/g,'""')+'"';
    const csv = cols.join(',')+'\n'+all.map(r=>cols.map(c=>cell(r[c])).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿'+csv], {type:'text/csv;charset=utf-8'}));
    a.download = 'risultati-laboratorio.csv'; document.body.appendChild(a); a.click(); a.remove();
    return all.length;
  };

  /* ---- Assegnazione del professore ----
     {vehicle, color, finish, stations:[id], level:0..2|null}; vale per tutti gli studenti di questo browser. */
  LAB.assignment = function(){
    const a = LAB.store.get('lab.assignment', null);
    if(!a || !Array.isArray(a.stations)) return null;
    const stations = LAB.order.filter(id=>a.stations.includes(id));
    return stations.length ? Object.assign({}, a, {stations, level:[0,1,2].includes(a.level) ? a.level : null}) : null;
  };
  /* fasi visibili allo studente */
  LAB.active = ()=>{ const a = LAB.assignment(); return a ? a.stations : LAB.order.slice(); };

  /* ---- Postazioni ---- */
  LAB.stations = {}; LAB.order = [];
  /* def: {id, num, name, short, icon, color, ready, scheda:{...}, mount(root, ctx), unmount()} */
  LAB.defineStation = function(def){
    LAB.stations[def.id] = def;
    LAB.order.push(def.id);
    LAB.order.sort((a,b)=>LAB.stations[a].num-LAB.stations[b].num);
  };
})();
