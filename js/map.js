/* ===== PERCORSO E MAPPA DEL LABORATORIO =====
   Vista dall'alto con 6 aree cliccabili. L'operatore (avatar) cammina fino all'area scelta.
   Scorciatoie da tastiera: tasti 1-6. */
(function(){
  const LAB = window.LAB;
  const NS = 'http://www.w3.org/2000/svg';
  // posizione (x,y,w,h) di ogni area nel disegno 1200x600 e punto d'ingresso dell'avatar
  const LAYOUT = {
    smontaggio:   {x:40,  y:70,  w:340, h:200},
    lattoneria:   {x:430, y:70,  w:340, h:200},
    levabolli:    {x:820, y:70,  w:340, h:200},
    carteggiatura:{x:40,  y:350, w:340, h:200},
    incartamento: {x:430, y:350, w:340, h:200},
    verniciatura: {x:820, y:350, w:340, h:200}
  };
  let avatarPos = {x:600, y:310};
  function svg(tag, attrs, parent, txt){
    const e = document.createElementNS(NS, tag);
    for(const k in attrs) e.setAttribute(k, attrs[k]);
    if(txt!=null) e.textContent = txt;
    if(parent) parent.appendChild(e); return e;
  }

  /* parti del veicolo su cui lavora ogni postazione (id di LAB.viewer3d) */
  const PARTS = {
    door:['smontaggio','lattoneria','levabolli','carteggiatura','incartamento','verniciatura'],
    handle:['smontaggio','incartamento'], mirror:['smontaggio','incartamento'], trim:['smontaggio','incartamento'],
    glass:['incartamento'], fender:['smontaggio','incartamento'], rear:['incartamento'],
    wheel:['incartamento'], rwheel:['incartamento'], bumperF:['smontaggio'], bumperR:['smontaggio'],
    headlight:['smontaggio'], taillight:['smontaggio'], hood:['lattoneria','levabolli','verniciatura'], roof:['levabolli']
  };

  function sectionHead(title, note){
    const h = LAB.el('div','maphead');
    h.innerHTML = '<h2>'+title+'</h2><p>'+note+'</p>';
    return h;
  }

  LAB.renderMap = function(view){
    view.innerHTML = '';
    const wrap = LAB.el('div','mapwrap');
    const path = LAB.el('section'); path.id = 'pathbox'; wrap.appendChild(path); LAB.path.render(path);
    if(LAB.assignment()){ view.appendChild(wrap); return; }   // lavoro assegnato: solo il percorso scelto dal professore
    LAB.tools.render(wrap);
    const plan = LAB.el('details','plan'); plan.innerHTML = '<summary>Pianta del laboratorio</summary>';
    const s = svg('svg',{id:'labsvg', viewBox:'0 0 1200 600', preserveAspectRatio:'xMidYMid meet', role:'group', 'aria-label':'Pianta del laboratorio'});
    svg('rect',{x:0,y:0,width:1200,height:600,class:'m-floor'},s);
    for(let x=40;x<1200;x+=40) svg('line',{x1:x,y1:0,x2:x,y2:600,class:'m-grid'},s);
    for(let y=40;y<600;y+=40) svg('line',{x1:0,y1:y,x2:1200,y2:y,class:'m-grid'},s);
    svg('rect',{x:20,y:286,width:1160,height:48,class:'m-lane'},s);
    svg('line',{x1:30,y1:310,x2:1170,y2:310,class:'m-lane-mid'},s);
    svg('text',{x:600,y:583,'text-anchor':'middle',class:'m-note'},s,'CORRIDOIO DI LAVORAZIONE · 1 → 6');

    LAB.order.forEach(id=>{
      const d = LAB.stations[id], L = LAYOUT[id]; if(!L) return;
      const g = svg('g',{class:'zone', tabindex:0, role:'button', 'aria-label':d.num+'. '+d.name},s);
      svg('rect',{x:L.x,y:L.y,width:L.w,height:L.h,rx:10,class:'m-card'},g);
      svg('rect',{x:L.x,y:L.y,width:8,height:L.h,class:'m-accent'},g);
      svg('text',{x:L.x+30,y:L.y+66,class:'m-num'},g,'0'+d.num);
      const words = d.short.split(' E ');
      words.forEach((w,i)=>svg('text',{x:L.x+30,y:L.y+118+i*32,class:'m-name'},g,i? 'E '+w : w));
      svg('path',{d:LAB.iconPath(id), transform:'translate('+(L.x+L.w-112)+' '+(L.y+24)+') scale(3.6)', class:'m-icon'},g);
      svg('text',{x:L.x+30,y:L.y+L.h-22,class:'m-note'},g,'SCHEDA · ESERCITAZIONE · QUIZ');
      g.addEventListener('click',()=>walkTo(id));
      g.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); walkTo(id); } });
    });

    // operatore
    const av = svg('g',{id:'avatar','aria-hidden':'true'},s);
    svg('circle',{cx:0,cy:0,r:19,class:'m-me'},av);
    svg('text',{x:0,y:5,'text-anchor':'middle',class:'m-me-t'},av,'TU');
    setAvatar(av, avatarPos.x, avatarPos.y);
    plan.appendChild(s); wrap.appendChild(plan);

    const vs = LAB.el('section','vehicle'); wrap.appendChild(vs);
    vs.appendChild(sectionHead('Veicolo di riferimento', 'Ruota il modello e scegli una parte per vedere in quali postazioni si lavora.'));
    const car =LAB.el('div','explorer');
    const stage = LAB.el('div','explorer-stage');
    const info = LAB.el('aside','explorer-info');
    info.setAttribute('aria-live','polite');
    info.innerHTML = '<h3>NESSUNA PARTE SELEZIONATA</h3><p>TOCCA IL MODELLO OPPURE UN NOME DELL\'ELENCO.</p>';
    car.appendChild(stage); car.appendChild(info); vs.appendChild(car);
    view.appendChild(wrap);

    function show(part){
      const base = part.replace(/_l$/,''), ids = PARTS[base]||[];
      info.innerHTML = '<h3>'+LAB.viewer3d.nameOf(part)+'</h3><p>'+(ids.length?'SI LAVORA NELLE POSTAZIONI:':'PARTE DI RIFERIMENTO: NESSUNA PROVA DEDICATA.')+'</p>';
      ids.forEach(id=>{ const d = LAB.stations[id], b = LAB.el('button','btn', LAB.icon(id)+d.num+'. '+d.short); b.dataset.st = id; b.onclick = ()=>LAB.openStationView(id); info.appendChild(b); });
    }
    // il modello (8 MB) si carica solo quando la sezione sta per comparire
    const start = ()=>LAB.viewer3d.mount(stage, {view:'auto', list:['door','fender','hood','bumperF','roof','mirror','handle','glass','wheel','rear','bumperR','headlight'], onPick:show,
      onFail:()=>{ stage.innerHTML = '<p class="notice">Vista 3D non disponibile. Le postazioni si aprono dall\'elenco «Il tuo percorso».</p>'; info.hidden = true; }});
    if(window.IntersectionObserver){
      const io = new IntersectionObserver(es=>{ if(es.some(e=>e.isIntersecting)){ io.disconnect(); if(stage.isConnected) start(); } }, {rootMargin:'300px'});
      io.observe(stage);
    } else start();
    LAB._mapSvg = s;
  };

  function setAvatar(av,x,y){ av.setAttribute('transform','translate('+x+','+y+')'); }

  function entryPoint(id){
    const L = LAYOUT[id];
    return {x:L.x+L.w/2, y:310};   // si cammina lungo il corridoio e si entra dal centro
  }

  let walking = false;
  function walkTo(id){
    if(walking) return; walking = true;
    const av = document.getElementById('avatar'); if(!av){ walking=false; return; }
    const L = LAYOUT[id], target = {x:L.x+L.w/2, y: L.y<300 ? L.y+L.h-10 : L.y+10};
    const path = [ {x:avatarPos.x,y:310}, {x:entryPoint(id).x,y:310}, target ];
    let seg = 0, t = 0, last = performance.now();
    const speed = 900; // px/s
    // primo tratto: dalla posizione attuale al corridoio
    path.unshift({x:avatarPos.x, y:avatarPos.y});
    function step(now){
      const dt = (now-last)/1000; last = now;
      const a = path[seg], b = path[seg+1];
      const len = Math.hypot(b.x-a.x, b.y-a.y) || 1;
      t += speed*dt/len;
      if(t>=1){ seg++; t=0; if(seg>=path.length-1){ avatarPos = {x:target.x,y:target.y}; setAvatar(av,target.x,target.y); walking=false; LAB.openStationView(id); return; } }
      const A = path[seg], Bp = path[seg+1];
      avatarPos = {x:A.x+(Bp.x-A.x)*t, y:A.y+(Bp.y-A.y)*t}; setAvatar(av,avatarPos.x,avatarPos.y);
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  LAB.walkTo = walkTo;
  document.addEventListener('keydown', e=>{
    if(LAB.state.view!=='map' || !document.getElementById('pathbox')) return;   // niente scorciatoie davanti alla porta
    const n = parseInt(e.key,10);
    if(n>=1 && n<=6 && LAB.order[n-1] && LAB.active().includes(LAB.order[n-1]) && !document.querySelector('.modalbg')){
      const p = document.querySelector('.plan'); (p && p.open ? walkTo : LAB.openStationView)(LAB.order[n-1]);
    }
  });

})();
