/* ===== PISTOLA A SPRUZZO: la mano si dà col gesto sul pannello =====
   La velocità (larghezze di pannello al secondo) decide quanto prodotto si deposita.
   Parte pura (speedBand, dose, grid, stamp, evaluate) provata da tests/check-novita.js; mount() è l'interfaccia. */
(function(){
  const LAB = window.LAB;
  const W = 640, H = 360, CELL = 20, GW = W/CELL, GH = H/CELL, R = 48;
  const PANEL = {x:40, y:40, w:560, h:280};
  const SLOW = 0.35, FAST = 1.1;                    // fascia corretta
  const COVERED = 0.6, DRIP = 2.4;                  // quantità di prodotto per cella
  const NEED_COVER = 0.9, MAX_DRIP = 0.05;

  const speedBand = v => v<SLOW ? 'lento' : v>FAST ? 'veloce' : 'ok';
  /* prodotto lasciato da una passata */
  const dose = v => v>FAST ? 0.45*FAST/v : v<SLOW ? Math.min(4, 1.8*SLOW/Math.max(v,0.01)) : 1;

  const inPanel = i => { const x = (i%GW+.5)*CELL, y = (Math.floor(i/GW)+.5)*CELL; return x>PANEL.x && x<PANEL.x+PANEL.w && y>PANEL.y && y<PANEL.y+PANEL.h; };
  const grid = () => new Float32Array(GW*GH);
  function disc(g, x, y, amount){
    for(let i=0;i<g.length;i++) if(Math.hypot((i%GW+.5)*CELL-x, (Math.floor(i/GW)+.5)*CELL-y)<R) g[i] += amount;
  }
  /* un tratto da a a b percorso in dt secondi; fermi col grilletto premuto = il prodotto si accumula. Ritorna la velocità. */
  function stamp(g, a, b, dt){
    const len = Math.hypot(b.x-a.x, b.y-a.y), v = dt>0 ? len/W/dt : 0;
    if(len<2){ disc(g, b.x, b.y, 3*dt); return v; }
    const n = Math.ceil(len/(R/4)), step = len/n;
    for(let k=1;k<=n;k++) disc(g, a.x+(b.x-a.x)*(k-.5)/n, a.y+(b.y-a.y)*(k-.5)/n, dose(v)*step/(2*R));
    return v;
  }
  /* inBand = quota del tempo di spruzzo passata alla velocità giusta (0..1) */
  function evaluate(g, inBand){
    let n = 0, c = 0, d = 0;
    for(let i=0;i<g.length;i++) if(inPanel(i)){ n++; if(g[i]>=COVERED) c++; if(g[i]>DRIP) d++; }
    const cover = c/n, drip = d/n, pct = v => Math.round(v*100)+'%';
    const score = Math.max(0, Math.min(100, Math.round(cover*100 - drip*200 - (1-inBand)*20)));
    const r = {cover, drip, score, ok:false};
    if(drip>MAX_DRIP) return Object.assign(r, {code:'COLATURA', title:'COLATURE', text:'TROPPO PRODOTTO SUL '+pct(drip)+' DEL PANNELLO: PASSATE TROPPO LENTE O PISTOLA FERMA. PREMI RIPROVA.'});
    if(cover<NEED_COVER) return Object.assign(r, {code:'COPERTURA', title:'COPERTURA SCARSA', text:'COPERTO SOLO IL '+pct(cover)+' (SERVE '+pct(NEED_COVER)+'): MANO VELATA. CONTINUA ALLA VELOCITÀ GIUSTA.'});
    return Object.assign(r, {ok:true, text:'MANO UNIFORME: COPERTURA '+pct(cover)+', ESITO '+score+'/100.'});
  }

  const COATS = {fondo:{n:'FONDO', color:'#8d9299'}, base:{n:'BASE', color:'#6b7280'}, clear:{n:'TRASPARENTE', color:'#ffffff'}};
  const WORD = {lento:'TROPPO LENTO: COLA', ok:'VELOCITÀ GIUSTA', veloce:'TROPPO VELOCE: VELATA'};

  /* opts: {coat, color, canStart()->bool, onResult(esito)} */
  function mount(host, opts){
    const coat = COATS[opts.coat], color = opts.coat==='base' && /^#[0-9a-f]{6}$/i.test(opts.color||'') ? opts.color : coat.color;
    const box = LAB.el('div','spraybox card',
      '<h3>SPRUZZA: '+coat.n+'</h3><p>TRASCINA SUL PANNELLO CON PASSATE REGOLARI E SOVRAPPOSTE, POI CONTROLLA.</p>'+
      '<canvas width="'+W+'" height="'+H+'" role="img" aria-label="Pannello da verniciare: trascina con mouse o dito per spruzzare"></canvas>'+
      '<div class="speed" aria-hidden="true"><span></span><span></span><span></span><i></i></div>'+
      '<output><span class="sp">VELOCITÀ: FERMO</span><span class="cv">COPERTURA: 0%</span></output>'+
      '<div class="row"><button type="button" class="btn green sp-check">CONTROLLA</button><button type="button" class="btn sp-reset">RIPROVA</button></div>');
    host.appendChild(box);
    const $ = s => box.querySelector(s), cv = $('canvas'), ctx = cv.getContext('2d');
    let g, streaks, okT, allT, ptr = null, last = null, t0 = 0, raf = 0, speed = 0;

    function reset(){
      g = grid(); streaks = new Uint8Array(g.length); okT = 0; allT = 0; speed = 0;
      if(ctx){
        ctx.clearRect(0,0,W,H);
        ctx.fillStyle = opts.coat==='clear' ? '#5b6470' : '#b9bec6'; ctx.fillRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h);
        ctx.strokeStyle = '#2b3445'; ctx.lineWidth = 4; ctx.strokeRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h);
        ctx.fillStyle = '#2b3445'; ctx.fillRect(PANEL.x+PANEL.w-110, PANEL.y+40, 70, 18);   // maniglia
      }
      meter(0);
    }
    function meter(v){
      $('.speed i').style.left = Math.min(100, v/2*100)+'%';   // la barra va da 0 a 2 pannelli al secondo
      $('.sp').textContent = 'VELOCITÀ: '+(ptr ? WORD[speedBand(v)] : 'FERMO');
      $('.cv').textContent = 'COPERTURA: '+Math.round(evaluate(g, 1).cover*100)+'%';
    }
    function paint(a, b){
      if(!ctx) return;
      ctx.save(); ctx.beginPath(); ctx.rect(PANEL.x, PANEL.y, PANEL.w, PANEL.h); ctx.clip();
      ctx.strokeStyle = color; ctx.lineCap = 'round';
      ctx.globalAlpha = Math.min(.5, .14*dose(speed))*(opts.coat==='clear'?.5:1);
      [2*R, 1.5*R, R].forEach(w=>{ ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x+.1,b.y); ctx.stroke(); });
      ctx.globalAlpha = .9; ctx.lineWidth = 5;
      for(let i=0;i<g.length;i++) if(g[i]>DRIP && !streaks[i] && inPanel(i)){
        streaks[i] = 1; if(i%3) continue;
        const x = (i%GW+.5)*CELL, y = (Math.floor(i/GW)+.5)*CELL;
        ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x, y+34+(i%5)*9); ctx.stroke();
      }
      ctx.restore();
    }
    const pos = e => { const r = cv.getBoundingClientRect(); return {x:(e.clientX-r.left)*W/(r.width||W), y:(e.clientY-r.top)*H/(r.height||H)}; };
    function tick(now){
      if(!ptr) return;
      const dt = Math.min(0.1, (now-t0)/1000);
      // fotogrammi senza nuovi eventi (schermi a 120 Hz): si aspetta, fino a 50 ms, prima di dire "fermo"
      if(dt>0 && (dt>0.05 || Math.hypot(ptr.x-last.x, ptr.y-last.y)>=2)){
        t0 = now;
        const a = last, b = ptr, v = stamp(g, a, b, dt);
        speed = speed*0.6 + v*0.4;                          // lettura stabile per l'indicatore
        if(v>0.03){ allT += dt; if(speedBand(v)==='ok') okT += dt; }
        last = b; paint(a, b); meter(speed);
      }
      raf = requestAnimationFrame(tick);
    }
    function stop(){ if(!ptr) return; ptr = null; cancelAnimationFrame(raf); speed = 0; meter(0); }

    cv.addEventListener('contextmenu', e=>e.preventDefault());
    cv.addEventListener('pointerdown', e=>{
      if(e.isPrimary===false || (e.pointerType==='mouse' && e.button!==0)) return;
      e.preventDefault();
      if(opts.canStart && !opts.canStart()) return;
      if(cv.setPointerCapture) cv.setPointerCapture(e.pointerId);
      ptr = last = pos(e); t0 = performance.now(); speed = (SLOW+FAST)/2; raf = requestAnimationFrame(tick);
    });
    cv.addEventListener('pointermove', e=>{ if(ptr && e.isPrimary!==false) ptr = pos(e); });
    cv.addEventListener('pointerup', stop); cv.addEventListener('pointercancel', stop);
    $('.sp-reset').onclick = reset;
    $('.sp-check').onclick = ()=>opts.onResult(evaluate(g, allT ? okT/allT : 0));
    reset();
    return { unmount(){ stop(); box.remove(); } };
  }

  LAB.spray = {mount, speedBand, dose, grid, stamp, evaluate, W, H, PANEL, SLOW, FAST};
})();
