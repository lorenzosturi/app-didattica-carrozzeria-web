/* ===== POSTAZIONE 4 - CARTEGGIATURA E STUCCATURA (COMPLETA) =====
   Portiera della Toyota Innova smontata su cavalletti (simulazione 2D del pannello, modello 3D sopra). Fasi:
   0 sgrassaggio, 1 carteggia danno (P80-P120), 2 sgrassaggio finale, 3 dosaggio stucco, 4 miscela,
   5 stesura con spatola, 6 essiccazione, 7 spia, 8 livellamento, 9 affinamento, 10 finitura, 11 fine.
   Fonti: KMK Refinish, The Care, Stardust Colors, CROP/Nonpaints, documentazione tecnica 3M/Norton. */
(function(){
  const LAB = window.LAB, B = LAB.B, R = LAB.R, G = LAB.G;
  const SID = 'carteggiatura';

  /* ---------- costanti geometria / griglia ---------- */
  const W = 960, H = 540, CELL = 3, GW = W/CELL, GH = H/CELL, N = GW*GH;
  const DEF = {cx:430, cy:345, rx:92, ry:56, rot:-0.18};      // ammaccatura (ellisse)
  const GRITS = [40,80,120,150,180,240,320,400,600];
  const gi = g => GRITS.indexOf(g);
  const SIZE = {S:{r:15, n:'PICCOLA RIGIDA'}, M:{r:38, n:'MEDIA FLESSIBILE'}, L:{r:70, n:'GRANDE FLESSIBILE'}};
  const clamp = (v,a,b)=> v<a?a:(v>b?b:v);
  const pct = v => Math.round(v*100)+'%';

  function er(x,y){   // raggio normalizzato rispetto all'ammaccatura (1 = bordo del danno)
    const dx = x-DEF.cx, dy = y-DEF.cy, c = Math.cos(-DEF.rot), s = Math.sin(-DEF.rot);
    const u = (dx*c-dy*s)/DEF.rx, v = (dx*s+dy*c)/DEF.ry;
    return Math.sqrt(u*u+v*v);
  }
  function rng(seed){ return function(){ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }

  /* ---------- fasi ---------- */
  const PH = [
    {k:'sgrassa1', t:'SGRASSAGGIO INIZIALE', kind:'clean',
     txt:'PULISCI LA ZONA CON '+B('SGRASSANTE')+' E '+B('PANNO TNT')+', POI ASCIUGA CON UN '+B('PANNO PULITO')+'. SE NON SGRASSI, GRASSO E SILICONE '+R('IMPASTANO LA CARTA')+' E SI INFILANO NEI GRAFFI.',
     tips:['1) '+B('SGRASSANTE + PANNO')+': STROFINA TUTTA L\'AREA','2) '+B('PANNO ASCIUTTO')+': ASCIUGA SUBITO','LAVORA TRA '+B('18 E 25 °C')+', NON SU PARTI CALDE']},
    {k:'carteggia1', t:'CARTEGGIA IL DANNO', kind:'sand',
     txt:'GRANA '+G('P80-P120')+' (GROSSA). CARTEGGIA TUTTO IL DANNO FINO ALLA '+B('LAMIERA NUDA')+' E ALLARGA DI QUALCHE CM INTORNO (CORONA DI APPOGGIO) PER FAR ADERIRE LO STUCCO. MOVIMENTI '+B('CIRCOLARI / A OTTO')+', PRESSIONE LEGGERA. '+R('NON USCIRE DALLA ZONA')+'.',
     tips:['TOGLI TUTTA LA '+R('RUGGINE'),'LO STUCCO SI USA DA CIRCA '+B('0,5 MM')+' DI PROFONDITÀ IN SU','LAMIERA NUDA: STUCCARE SUBITO']},
    {k:'sgrassa2', t:'SGRASSAGGIO FINALE', kind:'clean',
     txt:'RIPETI LA PULIZIA: ELIMINA LA '+B('POLVERE')+' DI CARTEGGIATURA E I CONTAMINANTI INVISIBILI PRIMA DELLO STUCCO.',
     tips:['STESSO METODO: '+B('SGRASSANTE')+' POI '+B('PANNO ASCIUTTO')]},
    {k:'dosa', t:'DOSA LO STUCCO', kind:'stucco',
     txt:'STUCCO POLIESTERE '+B('BICOMPONENTE')+': INDURENTE CIRCA '+G('2 - 2,5 %')+' DEL PESO DELLO STUCCO (USA LA '+B('BILANCIA')+'). MISCELA SU TAVOLETTA PULITA, '+R('MAI SU CARTONE')+'.',
     tips:['APRI IL '+B('BANCO STUCCO')+' E SCEGLI LA QUANTITÀ DI INDURENTE']},
    {k:'miscela', t:'MESCOLA LO STUCCO', kind:'stucco',
     txt:'INCROCIA LE SPATOLE CON MOVIMENTI '+B('RAPIDI E UNIFORMI')+' FINO A COLORE '+G('OMOGENEO (ROSA)')+', SENZA STRISCE. IL '+R('TEMPO DI LAVORABILITÀ')+' È GIÀ PARTITO: PREPARA SOLO LO STUCCO CHE RIESCI AD APPLICARE.',
     tips:['TRASCINA LE SPATOLE SULL\'IMPASTO']},
    {k:'stendi', t:'STENDI LO STUCCO', kind:'stucco',
     txt:'SCEGLI LA SPATOLA GIUSTA PER L\'AREA ('+B('MEDIA FLESSIBILE')+'). STENDI NELLO '+B('STESSO SENSO')+', PIÙ PRESSIONE SUI BORDI E MANO LEGGERA AL CENTRO, STRATO UNICO E UNIFORME, UN PO\' IN ECCESSO PER LA CARTEGGIATURA. '+R('NON RITOCCARE')+' LO STUCCO GIÀ STESO. SPESSORE TOTALE '+R('MAX 3 MM')+'.',
     tips:['CORONA COMPRESA: COPRI TUTTA L\'AMMACCATURA','PULISCI LE SPATOLE A FINE LAVORO']},
    {k:'essicca', t:'ESSICCAZIONE', kind:'dry',
     txt:'ATTENDI L\'INDURIMENTO (CIRCA '+B('20 MIN A 20 °C')+'; CONTROLLA LA SCHEDA DEL PRODOTTO). PUOI ACCELERARE CON '+B('LAMPADA INFRAROSSI')+' RISPETTANDO I LIMITI DEL PRODOTTO. '+R('NON CARTEGGIARE STUCCO TENERO')+'.',
     tips:['SCEGLI ARIA O LAMPADA, POI USA IL '+B('TEST INDURIMENTO')]},
    {k:'spia', t:'APPLICA LA SPIA', kind:'spia',
     txt:'LA '+B('SPIA DI CARTEGGIATURA')+' (POLVERE O SPRAY) EVIDENZIA I PUNTI ALTI E BASSI: CARTEGGIANDO SPARISCE DAI PUNTI ALTI E RESTA NEI '+R('PUNTI BASSI')+'.',
     tips:['USA IL PULSANTE '+B('APPLICA SPIA')]},
    {k:'livella', t:'LIVELLA LO STUCCO', kind:'sand',
     txt:'GRANA '+G('P80-P150')+' (CONSIGLIATA P120) CON '+B('BLOCCO')+' O LEVIGATRICE: A MANO LIBERA SI FANNO ONDE. CARTEGGIA FINO A FAR SPARIRE LA SPIA. SPIA RIMASTA = '+R('PUNTO BASSO')+' → RISTUCCA. FERMATI '+B('A LIVELLO DELLA VERNICE')+', NON ARRIVARE ALLA LAMIERA.',
     tips:['MOVIMENTI A OTTO O INCROCIATI','CON LA LEVIGATRICE SERVONO GLI '+B('OTOPROTETTORI')]},
    {k:'affina', t:'AFFINA LA SUPERFICIE', kind:'sand',
     txt:'GRANA '+G('P180-P240')+'. '+R('NON SALTARE PIÙ DI 2 GRANE')+' RISPETTO ALL\'ULTIMA USATA: I GRAFFI PROFONDI RESTEREBBERO. CARTEGGIA ANCHE LA CORONA INTORNO ALLO STUCCO.',
     tips:['NON TORNARE A GRANE PIÙ GROSSE']},
    {k:'finitura', t:'FINITURA PRIMA DEL FONDO', kind:'sand',
     txt:'GRANA '+G('P320-P400')+': ELIMINA I SEGNI DELLE GRANE GROSSE PRIMA DEL FONDO (ALCUNE VERNICI PRETENDONO ALMENO '+B('P320')+').',
     tips:['COPRI TUTTA LA ZONA, CORONA COMPRESA']},
    {k:'fine', t:'PRONTO PER IL FONDO', kind:'none', txt:'LAVORAZIONE COMPLETATA.', tips:[]}
  ];

  const ORDER_WHY = {
    clean:{3:'LO STUCCO È IN PREPARAZIONE: LA ZONA È GIÀ PULITA',4:'LO STUCCO È IN MISCELAZIONE: IL TEMPO DI LAVORABILITÀ NON SI FERMA',5:'NON SI PULISCE SULLO STUCCO FRESCO: SI ROVINA LA STESURA',6:'NON SI TOCCA LO STUCCO CHE STA INDURENDO',7:'LA SPIA NON VA RIMOSSA ORA, SERVE PER CARTEGGIARE'},
    sand:{0:'GRASSO E SILICONE SI INFILANO NEI GRAFFI E IMPASTANO LA CARTA: PRIMA SI SGRASSA',2:'LA POLVERE RESIDUA SOTTO LO STUCCO COMPROMETTE L\'ADESIONE: PRIMA SI PULISCE',3:'LA ZONA È GIÀ CARTEGGIATA: ORA SI PREPARA LO STUCCO',4:'STAI MISCELANDO: IL TEMPO DI LAVORABILITÀ NON SI FERMA',5:'LO STUCCO FRESCO NON SI CARTEGGIA, VA STESO',6:'LO STUCCO NON È ANCORA INDURITO: LA CARTA SI IMPASTA E LO STUCCO SI STRAPPA',7:'SENZA SPIA NON VEDI I PUNTI ALTI E BASSI: PRIMA LA SPIA'},
    spatula:{0:'NON SI STUCCA SU SUPERFICIE SPORCA E NON CARTEGGIATA',1:'LA ZONA NON È ANCORA PREPARATA (CARTEGGIATURA E ADESIONE)',2:'LA ZONA NON È ANCORA PULITA DALLA POLVERE',3:'LO STUCCO NON È ANCORA DOSATO E MISCELATO',4:'LO STUCCO NON È ANCORA PRONTO: COMPLETA LA MESCOLA',6:'NON SI RITOCCA LO STUCCO CHE STA INDURENDO: SI CREANO STRAPPI E BOLLE',7:'LO STUCCO È GIÀ INDURITO: NON SI STENDE NIENTE ALTRO',8:'LO STUCCO È INDURITO: PER AGGIUNGERNE ANCORA SERVE UNA RISTUCCATURA',9:'LO STUCCO È GIÀ LIVELLATO',10:'LO STUCCO È GIÀ LIVELLATO'},
    spia:{0:'PRIMA SI PREPARA LA SUPERFICIE',1:'PRIMA SI PREPARA LA SUPERFICIE',2:'PRIMA SI PREPARA LA SUPERFICIE',3:'LA SPIA SERVE SOLO DOPO LO STUCCO INDURITO',4:'LA SPIA SERVE SOLO DOPO LO STUCCO INDURITO',5:'LA SPIA SERVE SOLO DOPO LO STUCCO INDURITO',6:'LA SPIA SU STUCCO TENERO SI IMPASTA',8:'LA SPIA È GIÀ STATA APPLICATA',9:'LA SPIA SERVE SOLO PER IL LIVELLAMENTO',10:'LA SPIA SERVE SOLO PER IL LIVELLAMENTO'},
    mix:{0:'MISCELARE ORA FA SPRECARE IL TEMPO DI LAVORABILITÀ: LO STUCCO INDURIREBBE NEL CONTENITORE',1:'MISCELARE ORA FA SPRECARE IL TEMPO DI LAVORABILITÀ: LO STUCCO INDURIREBBE NEL CONTENITORE',2:'MISCELARE ORA FA SPRECARE IL TEMPO DI LAVORABILITÀ: LO STUCCO INDURIREBBE NEL CONTENITORE'},
    dry:{0:'NON C\'È ANCORA STUCCO DA ESSICCARE',1:'NON C\'È ANCORA STUCCO DA ESSICCARE',2:'NON C\'È ANCORA STUCCO DA ESSICCARE',3:'NON C\'È ANCORA STUCCO DA ESSICCARE',4:'LO STUCCO NON È STATO ANCORA STESO',5:'LO STUCCO NON È STATO ANCORA CONFERMATO: COMPLETA LA STESURA',7:'LO STUCCO È GIÀ INDURITO',8:'LO STUCCO È GIÀ INDURITO',9:'LO STUCCO È GIÀ INDURITO',10:'LO STUCCO È GIÀ INDURITO'}
  };
  const OK_PHASES = {wet:[0,1,2,8,9,10], dry:[0,1,2,8,9,10], sand:[1,8,9,10], spatula:[5], spia:[7]};
  const PEN = {DPI:8, ORDINE:8, GRANA:6, SALTO:6, SUPPORTO:5, SPATOLA:4, SUPERFICIE:5, DOSAGGIO:8, TEMPO:8, ZONA:4, INCOMPLETO:3, ESSICCAZIONE:8, RITOCCHI:4, RISTUCCO:5, ADESIONE:6};

  /* ================== MOUNT ================== */
  function mount(root){
    const ST = {phase:0, tool:null, grit:null, support:'blocco', size:null,
      dosing:{surface:'tavoletta', hard:0}, mix:0, pot:null, batch:0, cure:null, lastGrit:null,
      out:0, flags:{}, cur:{x:0,y:0,in:false}, alive:true, ovlOpen:true, streaks:[], progressT:0};

    /* ---- DOM ---- */
    root.innerHTML =
      '<div class="ex">'+
        '<div class="card"><h3>PASSI</h3><ul class="steps" id="steps"></ul></div>'+
        '<div>'+
          '<div id="guide"></div>'+
          '<div class="vehicle3d"></div>'+
          '<div class="stagebox"><canvas id="cv" width="'+W+'" height="'+H+'"></canvas><div class="hud" id="hud"></div><div id="ovl"></div></div>'+
          '<div class="fb" id="fb" role="status" aria-live="polite"></div>'+
        '</div>'+
        '<div class="card pal" id="pal"></div>'+
      '</div>';
    const $ = s => root.querySelector(s);
    const v3 = LAB.viewer3d.mount($('.vehicle3d'), {view:'porta', zones:['door','dentArea','dentLow'], dent:true, label:'AMMACCATURA',
      onFail:()=>{ $('.vehicle3d').innerHTML = '<p class="notice">Modello 3D non disponibile su questo dispositivo: la simulazione del pannello resta qui sotto.</p>'; }});
    const cv = $('#cv'), ctx = cv.getContext('2d', {willReadFrequently:true});
    const fbEl = $('#fb'), ovl = $('#ovl');

    /* ---- campi (griglia) ---- */
    const PAINT = new Float32Array(N).fill(1), RUST = new Float32Array(N), D = new Float32Array(N), STU = new Float32Array(N);
    const DIRT = new Float32Array(N), WET = new Float32Array(N), SPIA = new Float32Array(N), FINE = new Float32Array(N), NZ = new Float32Array(N), WORK = new Float32Array(N), HT = new Float32Array(N);
    const ZONE = new Uint8Array(N);
    const defIdx = [], ringIdx = [], cleanIdx = [], zoneIdx = [];
    const rnd = rng(20261129);
    for(let gy=0; gy<GH; gy++) for(let gx=0; gx<GW; gx++){
      const i = gy*GW+gx, x = (gx+.5)*CELL, y = (gy+.5)*CELL, r = er(x,y);
      NZ[i] = rnd()*2-1;
      if(r<1.9){
        ZONE[i] = r<1 ? 1 : r<1.4 ? 2 : 3;
        if(r<1){ const t = 1-r*r; D[i] = 2.2*t*t; }
        DIRT[i] = 0.4 + 0.6*(0.5+0.5*Math.sin(gx*0.23+gy*0.19+NZ[i]));
        cleanIdx.push(i); if(r<1) defIdx.push(i); else if(r<1.4) ringIdx.push(i);
        if(r<1.4) zoneIdx.push(i);
      }
    }
    // scheggi con ruggine e graffio
    for(let k=0;k<5;k++){
      const a = rnd()*6.28, rho = 0.15+rnd()*0.6, px = DEF.cx+Math.cos(a)*rho*DEF.rx, py = DEF.cy+Math.sin(a)*rho*DEF.ry, rr = 7+rnd()*8;
      for(let gy=Math.floor((py-rr)/CELL); gy<=Math.ceil((py+rr)/CELL); gy++) for(let gx=Math.floor((px-rr)/CELL); gx<=Math.ceil((px+rr)/CELL); gx++){
        const i = gy*GW+gx; if(i<0||i>=N) continue;
        if(Math.hypot((gx+.5)*CELL-px,(gy+.5)*CELL-py)<rr){ PAINT[i]=0; RUST[i]=1; }
      }
    }
    for(let t=0;t<=1;t+=0.01){
      const px = DEF.cx-70+190*t, py = DEF.cy-12+34*t;
      for(let gy=Math.floor((py-4)/CELL); gy<=Math.ceil((py+4)/CELL); gy++) for(let gx=Math.floor((px-4)/CELL); gx<=Math.ceil((px+4)/CELL); gx++){
        const i = gy*GW+gx; if(i>=0&&i<N&&PAINT[i]>0.35) PAINT[i]=0.35;
      }
    }
    // regione renderizzata
    const gx0 = Math.floor((DEF.cx-210)/CELL), gx1 = Math.ceil((DEF.cx+210)/CELL), gy0 = Math.floor((DEF.cy-135)/CELL), gy1 = Math.ceil((DEF.cy+135)/CELL);
    const rx0 = gx0*CELL, ry0 = gy0*CELL, rw = (gx1-gx0)*CELL, rh = (gy1-gy0)*CELL;

    /* ---- sfondo statico disegnato: officina, cavalletti, portiera nel colore scelto ---- */
    const bg = document.createElement('canvas'); bg.width = W; bg.height = H;
    drawBackground(bg.getContext('2d'));
    let baseData = bg.getContext('2d').getImageData(rx0,ry0,rw,rh).data;
    const regionImg = ctx.createImageData(rw,rh);

    function drawBackground(c){
      let g = c.createLinearGradient(0,0,0,H); g.addColorStop(0,'#d5dbe3'); g.addColorStop(1,'#a7b1c0'); c.fillStyle = g; c.fillRect(0,0,W,H);
      c.fillStyle = '#8693a6'; c.fillRect(0,492,W,48);
      c.fillStyle = '#b8c1cf'; for(let x=0;x<W;x+=120) c.fillRect(x,0,3,492);   // pannelli parete
      [150,810].forEach(x=>{ c.fillStyle='#455a64'; c.fillRect(x-14,500,28,34); c.fillRect(x-52,532,104,8); c.fillStyle='#263238'; c.fillRect(x-48,482,96,18); c.fillStyle='#1b1b1b'; c.fillRect(x-48,478,96,6); });
      // sagoma porta
      const body = new Path2D(); body.roundRect(60,190,840,288,28);
      const frame = new Path2D(); frame.moveTo(100,196); frame.lineTo(200,62); frame.lineTo(715,62); frame.lineTo(862,196); frame.closePath();
      const savedPaint = LAB.store.get('lab.paint', null), doorColor = savedPaint&&savedPaint.version===2&&/^#[0-9a-f]{6}$/i.test(savedPaint.color||'') ? savedPaint.color : '#6b7280';
      g = c.createLinearGradient(0,60,0,478); g.addColorStop(0,doorColor); g.addColorStop(.45,doorColor); g.addColorStop(1,'#22262c');
      c.save(); c.shadowColor='#0006'; c.shadowBlur=18; c.shadowOffsetY=8; c.fillStyle=g; c.fill(body); c.fill(frame); c.restore();
      c.fillStyle = g; c.fill(body); c.fill(frame);
      // vano finestrino (vetro smontato) con guarnizione
      const win = new Path2D(); win.moveTo(150,190); win.lineTo(222,90); win.lineTo(690,90); win.lineTo(812,190); win.closePath();
      c.fillStyle = '#1c2230'; c.fill(win); c.lineWidth = 8; c.strokeStyle = '#0e121b'; c.stroke(win);
      c.fillStyle = '#2b3445'; c.fillRect(0,0,0,0);
      // nervature (linea di cintura e di soglia)
      const line = (y,a)=>{ c.fillStyle='rgba(255,255,255,'+a+')'; c.fillRect(70,y,820,4); c.fillStyle='rgba(0,0,0,.25)'; c.fillRect(70,y+4,820,4); };
      line(266,.35); line(428,.2);
      // lucentezza
      g = c.createLinearGradient(0,190,0,300); g.addColorStop(0,'rgba(255,255,255,.22)'); g.addColorStop(1,'rgba(255,255,255,0)');
      c.fillStyle = g; c.beginPath(); c.roundRect(64,194,832,100,24); c.fill();
      // maniglia e serratura
      c.fillStyle='#1f2630'; c.beginPath(); c.roundRect(650,214,120,34,14); c.fill();
      c.fillStyle='#37424f'; c.beginPath(); c.roundRect(658,220,104,14,7); c.fill();
      c.fillStyle='#10151c'; c.beginPath(); c.arc(812,232,10,0,6.3); c.fill();
      // attacco specchietto
      c.fillStyle='#10151c'; c.beginPath(); c.moveTo(120,198); c.lineTo(160,198); c.lineTo(140,168); c.closePath(); c.fill();
      // etichetta area
      c.fillStyle='rgba(255,255,255,.0)';
    }

    /* ================== FEEDBACK / ERRORI ================== */
    function fb(type, html){
      fbEl.className = 'fb '+type;
      fbEl.innerHTML = '<div class="ico">'+LAB.icon(type==='err'?'err':type==='ok'?'ok':'info')+'</div><div>'+html+'</div>';
    }
    function err(code, title, msg, key){
      LAB.logError({station:SID, code:code, title:title, msg:msg, penalty:PEN[code]||5, key:key||(code+':'+ST.phase)});
      fb('err','<b class="kr">'+title+'</b><br>'+msg);
    }
    function info(html){ fb('info', html); }

    /* ================== DPI ================== */
    function reqDpi(kind){
      const base = ['guanti','occhiali','tuta','scarpe'];
      if(kind==='clean'||kind==='stucco') return base.concat(['carboni']);
      if(kind==='sand'){ const a = base.concat(['ffp']); if(ST.support==='levigatrice') a.push('otoprotettori'); return a; }
      if(kind==='spia') return base.concat(['ffp']);
      return ['tuta','scarpe'];
    }
    function dpiGate(kind){
      const c = LAB.checkDpi(reqDpi(kind)); if(c.ok) return true;
      const lines = c.missing.map(id=>{ const d = LAB.dpiById(id); return '• '+B(d.label)+': '+d.why; });
      if(c.missing.includes('carboni') && LAB.state.dpi.has('ffp')) lines.push(R('LA FFP FERMA LA POLVERE, NON I VAPORI DI SOLVENTI E STIRENE'));
      if(c.missing.includes('ffp') && LAB.state.dpi.has('carboni')) lines.push(R('LA MASCHERA AI CARBONI FILTRA I VAPORI, NON LA POLVERE FINE: SERVE ANCHE LA FFP2/FFP3'));
      err('DPI','DPI MANCANTI: NON PUOI INIZIARE', lines.join('<br>'), 'dpi:'+kind+':'+c.missing.join(','));
      return false;
    }
    function refreshNeeded(){ LAB.setNeeded(reqDpi(PH[ST.phase].kind)); }

    /* ================== FASI ================== */
    function setPhase(p){
      ST.phase = p; ST.tool = null; ST.out = 0; ST.flags = {};
      if(p===8){ ST.lastGrit = null; }
      refreshNeeded(); renderAll();
    }
    function guideLezione(){
      const ph = PH[ST.phase], req = reqDpi(ph.kind);
      let h = '<div class="guide"><h4>PASSO '+(ST.phase+1)+' DI 11: '+ph.t+'</h4><p>'+ph.txt+'</p>';
      if(ph.tips.length) h += '<p>'+ph.tips.map(t=>'▸ '+t).join('<br>')+'</p>';
      if(ph.kind!=='none'){
        h += '<div class="chips">'+req.map(id=>{ const d = LAB.dpiById(id), ok = LAB.state.dpi.has(id);
          return '<span class="chip '+(ok?'ok':'ko')+'">'+(ok?'✔ ':'✖ ')+d.label+'</span>'; }).join('')+'</div>';
      }
      return h+'</div>';
    }
    function renderGuide(){
      $('#guide').innerHTML = LAB.state.mode==='lezione' ? guideLezione()
        : '<div class="guide exam"><h4>MODALITÀ VERIFICA</h4><p>NESSUN SUGGERIMENTO: SCEGLI TU DPI, ATTREZZI E ORDINE DELLE OPERAZIONI. OGNI ERRORE TOGLIE PUNTI E VIENE REGISTRATO.</p></div>';
    }
    function renderSteps(){
      const verifica = LAB.state.mode==='verifica';
      $('#steps').innerHTML = PH.slice(0,11).map((p,i)=>{
        const cls = i<ST.phase ? 'done' : i===ST.phase ? 'cur' : '';
        const name = (!verifica || i<ST.phase) ? p.t : (i===ST.phase ? 'PASSO IN CORSO' : '???');
        return '<li class="'+cls+'"><span class="b">'+(i<ST.phase?'✓':(i+1))+'</span><span>'+name+'</span></li>';
      }).join('');
    }

    /* ---- palette attrezzi ---- */
    function renderPal(){
      const T = ST.tool, g = ST.grit;
      const tb = (act, label, on, cls) => '<button class="tbtn '+(cls||'')+(on?' on':'')+'" data-a="'+act+'">'+label+'</button>';
      const grit = (v,l,c)=>'<button class="tbtn grit '+c+((T==='sand'&&g===v)?' on':'')+'" data-a="grit:'+v+'">P'+v+'<small>'+l+'</small></button>';
      let h = '<h3>ATTREZZI</h3>';
      h += '<h5>PULIZIA</h5><div class="row">'+tb('wet','SGRASSANTE + PANNO',T==='wet')+tb('dry','PANNO ASCIUTTO',T==='dry')+'</div>';
      h += '<h5>CARTA ABRASIVA (GRANA)</h5><div class="row">'+
        grit(40,'GROSSA','g1')+grit(80,'GROSSA','g1')+grit(120,'GROSSA','g1')+grit(150,'MEDIA','g2')+grit(180,'MEDIA','g2')+grit(240,'MEDIA','g2')+
        grit(320,'FINE','g3')+grit(400,'FINE','g3')+grit(600,'FINISSIMA','g3')+'</div>';
      h += '<h5>SUPPORTO</h5><div class="row">'+tb('sup:blocco','BLOCCO',ST.support==='blocco')+tb('sup:mano','A MANO LIBERA',ST.support==='mano')+tb('sup:levigatrice','LEVIGATRICE',ST.support==='levigatrice','full')+'</div>';
      h += '<h5>STUCCO</h5><div class="row">'+tb('mix','BANCO STUCCO (DOSA E MESCOLA)',false,'full')+'</div>';
      h += '<h5>SPATOLE</h5><div class="row">'+tb('sz:S','PICCOLA RIGIDA',T==='spatula'&&ST.size==='S')+tb('sz:M','MEDIA FLESSIBILE',T==='spatula'&&ST.size==='M')+tb('sz:L','GRANDE FLESSIBILE',T==='spatula'&&ST.size==='L','full')+'</div>';
      h += '<h5>ESSICCAZIONE E CONTROLLO</h5><div class="row">'+tb('cure:aria','ARIA AMBIENTE',ST.cure&&ST.cure.m==='aria')+tb('cure:ir','LAMPADA IR',ST.cure&&ST.cure.m==='ir')+tb('test','TEST INDURIMENTO',false,'full')+tb('spia','APPLICA SPIA',false,'full')+'</div>';
      h += '<h5>AZIONI</h5><div class="row">'+tb('confirm','✔ CONFERMA PASSO',false,'full go');
      if(ST.phase>=8 && ST.phase<=10) h += tb('ristucca','↺ RISTUCCA (ZONA BASSA)',false,'full warn');
      h += tb('reset','RICOMINCIA',false,'full')+'</div>';
      if(LAB.state.mode==='lezione') h += '<div class="prog" id="prog"></div>';
      $('#pal').innerHTML = h;
    }
    function renderProg(){
      const el = $('#prog'); if(!el) return;
      const m = metrics(), P = ST.phase; let rows = [];
      if(P===0||P===2) rows = [['PULITO',m.clean],['ASCIUTTO',m.dry]];
      else if(P===1) rows = [['LAMIERA NUDA NEL DANNO',m.bare],['CORONA OPACIZZATA',m.key]];
      else if(P===5) rows = [['DANNO RIEMPITO',m.fill]];
      else if(P===8) rows = [['SPIA ELIMINATA / LIVELLO',m.flushA],['PUNTI BASSI',m.low]];
      else if(P===9) rows = [['AFFINATURA',m.fine4]];
      else if(P===10) rows = [['FINITURA',m.fine6]];
      el.innerHTML = rows.map(r=>'<div class="l"><span>'+r[0]+'</span><span>'+pct(r[1])+'</span></div><div class="t"><i style="width:'+pct(r[1])+'"></i></div>').join('');
    }
    function renderAll(){ renderGuide(); renderSteps(); renderPal(); renderOverlay(); renderProg(); dirty = true; }

    /* ================== METRICHE ================== */
    function frac(list, fn){ let c=0; for(let k=0;k<list.length;k++) if(fn(list[k])) c++; return c/list.length; }
    function metrics(){
      return {
        clean: frac(cleanIdx,i=>DIRT[i]<0.12), dry: frac(cleanIdx,i=>WET[i]<0.12),
        bare: frac(defIdx,i=>PAINT[i]<0.1&&RUST[i]<0.1), key: frac(ringIdx,i=>PAINT[i]<0.8),
        fill: frac(defIdx,i=>STU[i]>=D[i]+0.12),
        flushA: frac(defIdx,i=>{ const h=STU[i]-D[i]; return h<=0.06 && h>=-0.12 && SPIA[i]<0.15; }),
        low: frac(defIdx,i=>(STU[i]-D[i])<-0.12),
        fine4: frac(zoneIdx,i=>FINE[i]>=4), fine6: frac(zoneIdx,i=>FINE[i]>=6)
      };
    }

    /* ================== GATE (controlli all'inizio di ogni lavorazione) ================== */
    function orderErr(kind, phase){
      const why = (ORDER_WHY[kind]&&ORDER_WHY[kind][phase]) || 'QUESTA OPERAZIONE NON VA FATTA IN QUESTO PASSO';
      const hint = LAB.state.mode==='lezione' ? '<br>'+G('ORA:')+' '+PH[phase].t : '';
      err('ORDINE','ORDINE ERRATO', why+hint, 'ord:'+kind+':'+phase);
    }
    function gate(tool){
      const kind = tool==='wet'||tool==='dry' ? 'clean' : tool==='sand' ? 'sand' : tool==='spatula' ? 'stucco' : 'spia';
      if(ST.phase===11) return false;
      if(!dpiGate(kind)) return false;
      if(!OK_PHASES[tool].includes(ST.phase)){ orderErr(tool==='wet'||tool==='dry'?'clean':tool, ST.phase); return false; }
      if(tool==='sand') return gateSand();
      if(tool==='spatula') return gateSpatula();
      return true;
    }
    function gateSand(){
      const g = ST.grit, P = ST.phase;
      if(!g){ info('SCEGLI UNA '+B('GRANA')+' DALLA PALETTE.'); return false; }
      const rec = {1:[80,120],8:[80,120,150],9:[180,240],10:[320,400]}[P];
      if(!rec.includes(g)){
        let t='GRANA NON ADATTA', m='';
        if(g===40){ t='GRANA TROPPO GROSSA'; m='LA '+B('P40')+' È TROPPO AGGRESSIVA: FA SOLCHI PROFONDI E ASSOTTIGLIA LA LAMIERA.'; }
        else if(g<rec[0]){ t='GRANA TROPPO GROSSA'; m='LA '+B('P'+g)+' LASCIA SEGNI PROFONDI CHE RESTEREBBERO VISIBILI SOTTO IL FONDO.'; }
        else if(P===1){ t='GRANA TROPPO FINE'; m='LA '+B('P'+g)+' NON ASPORTA LA VERNICE, LA LUCIDA SOLTANTO: PER IL DANNO SERVONO '+B('P80-P120')+'.'; }
        else if(P===8){ t='GRANA TROPPO FINE'; m='LA '+B('P'+g)+' SI INTASA E NON LIVELLA LO STUCCO: SERVONO '+B('P80-P150')+'.'; }
        else if(P===9){ t=(g<rec[0])?'GRANA TROPPO GROSSA':'GRANA TROPPO FINE'; m='PER AFFINARE SERVONO '+B('P180-P240')+'.'; }
        else if(P===10){ t='GRANA TROPPO FINE'; m='LA '+B('P'+g)+' NON È NECESSARIA PRIMA DEL FONDO E PUÒ RIDURRE L\'ADESIONE: USA '+B('P320-P400')+'.'; }
        if(P===9 && g<rec[0]) m = 'TORNARE A UNA GRANA PIÙ GROSSA ('+B('P'+g)+') RIAPRE I GRAFFI GIÀ AFFINATI.';
        err('GRANA', t, m, 'grana:'+P+':'+g); return false;
      }
      if(P>=8){
        if(ST.lastGrit!=null && gi(g)-gi(ST.lastGrit)>3){
          err('SALTO','HAI SALTATO TROPPE GRANE','DA '+B('P'+ST.lastGrit)+' A '+B('P'+g)+': NON SI SALTANO PIÙ DI '+R('2 GRANE')+'. I GRAFFI DELLA GRANA PRECEDENTE NON VENGONO ELIMINATI.','salto:'+P+':'+g); return false;
        }
        if(ST.support==='mano'){
          err('SUPPORTO','SUPPORTO ERRATO','A MANO LIBERA LA PRESSIONE NON È UNIFORME E SI CREANO '+R('ONDE')+': USA IL '+B('BLOCCO')+' O LA '+B('LEVIGATRICE')+'.','sup:'+P); return false;
        }
      }
      ST.lastGrit = g; return true;
    }
    function gateSpatula(){
      if(!ST.size){ info('SCEGLI UNA '+B('SPATOLA')+'.'); return false; }
      if(ST.size==='S'){ err('SPATOLA','SPATOLA TROPPO PICCOLA','CON UNA SPATOLA PICCOLA E RIGIDA SERVONO TROPPI PASSAGGI: SI FORMANO GIUNZIONI E IL '+R('TEMPO DI LAVORABILITÀ')+' NON BASTA. PER QUESTO DANNO SERVE LA '+B('MEDIA FLESSIBILE')+'.','spat:S'); return false; }
      if(ST.size==='L'){ err('SPATOLA','SPATOLA TROPPO GRANDE','LA GRANDE FLESSIBILE COPRE ANCHE LA VERNICE SANA INTORNO ('+R('STUCCO FUORI ZONA')+') E SPRECA STUCCO. SI USA SU PANNELLI CURVI E AREE AMPIE.','spat:L'); return false; }
      if(ST.batch<=0 || !ST.pot){ err('TEMPO','STUCCO FINITO','NON C\'È PIÙ STUCCO FRESCO SULLA SPATOLA: DEVI PREPARARNE UNO NUOVO (BANCO STUCCO).','finito'); return false; }
      return true;
    }

    /* ================== TIMER (lavorabilità, essiccazione) ================== */
    function potTick(now){
      if(ST.pot && (ST.phase===4||ST.phase===5)){
        const left = ST.pot.dur-(now-ST.pot.t0);
        if(left<=0){
          ST.pot = null; ST.batch = 0; ST.mix = 0;
          LAB.logError({station:SID, code:'TEMPO', title:'TEMPO DI LAVORABILITÀ SCADUTO', msg:'LO STUCCO È '+R('INDURITO NEL CONTENITORE')+': ADESSO NON SI STENDE PIÙ. SERVE UN NUOVO IMPASTO (PREPARA SOLO LO STUCCO CHE RIESCI AD APPLICARE).', penalty:PEN.TEMPO, key:'tempo'});
          fb('err','<b class="kr">TEMPO DI LAVORABILITÀ SCADUTO</b><br>LO STUCCO È '+R('INDURITO NEL CONTENITORE')+'. PREPARA UN NUOVO IMPASTO (SOLO QUELLO CHE RIESCI AD APPLICARE).');
          ST.dosing.hard = 0; ST.ovlOpen = true; setPhase(3);
        }
      }
      if(ST.cure && !ST.cure.done){
        const t = (now-ST.cure.t0)/ST.cure.dur;
        if(t>=1){ ST.cure.done = true; ST.cure.p = 1; fb('ok','<b class="kg">STUCCO INDURITO</b><br>OPACO E DURO AL TEST DELL\'UNGHIA. ORA PUOI APPLICARE LA SPIA.'); setPhase(7); }
        else ST.cure.p = t;
      }
    }
    function renderHud(now){
      let h = '';
      if(ST.pot && (ST.phase===4||ST.phase===5)){
        const left = Math.max(0, ST.pot.dur-(now-ST.pot.t0)), f = left/ST.pot.dur, cls = f<0.25?'crit':f<0.5?'warn':'';
        h += '<div class="pill '+cls+'">TEMPO DI LAVORABILITÀ: '+Math.ceil(left/1000)+' S<div class="bar"><i style="width:'+pct(f)+'"></i></div></div>';
        if(ST.phase===5) h += '<div class="pill">STUCCO RESIDUO<div class="bar"><i style="width:'+pct(ST.batch)+'"></i></div></div>';
      }
      if(ST.cure && !ST.cure.done && ST.phase===6){
        const min = Math.round(ST.cure.p*ST.cure.min);
        h += '<div class="pill">ESSICCAZIONE (SIMULATA): '+min+' / '+ST.cure.min+' MIN<div class="bar"><i style="width:'+pct(ST.cure.p)+'"></i></div></div>';
      }
      if(h!==ST.lastHud){ $('#hud').innerHTML = h; ST.lastHud = h; }
    }

    /* ================== OVERLAY STUCCO (dosaggio + mescola) ================== */
    let mixCv = null, mixCtx = null;
    function renderOverlay(){
      const P = ST.phase;
      if((P===3||P===4) && ST.ovlOpen){
        ovl.innerHTML = '<div class="ovl"><div class="panel" id="opanel"></div></div>';
        if(P===3) renderDosing(); else renderMixing();
      } else ovl.innerHTML = '';
    }
    function ratio(){ return ST.dosing.hard; }   // 100 g di stucco -> grammi di indurente = percentuale
    function renderDosing(){
      const d = ST.dosing, panel = $('#opanel'), lez = LAB.state.mode==='lezione';
      panel.innerHTML =
        '<h3>BANCO STUCCO: DOSAGGIO</h3>'+
        '<div><b>1) SUPERFICIE DI MISCELAZIONE</b></div>'+
        '<div class="rowb"><button class="tbtn '+(d.surface==='tavoletta'?'on':'')+'" data-o="surf:tavoletta">TAVOLETTA PULITA</button><button class="tbtn '+(d.surface==='cartone'?'on':'')+'" data-o="surf:cartone">SCATOLA DI CARTONE</button></div>'+
        '<div><b>2) BILANCIA</b>: STUCCO <span class="bil">100.0 g</span> &nbsp; INDURENTE <span class="bil" id="hardv">'+d.hard.toFixed(1)+' g</span></div>'+
        '<input type="range" id="hard" min="0" max="6" step="0.1" value="'+d.hard+'">'+
        '<div class="zonebar">'+(lez?'<div class="win" style="left:'+(2/6*100)+'%;width:'+(0.5/6*100)+'%"></div>':'')+'<div class="mk" id="hmk" style="left:calc('+(d.hard/6*100)+'% - 3px)"></div></div>'+
        '<div id="hardr" style="font-size:20px">RAPPORTO: <b>'+ratio().toFixed(1)+' %</b> DEL PESO DELLO STUCCO</div>'+
        (lez?'<p>RAPPORTO CORRETTO: '+G('CIRCA 2 - 2,5 %')+' (2,0 - 2,5 g OGNI 100 g). TEMPERATURA '+B('18 - 25 °C')+'.</p>':'')+
        '<div class="rowb"><button class="btn green" data-o="confirm">CONFERMA DOSAGGIO</button><button class="btn" data-o="close">GUARDA LA PORTA</button></div>';
      const sl = panel.querySelector('#hard');
      sl.oninput = ()=>{ d.hard = parseFloat(sl.value);
        panel.querySelector('#hardv').textContent = d.hard.toFixed(1)+' g';
        panel.querySelector('#hardr').innerHTML = 'RAPPORTO: <b>'+d.hard.toFixed(1)+' %</b> DEL PESO DELLO STUCCO';
        panel.querySelector('#hmk').style.left = 'calc('+(d.hard/6*100)+'% - 3px)'; };
      panel.onclick = e=>{
        const b = e.target.closest('[data-o]'); if(!b) return; const o = b.dataset.o;
        if(o.startsWith('surf:')){ d.surface = o.slice(5); renderDosing(); }
        else if(o==='close'){ ST.ovlOpen = false; renderOverlay(); }
        else if(o==='confirm') confirmDosing();
      };
    }
    function confirmDosing(){
      const d = ST.dosing;
      if(!dpiGate('stucco')) return;
      if(d.surface==='cartone'){ err('SUPERFICIE','SUPERFICIE SBAGLIATA','IL '+R('CARTONE')+' ASSORBE E CONTAMINA LO STUCCO: MISCELA SU UNA '+B('TAVOLETTA PULITA')+' (O PIANETTA).'); return; }
      const r = ratio();
      if(r<1.8){ err('DOSAGGIO','POCO INDURENTE', 'CON '+R(r.toFixed(1)+' %')+' DI INDURENTE LO STUCCO '+R('NON INDURISCE')+' BENE (RESTA TENERO E APPICCICOSO). IL RAPPORTO È CIRCA '+B('2 - 2,5 %')+'.'); return; }
      if(r>2.7){ err('DOSAGGIO','TROPPO INDURENTE','CON '+R(r.toFixed(1)+' %')+' IL TEMPO DI LAVORABILITÀ È BREVISSIMO, LO STUCCO DIVENTA FRAGILE E PUÒ '+R('MACCHIARE IL FONDO')+'. IL RAPPORTO È CIRCA '+B('2 - 2,5 %')+'.'); return; }
      fb('ok','<b class="kg">DOSAGGIO CORRETTO</b> ('+r.toFixed(1)+' %). ADESSO MESCOLA IN FRETTA: DOPO LA PRIMA MESCOLATA PARTE IL '+B('TEMPO DI LAVORABILITÀ')+'.');
      // strisce di indurente proporzionali alla dose
      const rr = rng(77); ST.streaks = [];
      for(let k=0;k<Math.round(6+r*4);k++) ST.streaks.push({x:170+rr()*140,y:70+rr()*140,dx:(rr()-.5)*120,dy:(rr()-.5)*70});
      ST.mix = 0; setPhase(4);
    }
    function renderMixing(){
      const panel = $('#opanel'), lez = LAB.state.mode==='lezione';
      panel.innerHTML = '<h3>BANCO STUCCO: MESCOLA</h3>'+
        (lez?'<p>TRASCINA LE SPATOLE SULL\'IMPASTO CON MOVIMENTI '+B('RAPIDI E UNIFORMI')+' FINO A COLORE '+G('ROSA OMOGENEO')+'.</p>':'<p>MESCOLA LO STUCCO.</p>')+
        '<canvas class="mixcv" width="480" height="280"></canvas>'+
        '<div class="prog"><div class="l"><span>OMOGENEITÀ</span><span id="mixp">0%</span></div><div class="t"><i id="mixb" style="width:0"></i></div></div>'+
        '<div class="rowb"><button class="btn" data-o="close">GUARDA LA PORTA</button></div>';
      mixCv = panel.querySelector('canvas'); mixCtx = mixCv.getContext('2d'); drawMix(null);
      let down = false, last = null;
      const pos = e=>{ const r = mixCv.getBoundingClientRect(); return {x:(e.clientX-r.left)*480/r.width, y:(e.clientY-r.top)*280/r.height}; };
      mixCv.onpointerdown = e=>{
        if(e.pointerType==='mouse' && e.button!==0) return; e.preventDefault();
        if(!dpiGate('stucco')) return;
        mixCv.setPointerCapture(e.pointerId); down = true; last = pos(e);
        if(!ST.pot){ ST.pot = {t0:performance.now(), dur: LAB.state.mode==='lezione'?240000:150000}; }
      };
      mixCv.onpointermove = e=>{
        const p = pos(e);
        if(down && last){ ST.mix = Math.min(1, ST.mix + Math.hypot(p.x-last.x,p.y-last.y)/1500); }
        last = p; drawMix(p);
        const pe = panel.querySelector('#mixp'); if(pe){ pe.textContent = pct(ST.mix); panel.querySelector('#mixb').style.width = pct(ST.mix); }
        if(ST.mix>=1 && down){ down=false; ST.batch = 1; ST.ovlOpen = false;
          fb('ok','<b class="kg">IMPASTO OMOGENEO</b><br>COLORE UNIFORME, SENZA STRISCE. ORA CORRI A '+B('STENDERLO')+' PRIMA CHE INDURISCA!'); setPhase(5); }
      };
      mixCv.onpointerup = mixCv.onpointercancel = ()=>{ down=false; last=null; };
      panel.onclick = e=>{ const b = e.target.closest('[data-o]'); if(b && b.dataset.o==='close'){ ST.ovlOpen=false; renderOverlay(); } };
    }
    function drawMix(p){
      const c = mixCtx; if(!c) return; c.clearRect(0,0,480,280);
      c.fillStyle = ST.dosing.surface==='cartone' ? '#b08a5a' : '#eceff1'; c.fillRect(10,10,460,260);
      const m = ST.mix, col = [226+(238-226)*m, 214+(168-214)*m, 190+(172-190)*m].map(Math.round);
      c.fillStyle = 'rgb('+col+')'; c.beginPath(); c.ellipse(240,140,110,80,0,0,6.3); c.fill();
      c.save(); c.beginPath(); c.ellipse(240,140,110,80,0,0,6.3); c.clip();
      c.globalAlpha = Math.pow(1-m,0.8)*0.95; c.strokeStyle = '#d32f4a'; c.lineWidth = 8; c.lineCap = 'round';
      ST.streaks.forEach(s=>{ c.beginPath(); c.moveTo(s.x,s.y); c.quadraticCurveTo(s.x+s.dx*0.2,s.y+s.dy,s.x+s.dx,s.y+s.dy*0.4); c.stroke(); });
      c.restore();
      if(p){ c.save(); c.translate(p.x,p.y); [-0.6,0.6].forEach(a=>{ c.save(); c.rotate(a); c.fillStyle='#78909c'; c.fillRect(-4,-4,8,70); c.fillStyle='#37474f'; c.fillRect(-14,-14,28,16); c.restore(); }); c.restore(); }
    }

    /* ================== STAMP (effetti sulla griglia) ================== */
    const parts = [];
    function cells(x,y,Rr,fn){
      const cx0 = Math.max(gx0, Math.floor((x-Rr)/CELL)), cx1 = Math.min(gx1-1, Math.ceil((x+Rr)/CELL));
      const cy0 = Math.max(gy0, Math.floor((y-Rr)/CELL)), cy1 = Math.min(gy1-1, Math.ceil((y+Rr)/CELL));
      for(let gy=cy0; gy<=cy1; gy++) for(let gx=cx0; gx<=cx1; gx++){
        const d = Math.hypot((gx+.5)*CELL-x,(gy+.5)*CELL-y); if(d>=Rr) continue;
        fn(gy*GW+gx, 1-d/Rr);
      }
    }
    function stampClean(x,y,wet){
      cells(x,y,34,(i,f)=>{
        if(wet){ DIRT[i] = Math.max(0,DIRT[i]-0.30*f); WET[i] = Math.min(1,WET[i]+0.8*f); }
        else { if(WET[i]>0.02){ WET[i] = Math.max(0,WET[i]-0.6*f); DIRT[i] = Math.max(0,DIRT[i]-0.08*f); } else DIRT[i] = Math.max(0,DIRT[i]-0.03*f); }
      });
    }
    const PAINT_RATE = {80:0.07, 120:0.045}, STU_RATE = {80:0.14,120:0.10,150:0.07,180:0.045,240:0.03,320:0.018,400:0.012};
    function stampSand(x,y){
      const g = ST.grit, gidx = gi(g), P = ST.phase;
      const mul = ST.support==='levigatrice' ? 2.2 : ST.support==='blocco' ? 1 : 0.8;
      const r = er(x,y);
      if(P===1 && r>1.65){ ST.out++; if(ST.out>25 && !ST.flags.out){ ST.flags.out = 1; err('ZONA','HAI CARTEGGIATO FUORI ZONA','STAI GRAFFIANDO LA '+R('VERNICE SANA')+' INTORNO AL DANNO: LIMITA LA CARTEGGIATURA AL DANNO PIÙ UNA CORONA DI POCHI CM.','zona'); } }
      if(P>=8 && r>1.65){ ST.out++; if(ST.out>25 && !ST.flags.out){ ST.flags.out = 1; err('ZONA','HAI CARTEGGIATO FUORI ZONA','CARTEGGIARE LONTANO DALLO STUCCO ROVINA LA '+R('VERNICE SANA')+'.','zona8'); } }
      cells(x,y,P===1?26:30,(i,f)=>{
        if(P===1){
          const pr = PAINT_RATE[g]*f*mul;
          PAINT[i] = Math.max(0,PAINT[i]-pr); RUST[i] = Math.max(0,RUST[i]-pr*1.6);
          DIRT[i] = Math.min(1,DIRT[i]+0.18*f); FINE[i] = gidx;
        } else {
          const h = STU[i]-D[i];
          if(STU[i]>0.01){ const fac = clamp((h+0.05)/0.25,0,1); STU[i] = Math.max(0, STU[i]-STU_RATE[g]*f*mul*fac); }
          if(h>-0.10) SPIA[i] = Math.max(0, SPIA[i]-0.30*f);
          DIRT[i] = Math.min(1,DIRT[i]+0.10*f);
          if(f>0.2) FINE[i] = gidx;
        }
      });
      for(let k=0;k<2&&parts.length<260;k++) parts.push({x:x+(Math.random()-.5)*20,y:y+(Math.random()-.5)*20,vx:(Math.random()-.5)*2,vy:-0.4-Math.random()*1.2,l:1,c:P===1?'#b9bcc4':'#e6e2d6'});
    }
    function stampStucco(x,y){
      const Rr = SIZE[ST.size].r;
      ST.batch = Math.max(0, ST.batch-0.0022*Rr/38);
      cells(x,y,Rr,(i,f)=>{
        if(ZONE[i]===0) return;
        const T = D[i]>0 ? D[i]+0.45+0.28*NZ[i] : 0.22+0.10*NZ[i];
        if(STU[i]<T) STU[i] += (T-STU[i])*0.34*f; else STU[i] += (T-STU[i])*0.10*f;
        WORK[i] += f;
      });
    }
    function strokeTo(x,y){
      const L = ST.last; if(!L){ ST.last = {x,y}; return; }
      let dx = x-L.x, dy = y-L.y, dist = Math.hypot(dx,dy);
      const step = ST.tool==='spatula' ? 8 : 6; let n = Math.floor(dist/step);
      for(let k=1;k<=n;k++){
        const px = L.x+dx*k/dist*step, py = L.y+dy*k/dist*step; applyStamp(px,py);
      }
      if(n>0){ ST.last = {x:L.x+dx/dist*step*n, y:L.y+dy/dist*step*n}; dirty = true; }
    }
    function applyStamp(x,y){
      const t = ST.tool;
      if(t==='wet') stampClean(x,y,true); else if(t==='dry') stampClean(x,y,false);
      else if(t==='sand') stampSand(x,y); else if(t==='spatula'){ if(ST.batch>0) stampStucco(x,y); }
    }

    /* ================== DISEGNO ================== */
    let dirty = true, raf = 0;
    function renderRegion(){
      const out = regionImg.data, base = baseData, P = ST.phase, cured = P>=7 || (ST.cure&&ST.cure.done);
      for(let gy=gy0; gy<gy1; gy++) for(let gx=gx0; gx<gx1; gx++){ const i = gy*GW+gx; HT[i] = (STU[i]>0.02?STU[i]:0)-D[i]; }
      for(let gy=gy0; gy<gy1; gy++){
        for(let gx=gx0; gx<gx1; gx++){
          const i = gy*GW+gx, p = PAINT[i], ru = RUST[i], s = STU[i], nz = NZ[i];
          const shade = clamp((HT[i-1]-HT[i+1]+HT[i-GW]-HT[i+GW])*1.7,-0.6,0.6);
          const scuff = p<1 ? clamp((1-p)*1.2,0,0.7) : 0, metalW = p<0.5 ? clamp((0.5-p)/0.4,0,1) : 0;
          const stW = s>0.02 ? clamp(s/0.25,0,1) : 0;
          const sc = cured ? [216,206,190] : [238,170,168];
          const fn = FINE[i], grain = fn>0 ? (10-fn)*2.0 : (stW>0 ? 3 : 0);
          const spA = SPIA[i]>0.01 ? SPIA[i]*0.82*(0.75+0.25*nz) : 0;
          const dA = DIRT[i]>0.01 ? (P===0 ? DIRT[i]*0.30 : DIRT[i]*0.50) : 0;
          const dC = P===0 ? [176,160,100] : [205,205,208];
          const wA = WET[i]>0.01 ? WET[i]*0.32 : 0;
          for(let py=0; py<CELL; py++) for(let px=0; px<CELL; px++){
            const bi = (((gy-gy0)*CELL+py)*rw + (gx-gx0)*CELL+px)*4;
            let r = base[bi], g = base[bi+1], b = base[bi+2];
            if(scuff){ r += (178-r)*scuff; g += (74-g)*scuff; b += (74-b)*scuff; }
            if(metalW){ r += (150-r)*metalW; g += (156-g)*metalW; b += (162-b)*metalW; }
            if(ru>0.02){ const a = ru*0.9; r += (132-r)*a; g += (78-g)*a; b += (48-b)*a; }
            if(stW){ r += (sc[0]-r)*stW; g += (sc[1]-g)*stW; b += (sc[2]-b)*stW; }
            if(grain){ const n = nz*grain*((px+py)%2?1:-1); r += n; g += n; b += n; }
            const k = 1+shade*0.5; r *= k; g *= k; b *= k;
            if(spA){ r += (28-r)*spA; g += (28-g)*spA; b += (30-b)*spA; }
            if(dA){ r += (dC[0]-r)*dA; g += (dC[1]-g)*dA; b += (dC[2]-b)*dA; }
            if(wA){ r += (190-r)*wA; g += (222-g)*wA; b += (255-b)*wA; }
            out[bi] = r<0?0:r>255?255:r; out[bi+1] = g<0?0:g>255?255:g; out[bi+2] = b<0?0:b>255?255:b; out[bi+3] = 255;
          }
        }
      }
      ctx.putImageData(regionImg, rx0, ry0);
    }
    function ellipsePath(k){ ctx.beginPath(); ctx.ellipse(DEF.cx,DEF.cy,DEF.rx*k,DEF.ry*k,DEF.rot,0,6.2832); }
    function draw(){
      ctx.drawImage(bg,0,0); renderRegion();
      // guide visive solo in Lezione
      if(LAB.state.mode==='lezione' && ST.phase<11){
        ctx.save(); ctx.lineWidth = 3; ctx.setLineDash([10,8]);
        ctx.strokeStyle = '#ffffff'; ellipsePath(1); ctx.stroke();
        ctx.strokeStyle = '#ffd54f'; ellipsePath(1.4); ctx.stroke();
        ctx.setLineDash([]); ctx.font = '900 15px Barlow, Arial'; ctx.textAlign = 'center';
        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#14213d'; ctx.lineWidth = 4;
        const lab = (t,x,y)=>{ ctx.strokeText(t,x,y); ctx.fillText(t,x,y); };
        lab('DANNO', DEF.cx, DEF.cy+4); lab('CORONA DI APPOGGIO', DEF.cx, DEF.cy+DEF.ry*1.4+22);
        ctx.restore();
      }
      // particelle
      for(let k=parts.length-1;k>=0;k--){ const q = parts[k]; q.x += q.vx; q.y += q.vy; q.vy += 0.04; q.l -= 0.03; if(q.l<=0){ parts.splice(k,1); continue; }
        ctx.globalAlpha = q.l; ctx.fillStyle = q.c; ctx.fillRect(q.x,q.y,3,3); } ctx.globalAlpha = 1;
      // cursore attrezzo
      if(ST.cur.in && ST.tool){
        const t = ST.tool; let rr = t==='wet'||t==='dry' ? 34 : t==='sand' ? (ST.phase===1?26:30) : (ST.size?SIZE[ST.size].r:20);
        ctx.save(); ctx.lineWidth = 4; ctx.strokeStyle = t==='sand'?'#0d47a1':t==='spatula'?'#e65100':'#1b7f3a'; ctx.fillStyle = ctx.strokeStyle+'33';
        ctx.beginPath(); ctx.arc(ST.cur.x,ST.cur.y,rr,0,6.2832); ctx.fill(); ctx.stroke();
        ctx.font = '900 15px Barlow, Arial'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#14213d'; ctx.lineWidth = 4;
        const lbl = t==='wet'?'SGRASSANTE':t==='dry'?'ASCIUTTO':t==='sand'?('P'+ST.grit):SIZE[ST.size].n;
        ctx.strokeText(lbl,ST.cur.x,ST.cur.y-rr-6); ctx.fillText(lbl,ST.cur.x,ST.cur.y-rr-6); ctx.restore();
      }
      // bandiera di fine
      if(ST.phase===11){ ctx.save(); ctx.fillStyle='rgba(27,127,58,.92)'; ctx.fillRect(250,18,460,44); ctx.fillStyle='#fff'; ctx.font='900 26px Barlow, Arial'; ctx.textAlign='center'; ctx.fillText('SUPERFICIE PRONTA PER IL FONDO',480,50); ctx.restore(); }
    }
    let lastProg = 0;
    function loop(now){
      if(!ST.alive) return; raf = requestAnimationFrame(loop);
      potTick(now); renderHud(now);
      if(dirty || parts.length){ draw(); dirty = false; }
      if(now-lastProg>350 && LAB.state.mode==='lezione'){ lastProg = now; renderProg(); }
    }

    /* ================== INPUT SUL CANVAS ================== */
    let drawing = false;
    const cpos = e=>{ const r = cv.getBoundingClientRect(); return {x:(e.clientX-r.left)*W/r.width, y:(e.clientY-r.top)*H/r.height}; };
    ['dragstart','selectstart','contextmenu'].forEach(ev=>cv.addEventListener(ev, e=>e.preventDefault()));
    cv.addEventListener('pointerdown', e=>{
      if(e.pointerType==='mouse' && e.button!==0) return;
      e.preventDefault();
      const p = cpos(e); ST.cur = {x:p.x,y:p.y,in:true};
      if(!ST.tool){ info('SCEGLI UN ATTREZZO DALLA PALETTE A DESTRA.'); return; }
      if(!gate(ST.tool)) return;
      cv.setPointerCapture(e.pointerId); drawing = true; ST.last = null;
      if(ST.tool==='dry'){ ST.flags.dryDirty = false; }
      strokeTo(p.x,p.y); applyStamp(p.x,p.y); dirty = true;
    });
    cv.addEventListener('pointermove', e=>{
      const p = cpos(e); ST.cur = {x:p.x,y:p.y,in:true}; cv.classList.toggle('hide', !!ST.tool); dirty = true;
      if(drawing) strokeTo(p.x,p.y);
    });
    const end = ()=>{ if(drawing){ drawing = false; ST.last = null; postStroke(); } };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    cv.addEventListener('pointerleave', ()=>{ ST.cur.in = false; dirty = true; });
    function postStroke(){
      if(ST.tool==='dry' && (ST.phase===0||ST.phase===2)){
        const m = metrics();
        if(m.clean<0.5 && !ST.flags.dryInfo){ ST.flags.dryInfo = 1; info('IL PANNO ASCIUTTO NON TOGLIE LO SPORCO: PRIMA '+B('SGRASSANTE + PANNO')+', POI ASCIUGA.'); }
      }
      if(ST.tool==='spatula'){
        if(ST.batch<=0) info('<b class="kr">STUCCO FINITO</b>: SE LA ZONA NON È COPERTA PREPARANE UN ALTRO IMPASTO.');
      }
      renderProg();
    }

    /* ================== AZIONI DELLA PALETTE ================== */
    $('#pal').addEventListener('click', e=>{
      const b = e.target.closest('[data-a]'); if(!b) return; const a = b.dataset.a;
      if(ST.phase===11 && a!=='reset') return;
      if(a==='wet'||a==='dry'){ ST.tool = a; info(a==='wet'?'SGRASSANTE: STROFINA LA ZONA CON IL PANNO.':'PANNO ASCIUTTO: ASCIUGA LA ZONA BAGNATA.'); }
      else if(a.startsWith('grit:')){ ST.tool = 'sand'; ST.grit = parseInt(a.slice(5),10); info('CARTA '+B('P'+ST.grit)+' SELEZIONATA. TRASCINA SULLA PORTA.'); }
      else if(a.startsWith('sup:')){ ST.support = a.slice(4); refreshNeeded(); renderGuide(); info('SUPPORTO: '+B(ST.support==='blocco'?'BLOCCO LEVIGATORE':ST.support==='mano'?'MANO LIBERA':'LEVIGATRICE ORBITALE')+(ST.support==='levigatrice'?'. ATTENZIONE AL '+R('RUMORE')+': SERVONO GLI OTOPROTETTORI.':'.')); }
      else if(a.startsWith('sz:')){ ST.tool = 'spatula'; ST.size = a.slice(3); info('SPATOLA '+B(SIZE[ST.size].n)+' SELEZIONATA.'); }
      else if(a==='mix') openBench();
      else if(a==='spia') applySpia();
      else if(a.startsWith('cure:')) startCure(a.slice(5));
      else if(a==='test') cureTest();
      else if(a==='confirm') confirmPhase();
      else if(a==='ristucca') ristucca();
      else if(a==='reset') restartAll();
      renderPal(); dirty = true;
    });
    function openBench(){
      const P = ST.phase;
      if(P<3){ orderErr('mix',P); return; }
      if(P===3||P===4){ ST.ovlOpen = true; renderOverlay(); return; }
      info('LO STUCCO È GIÀ STATO PREPARATO. PER AGGIUNGERNE ALTRO USA '+B('RISTUCCA')+'.');
    }
    function startCure(m){
      const P = ST.phase;
      if(P!==6){ orderErr('dry',P); return; }
      if(ST.cure && !ST.cure.done) return;
      ST.cure = {m:m, t0:performance.now(), dur: m==='aria'?12000:6000, min: m==='aria'?20:10, p:0, done:false};
      info(m==='aria' ? 'ESSICCAZIONE ALL\'ARIA: CIRCA '+B('20 MIN A 20 °C')+' (TEMPO SIMULATO).' : 'LAMPADA INFRAROSSI: PIÙ VELOCE, MA RISPETTA SEMPRE I '+R('LIMITI DI TEMPERATURA')+' DEL PRODOTTO.');
    }
    function cureTest(){
      if(ST.phase<6){ info('NON C\'È ANCORA STUCCO DA TESTARE.'); return; }
      if(ST.phase===6){
        if(!ST.cure) info('LO STUCCO È '+R('TENERO')+': AVVIA L\'ESSICCAZIONE (ARIA O LAMPADA).');
        else info('PROVA CON L\'UNGHIA: LA SUPERFICIE È '+R('ANCORA TENERA')+' E SI SEGNA. ATTENDI.');
      } else info('LO STUCCO È '+G('DURO E OPACO')+': PRONTO PER LA CARTEGGIATURA.');
    }
    function applySpia(){
      const P = ST.phase;
      if(!dpiGate('spia')) return;
      if(P!==7){ orderErr('spia',P); return; }
      cells(DEF.cx,DEF.cy,260,(i,f)=>{ if(er((i%GW+.5)*CELL, (Math.floor(i/GW)+.5)*CELL)<1.6) SPIA[i] = 1; });
      for(let k=0;k<80;k++) parts.push({x:DEF.cx+(Math.random()-.5)*300,y:DEF.cy-60+Math.random()*30,vx:(Math.random()-.5)*2,vy:1+Math.random()*2,l:1,c:'#222'});
      fb('ok','<b class="kg">SPIA APPLICATA</b><br>ORA CARTEGGIA: LA SPIA SPARISCE DAI '+B('PUNTI ALTI')+' E RESTA NEI '+R('PUNTI BASSI')+'.');
      setPhase(8);
    }
    function ristucca(){
      const P = ST.phase; if(P<8||P>10) return;
      LAB.logError({station:SID, code:'RISTUCCO', title:'RISTUCCATURA NECESSARIA', msg:'LO STUCCO NON BASTAVA ('+R('PUNTI BASSI')+' O LAMIERA SCOPERTA): ERA MEGLIO STENDERNE ABBASTANZA E COPRIRE TUTTO IL DANNO.', penalty:PEN.RISTUCCO, key:'ristucco'});
      fb('info','<b class="kb">RISTUCCATURA</b>: SI RIPETE DOSAGGIO, MESCOLA E STESURA SOLO SULLE ZONE BASSE, POI SI RICARTEGGIA.');
      for(let k=0;k<N;k++) SPIA[k] = 0;
      ST.cure = null; ST.dosing.hard = 0; ST.mix = 0; ST.batch = 0; ST.pot = null; ST.ovlOpen = true; ST.lastGrit = null;
      setPhase(3);
    }

    /* ================== CONFERMA FASE ================== */
    function confirmPhase(){
      const P = ST.phase, m = metrics();
      if(P===0||P===2){
        if(m.clean<0.92||m.dry<0.92){ err('INCOMPLETO','PULIZIA INCOMPLETA','ZONA PULITA '+R(pct(m.clean))+' - ASCIUTTA '+R(pct(m.dry))+'. SGRASSA TUTTA L\'AREA E ASCIUGA CON IL PANNO PULITO.','conf'+P); return; }
        fb('ok','<b class="kg">SUPERFICIE PULITA E ASCIUTTA</b>'); setPhase(P+1);
      } else if(P===1){
        if(m.bare<0.92||m.key<0.85){ err('INCOMPLETO','CARTEGGIATURA INCOMPLETA','LAMIERA NUDA NEL DANNO '+R(pct(m.bare))+' (SERVE >92%) - CORONA OPACIZZATA '+R(pct(m.key))+' (SERVE >85%). CONTROLLA ANCHE LA '+R('RUGGINE')+': NON SI STUCCA SU RUGGINE.','conf1'); return; }
        fb('ok','<b class="kg">DANNO ALLA LAMIERA NUDA</b> CON CORONA OPACIZZATA: STUCCO AGGRAPPERÀ BENE. ADESSO SI PULISCE LA POLVERE.'); setPhase(2);
      } else if(P===5){
        if(m.fill<0.92){ err('INCOMPLETO','STESURA INCOMPLETA','DANNO RIEMPITO SOLO AL '+R(pct(m.fill))+'. CI SONO ZONE SCOPERTE O TROPPO BASSE: LO STUCCO DEVE ARRIVARE LEGGERMENTE SOPRA IL LIVELLO.','conf5'); return; }
        const worked = frac(defIdx,i=>WORK[i]>40);
        if(worked>0.35){ err('RITOCCHI','TROPPI RITOCCHI','HAI RIPASSATO TROPPE VOLTE LO STUCCO CHE STAVA GIÀ INDURENDO: RISCHIO '+R('STRAPPI E BOLLE')+'. UNA PASSATA DECISA È MEGLIO DI MOLTE.','ritocchi'); }
        const stuCells = zoneIdx.filter(i=>STU[i]>0.1).length;
        if(stuCells && zoneIdx.filter(i=>STU[i]>0.1&&PAINT[i]>0.85).length/stuCells>0.15){ err('ADESIONE','STUCCO SU VERNICE NON CARTEGGIATA','PARTE DELLO STUCCO È SU '+R('VERNICE NON OPACIZZATA')+': L\'ADESIONE È SCARSA E POTREBBE STACCARSI.','adesione'); }
        ST.pot = null; ST.batch = 0; fb('ok','<b class="kg">STESURA COMPLETATA</b><br>PULISCI LE SPATOLE E LASCIA INDURIRE LO STUCCO.'); setPhase(6);
      } else if(P===6){
        err('ESSICCAZIONE','STUCCO NON ANCORA INDURITO', ST.cure?'L\'ESSICCAZIONE È IN CORSO: ATTENDI IL COMPLETAMENTO.':'DEVI AVVIARE L\'ESSICCAZIONE (ARIA O LAMPADA) E ATTENDERE.','conf6');
      } else if(P===3||P===4){ ST.ovlOpen = true; renderOverlay(); info('USA IL '+B('BANCO STUCCO')+'.');
      } else if(P===7){ info('APPLICA LA '+B('SPIA')+' CON IL PULSANTE DEDICATO.');
      } else if(P===8){
        if(m.flushA<0.92){ err('INCOMPLETO','LIVELLAMENTO INCOMPLETO','LIVELLATO/SENZA SPIA '+R(pct(m.flushA))+' - PUNTI BASSI '+R(pct(m.low))+'. '+(m.low>0.06?'CI SONO '+R('PUNTI BASSI')+': USA RISTUCCA.':'CONTINUA A CARTEGGIARE I PUNTI ALTI CON IL BLOCCO.'),'conf8'); return; }
        fb('ok','<b class="kg">STUCCO A LIVELLO</b> E SPIA ELIMINATA. ORA SI AFFINA.'); setPhase(9);
      } else if(P===9){
        if(m.fine4<0.9){ err('INCOMPLETO','AFFINATURA INCOMPLETA','ZONA AFFINATA SOLO AL '+R(pct(m.fine4))+': PASSA CON P180-P240 ANCHE SULLA CORONA INTORNO ALLO STUCCO.','conf9'); return; }
        fb('ok','<b class="kg">SUPERFICIE AFFINATA</b>'); setPhase(10);
      } else if(P===10){
        if(m.fine6<0.9){ err('INCOMPLETO','FINITURA INCOMPLETA','FINITURA CON P320-P400 SOLO AL '+R(pct(m.fine6))+'. I SEGNI DELLE GRANE PIÙ GROSSE RESTEREBBERO SOTTO IL FONDO.','conf10'); return; }
        finish();
      }
      renderProg();
    }
    function finish(){
      for(let k=0;k<N;k++) SPIA[k] = 0;
      setPhase(11);
      const errs = LAB.runErrors(SID), v = LAB.state.mode==='verifica', sc = LAB.score(SID);
      const byTitle = {}; errs.forEach(e=>{ byTitle[e.title] = (byTitle[e.title]||0)+1; });
      const rows = Object.keys(byTitle).map(t=>'<li>'+t+' × '+byTitle[t]+'</li>').join('');
      let h;
      if(v){
        const grade = sc>=90?['OTTIMO','kg']:sc>=75?['BUONO','kb']:sc>=60?['SUFFICIENTE','kb']:['DA RIPETERE','kr'];
        h = '<h2>VERIFICA CONCLUSA</h2><div class="big '+grade[1]+'">'+sc+'/100</div><h2 class="'+grade[1]+'">'+grade[0]+'</h2>'+
          (errs.length?'<p>ERRORI REGISTRATI: '+errs.length+'</p><ul>'+rows+'</ul>':'<p class="kg">NESSUN ERRORE: LAVORAZIONE PERFETTA!</p>');
      } else {
        h = '<h2 class="kg">LAVORAZIONE COMPLETATA</h2><p>SUPERFICIE '+G('PRONTA PER IL FONDO')+'.</p>'+
          (errs.length?'<p>ERRORI FATTI DURANTE LA LEZIONE: '+errs.length+' (NESSUNA PENALITÀ).</p><ul>'+rows+'</ul>':'<p class="kg">NESSUN ERRORE!</p>');
      }
      LAB.recordResult({station:SID, kind:'esercitazione', score:v?sc:'', errors:errs.length});
      h += LAB.coins.exercise(errs.length, SID);
      LAB.path.completeExercise(SID, h);
    }
    function restartAll(){ LAB.emit('restart'); }

    /* ================== AVVIO ================== */
    const onDpi = ()=>{ renderGuide(); };
    LAB.on('dpi', onDpi);
    fb('info','BENVENUTO ALLA POSTAZIONE '+B('CARTEGGIATURA E STUCCATURA')+'. INDOSSA I '+B('DPI')+' E INIZIA DALLO '+G('SGRASSAGGIO')+'.');
    refreshNeeded(); renderAll();
    raf = requestAnimationFrame(loop);


    // smontaggio: chiamato da LAB.openStationView
    def.unmount = function(){
      ST.alive = false; cancelAnimationFrame(raf); v3.unmount(); LAB.off('dpi', onDpi); LAB.setNeeded([]);
    };
  }

  const def = {
    id:SID, num:4, name:'CARTEGGIATURA E STUCCATURA', short:'CARTEGGIATURA E STUCCATURA', icon:'carteggiatura', color:'#c62828', ready:true,
    scheda:{
      obiettivi:[
        'PREPARARE LA PORTA: <span class="kb">SGRASSARE</span>, CARTEGGIARE IL DANNO FINO ALLA LAMIERA NUDA E LASCIARE UNA CORONA OPACIZZATA',
        'SCEGLIERE LA <span class="kb">GRANA GIUSTA</span> PER OGNI FASE E NON SALTARE PIÙ DI 2 GRANE',
        'MISCELARE LO STUCCO BICOMPONENTE CON IL RAPPORTO CORRETTO E STENDERLO <span class="kg">ENTRO IL TEMPO DI LAVORABILITÀ</span>',
        'LIVELLARE CON BLOCCO E <span class="kb">SPIA DI CARTEGGIATURA</span>, POI AFFINARE FINO A P320-P400',
        'CONSEGNARE LA SUPERFICIE PRONTA PER IL FONDO'
      ],
      sequenza:[
        'SGRASSARE (SGRASSANTE + PANNO, POI PANNO ASCIUTTO)',
        'CARTEGGIARE IL DANNO CON <span class="kg">P80-P120</span> FINO ALLA LAMIERA NUDA, ALLARGANDO DI QUALCHE CM',
        'RIPULIRE LA POLVERE E SGRASSARE DI NUOVO',
        'DOSARE L\'INDURENTE (<span class="kg">CIRCA 2-2,5 %</span>) E MESCOLARE SU TAVOLETTA PULITA FINO A COLORE UNIFORME',
        'STENDERE CON SPATOLA ADATTA, STRATO UNICO, <span class="kr">MAX 3 MM</span>, SENZA RITOCCARE',
        'ATTENDERE L\'INDURIMENTO (CIRCA 20 MIN A 20 °C) E CONTROLLARE CON L\'UNGHIA',
        'APPLICARE LA SPIA E LIVELLARE CON <span class="kg">P80-P150</span> E BLOCCO',
        'AFFINARE CON <span class="kg">P180-P240</span>, POI FINITURA CON <span class="kg">P320-P400</span>'
      ],
      dpi:['guanti','occhiali','ffp','carboni','otoprotettori','scarpe','tuta'],
      dpiNote:'<span class="kb">FFP2/FFP3</span> PER LA POLVERE (CARTEGGIATURA, SPIA). <span class="kb">CARBONI ATTIVI</span> PER I VAPORI (SGRASSANTE, STUCCO). <span class="kb">OTOPROTETTORI</span> CON LA LEVIGATRICE.',
      attrezzi:['SGRASSANTE E PANNI TNT','CARTE ABRASIVE P40-P600 E BLOCCO LEVIGATORE','LEVIGATRICE ORBITALE / ROTORBITALE','STUCCO POLIESTERE 2K, INDURENTE E BILANCIA','SPATOLE (PICCOLA RIGIDA, MEDIA E GRANDE FLESSIBILI)','TAVOLETTA PULITA (NON CARTONE)','SPIA DI CARTEGGIATURA','LAMPADA INFRAROSSI'],
      errori:[
        'NON SGRASSARE: <span class="kr">IMPASTA LA CARTA</span>',
        'GRANA TROPPO GROSSA O TROPPO FINE PER LA FASE',
        'SALTARE PIÙ DI 2 GRANE: RESTANO I GRAFFI PROFONDI',
        'DOSARE MALE L\'INDURENTE O MISCELARE LENTAMENTE',
        'RITOCCARE LO STUCCO CHE STA GIÀ INDURENDO',
        'CARTEGGIARE STUCCO <span class="kr">NON ANCORA INDURITO</span>',
        'CARTEGGIARE FINO ALLA LAMIERA O A MANO LIBERA (ONDE)',
        'LAVORARE SENZA DPI O CON LA MASCHERA SBAGLIATA'
      ],
      dati:[
        'GRANE: GROSSA 80-180, MEDIA 220-320, FINE 400 E OLTRE (KMK)',
        'PER LO STUCCO: P150 → P180 → P320 (CROP) / P180-P320 (STARDUST)',
        'INDURENTE: CIRCA 2-2,5 % (THE CARE) / CIRCA 2 % (STARDUST)',
        'TEMPERATURA DI LAVORO: 18-25 °C',
        'SPESSORE MASSIMO DELLO STUCCO: 3 MM',
        'ESSICCAZIONE: CIRCA 20 MIN A 20 °C (CONTROLLA SEMPRE LA SCHEDA DEL PRODOTTO)',
        'OLTRE I 3 MM DI PROFONDITÀ: PRIMA LA LATTONERIA'
      ],
      fonti:'<a href="https://www.kmk-refinish.it/it-it/blog/guida-completa-alla-carteggiatura-auto" target="_blank" rel="noopener">KMK REFINISH - GUIDA COMPLETA ALLA CARTEGGIATURA</a> · '+
        '<a href="https://the-care.it/it/blog/come-stuccare-lauto-guida-passo-dopo-passo-n64" target="_blank" rel="noopener">THE CARE - COME STUCCARE L\'AUTO</a> · '+
        '<a href="https://www.stardustcolors.it/content/276-riempire" target="_blank" rel="noopener">STARDUST COLORS - COME USARE LO STUCCO</a> · '+
        '<a href="https://www.nonpaints.com/it/blog/post/stucco-da-carrozzeria-quale-stucco-mi-serve-e-come-si-fa" target="_blank" rel="noopener">CROP / NONPAINTS - STUCCO DA CARROZZERIA</a> · '+
        '<a href="https://www.3mitalia.it/3M/it_IT/collision-repair-it/processi-di-riparazione-e-finitura-dei-veicoli/carteggiatura-auto/" target="_blank" rel="noopener">3M ITALIA - CARTEGGIATURA AUTO (+ DOCUMENTAZIONE TECNICA 3M E NORTON)</a> · VEICOLO 3D: TOYOTA INNOVA ZENIX 2023 DI 3DSHOWROOM, CC BY 4.0 (ALLEGGGERITO)'
    },
    mount: mount
  };
  LAB.defineStation(def);
})();
