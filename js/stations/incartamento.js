/* POSTAZIONE 5 - INCARTAMENTO / MASCHERATURA
   Esercitazione: si maschera la PORTA ANTERIORE (da riverniciare) di un'auto, vista di lato.
   8 fasi: pulizia → fessure → particolari → vetro → superfici ampie → pressa e controlla → vernicia (simulazione) → rimuovi. */
(function(){
  const LAB = window.LAB, B = LAB.B, R = LAB.R, G = LAB.G, SID = 'incartamento';

  /* ---------- Attrezzi ---------- */
  const TOOLS = {
    nastro: {l:'NASTRO DI CARTA', sub:'LINEE NETTE', col:'#e9d39a'},
    cordolo:{l:'CORDOLO SPUGNOSO', sub:'FESSURE E BATTUTE', col:'#ffd23f'},
    film:   {l:'PELLICOLA (FILM)', sub:'SUPERFICI AMPIE', col:'#b794ff'},
    carta:  {l:'CARTA DA MASCHERATURA', sub:'SUPERFICI AMPIE', col:'#c9a66b'},
    sfuma:  {l:'NASTRO PER SFUMATURE', sub:'BORDO MORBIDO', col:'#7fe3c8'}
  };

  /* ---------- Zone da mascherare ---------- */
  const ZONES = {
    gapF:  {n:'FESSURA ANTERIORE (PORTA / PARAFANGO)', ph:1, ok:['cordolo'], best:'CORDOLO SPUGNOSO'},
    gapR:  {n:'FESSURA POSTERIORE (PORTA / FIANCATA POSTERIORE)', ph:1, ok:['cordolo'], best:'CORDOLO SPUGNOSO'},
    handle:{n:'MANIGLIA', ph:2, ok:['nastro'], best:'NASTRO DI CARTA (RITAGLIATO SUL CONTORNO)'},
    trim:  {n:'MODANATURA / GUARNIZIONE FINESTRINO', ph:2, ok:['nastro'], best:'NASTRO DI CARTA (O PRETAGLIATO)'},
    mirror:{n:'SPECCHIETTO', ph:2, ok:['film','carta'], best:'FILM O CARTA FISSATI CON NASTRO'},
    glass: {n:'VETRO', ph:3, ok:['film','carta'], best:'FILM O CARTA FISSATI AL CONTORNO CON NASTRO'},
    fender:{n:'PARAFANGO ANTERIORE', ph:4, ok:['film','carta'], best:'FILM O CARTA FISSATI AL CONTORNO'},
    rear:  {n:'FIANCATA POSTERIORE', ph:4, ok:['film','carta'], best:'FILM O CARTA FISSATI AL CONTORNO'},
    wheel: {n:'RUOTA E GOMMA ANTERIORE', ph:4, ok:['film','carta'], best:'FILM O CARTA FISSATI AL CONTORNO'},
    rwheel:{n:'RUOTA E GOMMA POSTERIORE', ph:4, ok:['film','carta'], best:'FILM O CARTA FISSATI AL CONTORNO'}
  };
  const WRONG = {  // messaggi specifici attrezzo sbagliato su una zona
    gap:{ nastro:'IL NASTRO PIATTO SULLA FESSURA CREA UN '+R('GRADINO DI VERNICE')+' E LASCIA ENTRARE LA NEBBIA: SERVE IL '+B('CORDOLO SPUGNOSO')+', CHE CHIUDE LA FESSURA E ASSORBE LA VERNICE.',
          film:'UN TELO NON CHIUDE LA FESSURA: LA '+R('NEBBIA DI VERNICE')+' ENTRA NELLA BATTUTA. SERVE IL '+B('CORDOLO SPUGNOSO')+'.',
          carta:'LA CARTA COPRE MA NON CHIUDE LA FESSURA: SERVE IL '+B('CORDOLO SPUGNOSO')+'.',
          sfuma:'IL NASTRO PER SFUMATURE FA UN BORDO MORBIDO SU UN PANNELLO, NON CHIUDE UNO SPAZIO TRA DUE PARTI: SERVE IL '+B('CORDOLO SPUGNOSO')+'.' },
    handle:{ cordolo:'IL CORDOLO È PER LE FESSURE, NON PER UNA MANIGLIA: SERVE UN '+B('NASTRO DI CARTA')+' RITAGLIATO SUL CONTORNO.',
          film:'UN FILM SULLA MANIGLIA NON SEGUE GLI SPIGOLI E LASCIA '+R('FESSURE')+': SERVE '+B('NASTRO DI CARTA')+' SUL CONTORNO.',
          carta:'LA CARTA SULLA MANIGLIA NON SEGUE LA FORMA: SERVE '+B('NASTRO DI CARTA')+' RITAGLIATO.',
          sfuma:'IL BORDO MORBIDO NON SERVE QUI: SERVE UNA '+G('LINEA NETTA')+' CON NASTRO DI CARTA.' },
    trim:{ cordolo:'IL CORDOLO SPUGNOSO NON SEGUE UNA MODANATURA SOTTILE: SERVE '+B('NASTRO DI CARTA')+' (O PRETAGLIATO PER GUARNIZIONI).',
          film:'UN FILM NON SEGUE LA LINEA DELLA MODANATURA: SERVE '+B('NASTRO DI CARTA')+' SUL BORDO.',
          carta:'LA CARTA NON SEGUE LA LINEA DELLA MODANATURA: SERVE '+B('NASTRO DI CARTA')+' SUL BORDO.',
          sfuma:'IL BORDO MORBIDO NON SERVE QUI: SERVE UNA '+G('LINEA NETTA')+' CON NASTRO DI CARTA.' },
    big:{ nastro:'IL NASTRO DA SOLO SU UNA SUPERFICIE AMPIA È LENTO E LASCIA '+R('FESSURE')+': SERVE '+B('FILM O CARTA')+' FISSATI CON NASTRO AL CONTORNO.',
          cordolo:'IL CORDOLO SPUGNOSO È PER LE FESSURE: PER UNA SUPERFICIE AMPIA SERVE '+B('FILM O CARTA')+'.',
          sfuma:'IL NASTRO PER SFUMATURE SERVE PER I BORDI MORBIDI: PER COPRIRE UNA SUPERFICIE AMPIA SERVE '+B('FILM O CARTA')+'.' },
    mirror:{ nastro:'IL NASTRO DA SOLO NON COPRE LO SPECCHIETTO: SERVE '+B('FILM O CARTA')+' FISSATI CON NASTRO.',
          cordolo:'IL CORDOLO È PER LE FESSURE: SERVE '+B('FILM O CARTA')+'.',
          sfuma:'SERVE '+B('FILM O CARTA')+' FISSATI CON NASTRO.' }
  };
  function wrongMsg(z, tool){
    const g = z==='gapF'||z==='gapR' ? 'gap' : z==='handle' ? 'handle' : z==='trim' ? 'trim' : z==='mirror' ? 'mirror' : 'big';
    return (WRONG[g][tool]) || 'ATTREZZO NON ADATTO A QUESTA PARTE: '+B(ZONES[z].best)+'.';
  }

  /* ---------- Fasi ---------- */
  const PH = [
    {t:'SGRASSA I PANNELLI', txt:'PRIMA DEL NASTRO: '+B('SGRASSANTE + PANNO PULITO')+', POI ASCIUTTO. LO SPORCO IMPEDISCE ALL\'ADESIVO DI TENERE.', tips:['GUANTI PULITI: LE IMPRONTE LASCIANO GRASSO','ASCIUGA SUBITO CON PANNO PULITO: SE EVAPORA DA SOLO LO SPORCO SI RIDEPONE']},
    {t:'FESSURE E BATTUTE', txt:'CHIUDI LE FESSURE TRA I PANNELLI CON IL '+B('CORDOLO SPUGNOSO')+'. SCEGLI L\'ATTREZZO E CLICCA LA FESSURA.', tips:['LA SCHIUMA ASSORBE LA VERNICE E EVITA IL BORDO DURO','FESSURE: ANTERIORE E POSTERIORE DELLA PORTA']},
    {t:'MANIGLIA, MODANATURE E SPECCHIETTO', txt:'LINEE PRECISE CON '+B('NASTRO DI CARTA')+' (MANIGLIA E MODANATURA); LO '+B('SPECCHIETTO')+' SI COPRE CON FILM O CARTA FISSATI.', tips:['TAGLIA CON CAUTELA: NON INCIDERE LA VERNICE','IL NASTRO SI SEGUE LUNGO IL CONTORNO SENZA GRINZE']},
    {t:'VETRO', txt:'IL VETRO È UNA SUPERFICIE AMPIA: '+B('FILM O CARTA')+' FISSATI AL CONTORNO CON NASTRO.', tips:['IL FILM VA FISSATO LUNGO TUTTO IL CONTORNO']},
    {t:'PARAFANGO, FIANCATA E RUOTE', txt:'COPRI LE SUPERFICI AMPIE CON '+B('FILM O CARTA')+' FISSATI AL NASTRO GIÀ APPLICATO SUI BORDI.', tips:['LE COPERTURE GRANDI SI FISSANO DOPO I NASTRI SUI BORDI','LE GOMME E LE PLASTICHE NON SI VERNICIANO']},
    {t:'PRESSA I BORDI E CONTROLLA', txt:'PASSA '+B('LA MANO / L\'UNGHIA')+' SU TUTTI I BORDI PER PRESSARE IL NASTRO, POI FAI IL '+B('CONTROLLO FINALE')+' PRIMA DI ENTRARE IN CABINA.', tips:['UN BORDO NON PRESSATO LASCIA PASSARE LA VERNICE','CERCA FESSURE E LEMBI SOLLEVATI']},
    {t:'ENTRA IN CABINA E VERNICIA (SIMULAZIONE)', txt:'IN CABINA SI SPRUZZA: SERVE LA '+B('MASCHERA A CARBONI ATTIVI')+' PER I VAPORI.', tips:['LA FFP NON FILTRA I VAPORI DI SOLVENTE']},
    {t:'RIMUOVI LA MASCHERATURA', txt:'SCEGLI IL '+B('MOMENTO')+' E IL MODO GIUSTI PER TOGLIERE NASTRO E COPERTURE.', tips:['NON LASCIARE IL NASTRO A LUNGO IN CONTATTO CON LA VERNICE','TOGLILO PRIMA DELL\'INDURIMENTO FORZATO']}
  ];
  const PEN = {DPI:5, ORDINE:8, ATTREZZO:6, PULIZIA:6, PRESSIONE:7, CONTROLLO:7, RIMOZIONE:8};

  function mount(root){
    const ST = {phase:0, tool:null, done:{}, cleaned:false, pressed:false, sprayed:false, alive:true};
    root.innerHTML = '<div class="ex"><div class="card"><h3>PASSI</h3><ul class="steps" id="steps"></ul></div>'+
      '<div><div id="guide"></div><div class="stagebox">'+
      '<div class="hud"><div class="pill" id="zname">TOCCA UNA PARTE DELL\'AUTO</div></div></div><div class="fb" id="fb" role="status" aria-live="polite"></div></div>'+
      '<div class="card pal" id="pal"></div></div>';
    const $ = s => root.querySelector(s);

    /* ---- FEEDBACK ---- */
    const fbEl = $('#fb');
    const ZLIST = Object.keys(ZONES);
    const v3 = LAB.viewer3d.mount($('.stagebox'), {zones:ZLIST, view:'lato', dent:true, label:'DA VERNICIARE', onPick:z=>clickZone(z),
      onHover:n=>{ $('#zname').textContent = n || 'TOCCA UNA PARTE DELL\'AUTO'; },
      onFail:()=>{ $('.stagebox').innerHTML = '<p class="notice">Modello 3D non disponibile su questo dispositivo: scegli la parte dall\'elenco.</p><div class="v3d-parts">'+
        ZLIST.map(z=>'<button type="button" data-zone="'+z+'">'+ZONES[z].n+'</button>').join('')+'</div>';
        $('.stagebox').querySelectorAll('[data-zone]').forEach(b=>b.onclick=()=>clickZone(b.dataset.zone)); }});
    function fb(type, html){ fbEl.className = 'fb '+type; fbEl.innerHTML = '<div class="ico">'+LAB.icon(type==='err'?'err':type==='ok'?'ok':'info')+'</div><div>'+html+'</div>'; }
    function err(code, title, msg, key){
      LAB.logError({station:SID, code:code, title:title, msg:msg, penalty:PEN[code]||5, key:key||(code+':'+ST.phase)});
      fb('err','<b class="kr">'+title+'</b><br>'+msg);
    }

    /* ---- DPI ---- */
    function reqDpi(){
      if(ST.phase===0||ST.phase===6) return ['guanti','occhiali','tuta','scarpe','carboni'];   // sgrassante (vapori) e cabina
      return ['guanti','tuta','scarpe'];
    }
    function dpiGate(){
      const c = LAB.checkDpi(reqDpi()); if(c.ok) return true;
      const lines = c.missing.map(id=>{ const d = LAB.dpiById(id); return '• '+B(d.label)+': '+d.why; });
      if(c.missing.includes('carboni') && LAB.state.dpi.has('ffp')) lines.push(R('LA FFP FERMA LA POLVERE, NON I VAPORI DEI SOLVENTI: IN CABINA SERVE IL FILTRO A CARBONI ATTIVI'));
      err('DPI','DPI MANCANTI: NON PUOI INIZIARE', lines.join('<br>'), 'dpi:'+ST.phase+':'+c.missing.join(','));
      return false;
    }
    function refreshNeeded(){ LAB.setNeeded(reqDpi()); }

    /* ---- LOGICA ---- */
    const zonesOf = ph => Object.keys(ZONES).filter(z=>ZONES[z].ph===ph);
    function phaseDone(ph){ return zonesOf(ph).every(z=>ST.done[z]); }
    function advance(){
      while(ST.phase>=1 && ST.phase<=4 && phaseDone(ST.phase)){ ST.phase++; }
      refreshNeeded(); renderAll();
    }
    function clickZone(z){
      if(!dpiGate()) return;
      const Z = ZONES[z];
      if(!ST.tool){ fb('info','SCEGLI PRIMA UN '+B('ATTREZZO')+' NELL\'ELENCO.'); return; }
      if(!ST.cleaned){ err('ORDINE','ORDINE ERRATO','PRIMA DEL NASTRO SI '+B('SGRASSA')+': SU UN PANNELLO SPORCO L\'ADESIVO NON TIENE E LA VERNICE ENTRA SOTTO IL BORDO.','ordine:pulizia'); return; }
      if(ST.phase>=5){ fb('info','LA MASCHERATURA È COMPLETA: ADESSO '+(ST.phase===5?'PRESSA I BORDI E FAI IL CONTROLLO FINALE':'PROSEGUI CON IL PASSO IN CORSO')+'.'); return; }
      if(ST.done[z]){ fb('info',B(Z.n)+' È GIÀ MASCHERATA.'); return; }
      if(Z.ph>ST.phase){
        err('ORDINE','ORDINE ERRATO','SEGUI LA SEQUENZA: PRIMA '+B(PH[ST.phase].t)+'. LE COPERTURE GRANDI SI FISSANO SUI BORDI GIÀ NASTRATI.','ordine:'+z);
        return;
      }
      if(!Z.ok.includes(ST.tool)){
        err('ATTREZZO','ATTREZZO NON ADATTO: '+Z.n, wrongMsg(z, ST.tool), 'att:'+z+':'+ST.tool);
        return;
      }
      ST.done[z] = ST.tool; v3.cover(z, ST.tool);
      fb('ok','BENE: '+B(Z.n)+' MASCHERATA CON '+G(TOOLS[ST.tool].l)+'.');
      advance();
    }

    function act(a){
      const lez = LAB.state.mode==='lezione';
      if(a.startsWith('tool:')){ ST.tool = a.slice(5); renderPal(); fb('info','ATTREZZO: '+B(TOOLS[ST.tool].l)+' ('+TOOLS[ST.tool].sub+'). ORA TOCCA L\'AUTO.'); return; }
      if(a==='clean:wet'||a==='clean:dry'||a==='clean:air'){
        if(!dpiGate()) return;
        if(ST.phase!==0){ fb('info','I PANNELLI SONO GIÀ PULITI.'); return; }
        if(a==='clean:wet'){ ST.cleaned = true; ST.phase = 1; fb('ok','PANNELLI '+G('SGRASSATI E ASCIUTTI')+' CON PANNO PULITO: ORA IL NASTRO ADERIRÀ.'); refreshNeeded(); renderAll(); return; }
        if(a==='clean:dry') err('PULIZIA','PULIZIA INSUFFICIENTE','UN PANNO ASCIUTTO NON TOGLIE GRASSO E SILICONE: SERVE '+B('SGRASSANTE + PANNO')+' E POI UN PANNO ASCIUTTO.','pul:dry');
        else err('PULIZIA','PULIZIA SBAGLIATA','SOFFIARE POLVERE NON TOGLIE IL GRASSO E LA RIDEPONE SUI PANNELLI: SERVE '+B('SGRASSANTE + PANNO')+'.','pul:air');
        return;
      }
      if(a==='press'){
        if(!dpiGate()) return;
        if(ST.phase<5){ err('ORDINE','ORDINE ERRATO','PRIMA COMPLETA TUTTA LA MASCHERATURA: SOLO DOPO SI PRESSANO I BORDI.','ordine:press'); return; }
        ST.pressed = true; fb('ok','BORDI '+G('PRESSATI')+': IL NASTRO ADERISCE E LA VERNICE NON SI INFILA SOTTO.'); renderPal(); return;
      }
      if(a==='check'){
        if(!dpiGate()) return;
        if(ST.phase<5){ err('ORDINE','ORDINE ERRATO','IL CONTROLLO FINALE SI FA QUANDO TUTTA LA MASCHERATURA È COMPLETA.','ordine:check'); return; }
        if(ST.phase>5) return;
        if(!ST.pressed){ err('PRESSIONE','BORDI NON PRESSATI','IL NASTRO NON È STATO '+R('PRESSATO')+': LA VERNICE ENTRA SOTTO IL BORDO E SBAVA. PASSA LA MANO SU TUTTI I BORDI.','press'); return; }
        ST.phase = 6; fb('ok','CONTROLLO FINALE '+G('SUPERATO')+': NESSUNA FESSURA, NESSUN LEMBO SOLLEVATO. PUOI ENTRARE IN CABINA.'); refreshNeeded(); renderAll(); return;
      }
      if(a==='spray'){
        if(ST.phase<6){ err('ORDINE','ORDINE ERRATO','NON SI VA IN CABINA CON LA MASCHERATURA INCOMPLETA: COMPLETA E CONTROLLA PRIMA.','ordine:spray'); return; }
        if(ST.phase>6) return;
        if(!dpiGate()) return;
        ST.sprayed = true; ST.phase = 7; refreshNeeded();
        v3.dent(0); v3.coat('base'); setTimeout(()=>v3.coat('clear'), 900);
        fb('ok','LA PORTA È '+G('VERNICIATA')+' E LE ALTRE PARTI SONO RIMASTE PULITE. ORA TOGLI LA MASCHERATURA NEL MODO GIUSTO.');
        renderAll(); return;
      }
      if(a.startsWith('rem:')){
        if(ST.phase<7){ err('ORDINE','ORDINE ERRATO','LA RIMOZIONE SI FA DOPO LA VERNICIATURA.','ordine:rem'); return; }
        if(!dpiGate()) return;
        const k = a.slice(4);
        const msgs = {
          wet:['RIMOZIONE TROPPO PRESTO','A VERNICE ANCORA '+R('BAGNATA')+' IL NASTRO TRASCINA LA VERNICE E LASCIA COLATURE E SEGNI: ASPETTA CHE SIA ASCIUTTA AL TATTO.'],
          late:['RIMOZIONE TROPPO TARDI','A VERNICE '+R('INDURITA DEL TUTTO')+' IL BORDO SI SPEZZA E SI SCHEGGIA COL NASTRO, E L\'ADESIVO PUÒ LASCIARE RESIDUI: TOGLILO PRIMA DELL\'INDURIMENTO FORZATO.'],
          oven:['NASTRO LASCIATO IN FORNO','IL CALORE DELL\'INDURIMENTO FORZATO PUÒ LASCIARE '+R('COLLA')+' E SEGNI SULLA FINITURA: TOGLI IL NASTRO PRIMA DEL FORNO.']
        };
        if(k==='ok'){ finish(); return; }
        err('RIMOZIONE', msgs[k][0], msgs[k][1], 'rem:'+k); return;
      }
      if(a==='reset'){ LAB.emit('restart'); return; }
    }

    /* ---- UI ---- */
    function renderSteps(){
      const verifica = LAB.state.mode==='verifica';
      $('#steps').innerHTML = PH.map((p,i)=>{
        const cls = i<ST.phase ? 'done' : i===ST.phase ? 'cur' : '';
        const name = (!verifica || i<ST.phase) ? p.t : (i===ST.phase ? 'PASSO IN CORSO' : '???');
        return '<li class="'+cls+'"><span class="b">'+(i<ST.phase?'✓':(i+1))+'</span><span>'+name+'</span></li>';
      }).join('');
    }
    function renderGuide(){
      if(LAB.state.mode!=='lezione'){ $('#guide').innerHTML = '<div class="guide exam"><h4>MODALITÀ VERIFICA</h4><p>NESSUN SUGGERIMENTO: SCEGLI TU DPI, ATTREZZI E ORDINE. OGNI ERRORE TOGLIE PUNTI E VIENE REGISTRATO.</p></div>'; return; }
      const p = PH[Math.min(ST.phase,PH.length-1)], req = reqDpi();
      $('#guide').innerHTML = '<div class="guide"><h4>PASSO '+(Math.min(ST.phase,7)+1)+' DI 8: '+p.t+'</h4><p>'+p.txt+'</p><p>'+p.tips.map(t=>'▸ '+t).join('<br>')+'</p>'+
        '<div class="chips">'+req.map(id=>{ const d = LAB.dpiById(id), ok = LAB.state.dpi.has(id); return '<span class="chip '+(ok?'ok':'ko')+'">'+(ok?'✔ ':'✖ ')+d.label+'</span>'; }).join('')+'</div></div>';
    }
    function renderPal(){
      const tb = (a, l, on, cls) => '<button class="tbtn '+(cls||'')+(on?' on':'')+'" data-a="'+a+'">'+l+'</button>';
      let h = '<h3>ATTREZZI</h3><h5>PULIZIA</h5><div class="row">'+tb('clean:wet','SGRASSANTE + PANNO',false)+tb('clean:dry','PANNO ASCIUTTO',false)+tb('clean:air','SOFFIA CON ARIA',false,'full')+'</div>';
      h += '<h5>MATERIALI DI MASCHERATURA</h5><div class="row">'+Object.keys(TOOLS).map(k=>tb('tool:'+k, TOOLS[k].l+'<small style="display:block;font-size:11px">'+TOOLS[k].sub+'</small>', ST.tool===k, 'full')).join('')+'</div>';
      h += '<h5>CONTROLLI E PASSI</h5><div class="row">'+tb('press','PRESSA I BORDI'+(ST.pressed?' ✔':''),false,'full')+tb('check','CONTROLLO FINALE',false,'full')+tb('spray','ENTRA IN CABINA E VERNICIA',false,'full go')+'</div>';
      h += '<h5>RIMOZIONE</h5><div class="row">'+
        tb('rem:wet','SUBITO, A VERNICE BAGNATA',false,'full')+
        tb('rem:ok','A VERNICE ASCIUTTA AL TATTO, PRIMA DEL FORNO, TIRANDO CON ANGOLO BASSO',false,'full')+
        tb('rem:late','DOPO GIORNI, A VERNICE INDURITA',false,'full')+
        tb('rem:oven','LASCIA IL NASTRO ANCHE NEL FORNO',false,'full')+'</div>';
      h += '<div class="row" style="margin-top:6px">'+tb('reset','RICOMINCIA',false,'full')+'</div>';
      $('#pal').innerHTML = h;
    }
    function renderAll(){ renderGuide(); renderSteps(); renderPal(); }

    function finish(){
      ST.phase = 8; ST.alive = true; renderSteps();
      v3.clearCovers();
      const errs = LAB.runErrors(SID), v = LAB.state.mode==='verifica', sc = LAB.score(SID);
      const byTitle = {}; errs.forEach(e=>{ byTitle[e.title] = (byTitle[e.title]||0)+1; });
      const rows = Object.keys(byTitle).map(t=>'<li>'+t+' × '+byTitle[t]+'</li>').join('');
      let h;
      if(v){
        const grade = sc>=90?['OTTIMO','kg']:sc>=75?['BUONO','kb']:sc>=60?['SUFFICIENTE','kb']:['DA RIPETERE','kr'];
        h = '<h2>VERIFICA CONCLUSA</h2><div class="big '+grade[1]+'">'+sc+'/100</div><h2 class="'+grade[1]+'">'+grade[0]+'</h2>'+
          (errs.length?'<p>ERRORI REGISTRATI: '+errs.length+'</p><ul>'+rows+'</ul>':'<p class="kg">NESSUN ERRORE: MASCHERATURA PERFETTA!</p>');
      } else {
        h = '<h2 class="kg">MASCHERATURA COMPLETATA</h2><p>LINEE NETTE, NESSUN RESIDUO: LAVORO '+G('PRONTO PER LA CONSEGNA')+'.</p>'+
          (errs.length?'<p>ERRORI FATTI DURANTE LA LEZIONE: '+errs.length+' (NESSUNA PENALITÀ).</p><ul>'+rows+'</ul>':'<p class="kg">NESSUN ERRORE!</p>');
      }
      LAB.recordResult({station:SID, kind:'esercitazione', score:v?sc:'', errors:errs.length});
      h += LAB.coins.exercise(errs.length, SID);
      LAB.path.completeExercise(SID, h);
    }

    root.addEventListener('click', e=>{ const b = e.target.closest('[data-a]'); if(b) act(b.dataset.a); });
    const onDpi = ()=>renderGuide();
    LAB.on('dpi', onDpi);
    fb('info','BENVENUTO ALLA POSTAZIONE '+B('INCARTAMENTO')+'. INDOSSA I '+B('DPI')+' E INIZIA DALLO '+G('SGRASSAGGIO')+'.');
    refreshNeeded(); renderAll();
    def.unmount = function(){ ST.alive = false; v3.unmount(); LAB.off('dpi', onDpi); LAB.setNeeded([]); };
  }

  const def = {
    id:SID, num:5, name:'INCARTAMENTO (MASCHERATURA)', short:'INCARTAMENTO', icon:'incartamento', color:'#f9a825', ready:true, mount:mount,
    scheda:{
      obiettivi:[
        'PROTEGGERE VETRI, GOMME, PLASTICHE E PARTI NON DA VERNICIARE DALL\'<span class="kr">OVERSPRAY</span> (LA NEBBIA DI VERNICE)',
        'OTTENERE <span class="kg">LINEE DI MASCHERATURA NETTE</span> DOVE SERVE E <span class="kg">BORDI MORBIDI</span> NELLE ZONE DI SFUMATURA',
        'SCEGLIERE IL <span class="kb">MATERIALE GIUSTO</span> PER OGNI PARTE: NASTRO, CORDOLO SPUGNOSO, FILM, CARTA',
        'USARE NASTRI ADATTI A <span class="kb">SOLVENTI, ACQUA E TEMPERATURA DEL FORNO</span> E NON LASCIARE RESIDUI DI COLLA'
      ],
      sequenza:[
        'PULIRE E SGRASSARE I PANNELLI (SGRASSANTE + PANNO, POI PANNO ASCIUTTO): LO SPORCO IMPEDISCE L\'ADESIONE',
        'FESSURE E BATTUTE: <span class="kb">CORDOLO SPUGNOSO</span> (ASSORBE LA VERNICE ED EVITA IL BORDO DURO)',
        'LINEE PRECISE: <span class="kb">NASTRO DI CARTA</span> SU MANIGLIE E MODANATURE (PRETAGLIATO PER LE GUARNIZIONI)',
        'COPRIRE LE SUPERFICI AMPIE CON <span class="kb">FILM O CARTA</span> FISSATI AL CONTORNO CON NASTRO',
        '<span class="kg">PRESSARE</span> BENE TUTTI I BORDI, SENZA GRINZE',
        'CONTROLLO FINALE PRIMA DI ENTRARE IN CABINA (FESSURE, LEMBI SOLLEVATI)',
        'A VERNICIATURA FATTA: TOGLIERE IL NASTRO <span class="kr">PRIMA DELL\'INDURIMENTO FORZATO</span>'
      ],
      dpi:['guanti','occhiali','scarpe','tuta','carboni'],
      dpiNote:'LA <span class="kb">MASCHERA A CARBONI ATTIVI</span> SERVE GIÀ ALLO SGRASSAGGIO INIZIALE E POI IN CABINA, DURANTE LA VERNICIATURA (VAPORI DI SOLVENTE): LA FFP NON BASTA. I DPI DELLE VIE RESPIRATORIE CONTRO GLI AGENTI CHIMICI SONO DI <span class="kb">III CATEGORIA</span>.',
      attrezzi:['NASTRO DI CARTA PER MASCHERATURA (CRESPATO)','CORDOLO SPUGNOSO (NASTRO IN SCHIUMA)','NASTRO PER SFUMATURE / A BORDO MORBIDO','FILM DI MASCHERATURA E CARTA DA MASCHERATURA','NASTRO PRETAGLIATO PER GUARNIZIONI','LAMA / TAGLIERINO, DISPENSER PER CARTA E NASTRO'],
      errori:[
        'NASTRO SU SUPERFICI SPORCHE O UNTE: <span class="kr">NON ADERISCE</span>',
        'BORDO NON PRESSATO O CON GRINZE: LA VERNICE <span class="kr">ENTRA SOTTO</span> E SBAVA',
        'FESSURE LASCIATE APERTE O FILM NON FISSATO: LA NEBBIA ENTRA NELLE BATTUTE',
        'BORDO DURO SUL FONDO: <span class="kr">RIGONFIAMENTO</span> PER CONCENTRAZIONE DEI SOLVENTI SUL BORDO DEL NASTRO',
        'NASTRO LASCIATO TROPPO A LUNGO O NEL FORNO: <span class="kr">RESIDUI DI COLLA</span> E SEGNI',
        'MANI NUDE SUL PANNELLO: GRASSO E SILICONE → <span class="kr">OCCHI DI PESCE</span>',
        'LEMBI DI CARTA O FILM CHE SI SOLLEVANO CON L\'ARIA DELLA CABINA'
      ],
      extra:[
        {t:'QUALE MATERIALE PER COSA', cls:'green', items:[
          '<span class="kb">NASTRO DI CARTA CRESPATA</span>: LINEE NETTE E CURVE (MANIGLIE, MODANATURE, CONTORNI). RESISTE A SOLVENTI E ACQUA',
          '<span class="kb">CORDOLO SPUGNOSO</span>: SCHIUMA MORBIDA CON UN LEGGERO STRATO DI ADESIVO. CHIUDE LE FESSURE TRA PORTE, COFANO E BAGAGLIAIO ED EVITA I BORDI DURI',
          '<span class="kb">NASTRO IN SCHIUMA SOFT EDGE / PER SFUMATURE</span>: BORDO MORBIDO, USATO ANCHE SOPRA IL NASTRO DI MASCHERATURA PER UNA LINEA OMOGENEA SUL FONDO',
          '<span class="kb">FILM DI MASCHERATURA</span>: COPRE SUPERFICI AMPIE (VETRI, PARAFANGHI). LA CARICA ELETTROSTATICA AIUTA L\'ADESIONE. SI FISSA AL CONTORNO CON NASTRO',
          '<span class="kb">CARTA DA MASCHERATURA</span>: COPERTURE AMPIE E ZONE VICINE ALLA VERNICIATURA, FISSATA CON NASTRO',
          '<span class="kb">NASTRO PRETAGLIATO</span>: SI INFILA SOTTO LE GUARNIZIONI DEI FINESTRINI; A FINE LAVORO LA MODANATURA RIENTRA AL SUO POSTO'
        ]},
        {t:'BORDO NETTO O BORDO MORBIDO?', cls:'', items:[
          '<span class="kg">BORDO NETTO</span>: SEPARARE DUE COLORI AFFIANCATI O PROTEGGERE UNA PARTE (NASTRO DI CARTA)',
          '<span class="kg">BORDO MORBIDO</span>: SFUMATURE E FONDO. UN BORDO DURO SUL FONDO PUÒ DARE <span class="kr">RIGONFIAMENTO</span> PER LA CONCENTRAZIONE DEI SOLVENTI',
          'LE FESSURE NON SI MASCHERANO CON NASTRO PIATTO: SI CREEREBBE UN <span class="kr">GRADINO DI VERNICE</span>'
        ]}
      ],
      dati:[
        'NASTRO 3M SCOTCH 3030 (CARTA VERDE SEMICRESPATA): LARGHEZZE 19, 25, 30, 38, 50 MM, ROTOLI DA 50 M. RESISTENTE A SOLVENTI E ACQUA',
        'NASTRO 3M 211E (ARANCIONE): LARGHEZZE 18, 24, 30, 36, 48 MM, ROTOLI DA 50 M',
        'NASTRO TESA 4309 PV1: CARTA LEGGERMENTE CRESPATA, ADESIVO IN GOMMA NATURALE, SPESSORE 170 µM, ESSICCAZIONE IN FORNO <span class="kr">FINO A 120 °C</span>',
        'CORDOLO SPUGNOSO FINIXA: LARGHEZZA 17 MM PER BATTUTE E CUCITURE',
        'FILM 3M PURPLE PREMIUM PLUS: 4 M × 150 M, 5 M × 120 M, 6 M × 120 M. FILM TESA CON GUIDA DI MISURA OGNI 50 CM',
        'IL PRIMO NASTRO PER MASCHERATURA DI 3M È DEL 1925 (SETTORE AUTOMOTIVE)'
      ],
      fonti:'3M ITALIA (<a href="https://www.3mitalia.it/3M/it_IT/p/c/nastri/nastri-per-mascherature-e-carta/i/automotive/autocarrozzeria" target="_blank" rel="noopener">NASTRI PER MASCHERATURE</a>) · 3M <a href="https://multimedia.3m.com/mws/media/1860597O/cpc-3m-masking-italian.pdf" target="_blank" rel="noopener">PROCESSO DI MASCHERATURA (SOP)</a> · 3M <a href="https://multimedia.3m.com/mws/media/1515166O/3m-tech-talk-masking.pdf" target="_blank" rel="noopener">TECH TALK</a> · 3M <a href="https://multimedia.3m.com/mws/media/1452752O/3m-automotive-aftermarket.pdf" target="_blank" rel="noopener">SCOTCH 3030</a> · <a href="https://tesa.com/it-it/professional/tesa-4309-pv1.html" target="_blank" rel="noopener">TESA 4309 PV1</a> · <a href="https://www.de-beer.com/bestanden/mattclear/dbr-care_guide_it-def.pdf" target="_blank" rel="noopener">DE BEER</a> · <a href="https://www.nonpaints.com/it/crop-nastro-mascheratura-48-mm" target="_blank" rel="noopener">CROP</a> · <a href="https://www.nonpaints.com/it/finixa-cordolo-spugnoso-17mm-40-metri-ovale" target="_blank" rel="noopener">FINIXA</a> · VEICOLO 3D: TOYOTA INNOVA ZENIX 2023 DI 3DSHOWROOM, CC BY 4.0 (ALLEGGGERITO)'
    }
  };
  LAB.defineStation(def);
})();
