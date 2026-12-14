/* ===== VEICOLO 3D =====
   Three.js e modelli incorporati in js/vendor: Toyota Innova (innova-model-1..4.js) in home, Car Concept (car-model.js) nelle postazioni. Funziona anche col doppio clic su index.html.
   Si carica solo quando serve. Se WebGL o il modello mancano chi ha montato decide cosa mostrare (opts.onFail).
   LAB.viewer3d.mount(host, opts) → { dent(v), stucco(a), coat(k), cover(zona, attrezzo), clearCovers(), flash(zona), unmount() }
   opts: { zones:[id] (assente = tutte), list:[id], onPick(id), onHover(nome), dent:bool, view:'porta'|'lato'|'auto', label, pins:[{el, at:[x,y,z], n:[x,y,z]}], onFail }
   Con "pins" è la vetrina della home: rotazione completa orizzontale e verticale, zoom a pizzico/rotella, niente selezione parti, pulsanti HTML ancorati all'auto
   (at = frazioni -1..1 dell'ingombro, n = verso in cui guarda la superficie). */
(function(){
  const LAB = window.LAB;

  /* nomi delle parti: gli id senza suffisso sono il lato destro (quello su cui si lavora), "_l" il sinistro */
  const NAMES = {
    door:'PORTIERA', handle:'MANIGLIA', mirror:'SPECCHIETTO', trim:'MODANATURA / GUARNIZIONE', glass:'VETRO PORTIERA',
    fender:'PARAFANGO ANTERIORE', rear:'FIANCATA POSTERIORE', wheel:'RUOTA ANTERIORE', rwheel:'RUOTA POSTERIORE',
    gapF:'FESSURA ANTERIORE (PORTA / PARAFANGO)', gapR:'FESSURA POSTERIORE (PORTA / FIANCATA)',
    dentArea:'ZONA DELL\'AMMACCATURA (AREA DI LAVORO)', dentLow:'PUNTO PIÙ PROFONDO DELL\'AMMACCATURA',
    hood:'COFANO', roof:'TETTO', windshield:'PARABREZZA', rearwindow:'LUNOTTO', quarterglass:'VETRO LATERALE POSTERIORE',
    bumperF:'PARAURTI ANTERIORE', bumperR:'PARAURTI POSTERIORE', sill:'SOTTOPORTA', pillar:'MONTANTE',
    headlight:'FARI', taillight:'FANALI POSTERIORI'
  };
  const nameOf = id => id.endsWith('_l') ? NAMES[id.slice(0,-2)]+' (SINISTRA)' : NAMES[id];

  /* mesh del modello + punto colpito (coordinate mondo: +Z muso, +Y alto, -X lato destro) → id parte */
  function classify(mesh, p){
    let chain = ''; for(let o=mesh; o; o=o.parent) chain += o.name+' ';
    const side = p.x>0 ? '_l' : '', ax = Math.abs(p.x);
    let m;
    if((m = chain.match(/Wheel(Front|Rear)([LR])/))) return (m[1]==='Front'?'wheel':'rwheel')+(m[2]==='L'?'_l':'');
    if((m = chain.match(/(?:BodyDoor|InteriorDoor)([LR])/))){
      const s = m[1]==='L'?'_l':'', n = mesh.name+' '+(mesh.parent?mesh.parent.name:'');
      if(/Handle/.test(n)) return 'handle'+s;
      if(/Mirror/.test(n)) return 'mirror'+s;
      if(/WindowGasket/.test(n)) return 'trim'+s;
      if(/Window/.test(n)) return 'glass'+s;
      return 'door'+s;
    }
    if(/BodyWindshield/.test(chain)) return 'windshield';
    if(/BodyRearwindow/.test(chain)) return 'rearwindow';
    if(/BodyWindowsRearSides/.test(chain)) return 'quarterglass'+side;
    if(/Taillight|Turnsignals/.test(chain)) return 'taillight';
    if(/Headlights/.test(chain)) return 'headlight';
    if(/BodyRoofPanel/.test(chain)) return 'roof';
    if(/BodyPillars/.test(chain)) return p.y<0.35 ? 'sill'+side : 'pillar'+side;
    if(/BodyHood/.test(chain)) return p.z>2.2 ? 'bumperF' : ax>0.72 ? 'fender'+side : 'hood';
    if(/BodyPanelsColor2/.test(chain)) return p.z>1.9 ? 'bumperF' : p.z<-1.55 ? 'bumperR' : 'sill'+side;
    if(/BodyRearPanelsColor1/.test(chain)) return p.z<-1.75 ? 'bumperR' : ax>0.7 ? 'rear'+side : 'roof';
    return null;
  }

  const DENT = {z:0.13, y:0.5, rz:0.27, ry:0.17, depth:0.08};
  const dentR = p => Math.hypot((p.z-DENT.z)/DENT.rz, (p.y-DENT.y)/DENT.ry);
  const COVER = {nastro:['#e4cc8c',.96,.85], cordolo:['#f2c230',1,.9], film:['#c9b8ee',.62,.12], carta:['#b79566',1,.95], sfuma:['#7fd1bd',.96,.8]};

  /* allontana i punti troppo vicini (così ogni pulsante resta toccabile) e li tiene dentro il riquadro */
  function spread(pts, min, w, h){
    const keep = p => { p.x = Math.max(26, Math.min(w-26, p.x)); p.y = Math.max(26, Math.min(h-26, p.y)); };
    pts.forEach(keep);
    for(let k=0;k<60;k++) for(let i=0;i<pts.length;i++) for(let j=i+1;j<pts.length;j++){
      const a = pts[i], b = pts[j], dx = b.x-a.x, dy = b.y-a.y, d = Math.hypot(dx,dy);
      if(d>=min) continue;
      const ux = d ? dx/d : Math.cos(j), uy = d ? dy/d : Math.sin(j), m = (min-d)/2;
      a.x -= ux*m; a.y -= uy*m; b.x += ux*m; b.y += uy*m; keep(a); keep(b);
    }
    return pts;
  }

  const live = new Set();
  let libs;
  const ASSET_V = '?v=20261214.5';
  const loadScript = src => new Promise((ok, ko)=>{ const s = document.createElement('script'); s.src = src+ASSET_V; s.onload = ok; s.onerror = ()=>{ s.remove(); ko(new Error('manca '+src)); }; document.head.appendChild(s); });
  const MODELS = {home:[['js/vendor/innova-model-1.js','js/vendor/innova-model-2.js','js/vendor/innova-model-3.js','js/vendor/innova-model-4.js'],'LAB_HOME_GLB'], lab:[['js/vendor/car-model.js'],'LAB_CAR_GLB']}, models = {};
  function loadAll(key){
    if(!libs) libs = loadScript('js/vendor/three.bundle.js');
    const [srcs, name] = MODELS[key];
    if(!models[key]) models[key] = libs.then(()=>srcs.reduce((p,src)=>p.then(()=>loadScript(src)), Promise.resolve())).then(()=>{
      const s = atob(window[name]), bin = new Uint8Array(s.length);
      for(let i=0;i<s.length;i++) bin[i] = s.charCodeAt(i);
      delete window[name];
      return new window.T.GLTFLoader().parseAsync(bin.buffer, '');
    });
    return models[key];
  }
  const hasWebGL = () => { try{ return !!document.createElement('canvas').getContext('webgl2'); }catch(e){ return false; } };

  function mount(host, opts){
    opts = opts||{};
    const zones = opts.zones||null;
    const box = document.createElement('div'); box.className = 'v3d';
    box.innerHTML = '<div class="v3d-load" role="status">CARICAMENTO MODELLO 3D…</div>';
    host.appendChild(box);
    const state = {dent: opts.dent ? 1 : 0, stucco:0, coat:null, covers:{}, show:null, paint: opts.paint||{color:'#6b7280', finish:'metallizzato'}};
    let api = null, dead = false;
    const h = {
      dent(v){ state.dent = v; if(api) api.dent(); },
      stucco(a){ state.stucco = a; if(api) api.stucco(); },
      coat(k){ state.coat = k; if(api) api.coat(); },
      cover(z, tool){ state.covers[z] = tool; if(api) api.cover(z); },
      clearCovers(){ state.covers = {}; if(api) api.clearCovers(); },
      flash(z){ if(api) api.flash(z); },
      show(v){ state.show = v; if(api) api.show(); },
      home(){ if(api) api.home(); },
      paint(v){ state.paint = v; if(api) api.paint(); },
      unmount(){ if(dead) return; dead = true; live.delete(h); if(api) api.dispose(); box.remove(); host.classList.remove('has3d'); }
    };
    live.add(h);
    const fail = e => { console.warn('Veicolo 3D non disponibile:', e.message||e); if(dead) return; box.classList.add('failed'); box.innerHTML = ''; host.classList.remove('has3d'); if(opts.onFail) opts.onFail(); };
    if(!hasWebGL()) Promise.resolve().then(()=>fail(new Error('WebGL assente')));
    else loadAll(opts.pins ? 'home' : 'lab').then(model=>{ if(!dead) api = build(box, host, opts, zones, state, model); }).catch(fail);
    return h;
  }

  function build(box, host, opts, zones, state, model){
    const {THREE, OrbitControls, RoomEnvironment, TessellateModifier} = window.T;
    const V = (x,y,z)=>new THREE.Vector3(x,y,z);
    const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, opts.pins ? 1.5 : 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = opts.pins ? 0.92 : 1.05;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene(); if(opts.pins) scene.background = new THREE.Color(0xffffff);   // home: sfondo totalmente bianco, neutro
    const pm = new THREE.PMREMGenerator(renderer);
    const env = pm.fromScene(new RoomEnvironment(), 0.03); scene.environment = env.texture; if('environmentIntensity' in scene) scene.environmentIntensity = opts.pins ? 0.62 : 1; pm.dispose();
    const hero = !!opts.pins;
    const car = model.scene.clone(true); scene.add(car); car.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(car, true);   // preciso: le ruote sono sterzate
    const meshes = []; const owned = []; const own = x => (owned.push(x), x);
    car.traverse(o=>{ if(o.isMesh){ o.castShadow = true; meshes.push(o);
      if(hero){ o.material = own(o.material.clone()); const m = o.material;
        m.envMapIntensity = 1.1;
        if(m.name==='Paint'){ m.map = null; m.color.set(0x6b7280); m.metalness = .85; m.clearcoat = .6; m.clearcoatRoughness = .12; m.roughness = .32; m.envMapIntensity = 1.1; if('specularIntensity' in m) m.specularIntensity = .5; if(m.specularColor) m.specularColor.set(0x888888); if('iridescence' in m) m.iridescence = 0; m.needsUpdate = true; }
        else if(m.name==='Glass'){                 // vetro trasparente semplice: la trasmissione vera raddoppia il lavoro del telefono
          m.transmission = 0; m.transparent = true; m.opacity = .3; m.depthWrite = false; m.color.set(0x0c1418); m.roughness = .03; m.envMapIntensity = 1.65; o.castShadow = false; }
        else if(m.roughness < .1){ m.envMapIntensity = 1.45; }   // cromature
      }
    } });

    const paintMats = meshes.filter(o=>hero && o.material && o.material.name==='Paint').map(o=>o.material);
    const FINISH = {
      lucido:{metalness:.05, roughness:.18, clearcoat:.9, clearcoatRoughness:.06, envMapIntensity:.45, specularIntensity:.12},
      opaco:{metalness:0, roughness:.85, clearcoat:0, clearcoatRoughness:.6, envMapIntensity:.25, specularIntensity:.05},
      metallizzato:{metalness:.85, roughness:.32, clearcoat:.6, clearcoatRoughness:.12, envMapIntensity:1.1, specularIntensity:.5}
    };
    function applyPaint(){ const f = FINISH[state.paint.finish]||FINISH.metallizzato;
      paintMats.forEach(m=>{ m.color.set(state.paint.color||'#6b7280'); Object.assign(m, f);
        if(m.specularColor) m.specularColor.set(state.paint.finish==='metallizzato' ? 0x888888 : 0x180000);
        m.needsUpdate = true; }); }
    applyPaint();
    const sun = new THREE.DirectionalLight(0xfff2df, hero ? 1.35 : 1.1); sun.position.set(-2.5, 6, 2); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 6;
    Object.assign(sun.shadow.camera, {left:-3.2, right:3.2, top:3.2, bottom:-3.2, near:1, far:12});
    scene.add(sun);
    if(hero){ renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; }   // scena ferma: ombra calcolata una volta
    if(hero){ const fill = new THREE.DirectionalLight(0xdcecff, .25); fill.position.set(4,3,-2); scene.add(fill);
      const rim = new THREE.DirectionalLight(0xffffff, .45); rim.position.set(2.5,4,-5); scene.add(rim); }
    let floor = null;
    if(!hero){ floor = new THREE.Mesh(new THREE.PlaneGeometry(14,14), new THREE.ShadowMaterial({opacity:.28}));
      floor.rotation.x = -Math.PI/2; floor.position.y = bb.min.y+0.005; floor.receiveShadow = true; scene.add(floor); }
    // home: niente piano d'appoggio né ombra sul pavimento (ruotando in verticale perderebbero senso)

    /* portiera destra: copia infittita in coordinate mondo, per poterla ammaccare */
    const doorSrc = hero ? null : meshes.find(m=>m.name==='BodyDoorRColor1_1');
    const door = hero ? null : (()=>{
      const src = doorSrc.geometry.index ? doorSrc.geometry.toNonIndexed() : doorSrc.geometry;
      let g = new THREE.BufferGeometry();
      for(const [k,a] of Object.entries(src.attributes)){
        const arr = new Float32Array(a.count*a.itemSize);
        for(let i=0;i<a.count;i++) for(let j=0;j<a.itemSize;j++) arr[i*a.itemSize+j] = a.getComponent(i,j);
        g.setAttribute(k, new THREE.BufferAttribute(arr, a.itemSize));
      }
      g.applyMatrix4(doorSrc.matrixWorld);
      g = new TessellateModifier(0.022, 9).modify(g);
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1), 3));
      const mesh = new THREE.Mesh(own(g), own(doorSrc.material.clone()));
      mesh.material.vertexColors = true;
      mesh.name = doorSrc.name; mesh.castShadow = true;
      const holder = new THREE.Group(); holder.name = 'BodyDoorRColor1'; holder.add(mesh); scene.add(holder); holder.updateMatrixWorld(true);
      doorSrc.visible = false; meshes.splice(meshes.indexOf(doorSrc), 1, mesh);
      return mesh;
    })();
    const pos0 = hero ? [] : door.geometry.attributes.position.array.slice(), nor0 = hero ? [] : door.geometry.attributes.normal.array.slice();
    const paint0 = hero ? {} : {roughness:door.material.roughness, clearcoat:door.material.clearcoat, metalness:door.material.metalness};

    const depth = (z,y) => DENT.depth*Math.exp(-2.2*(((z-DENT.z)/DENT.rz)**2 + ((y-DENT.y)/DENT.ry)**2));
    function applyDent(){ if(hero) return;
      const P = door.geometry.attributes.position, N = door.geometry.attributes.normal, C = door.geometry.attributes.color, k = state.dent, e = 0.004;
      for(let i=0;i<P.count;i++){
        const y = pos0[i*3+1], z = pos0[i*3+2], nx = nor0[i*3];
        P.array[i*3] = pos0[i*3] + k*depth(z,y);
        // ombreggiatura: la conca si scurisce in basso e prende luce sul bordo alto, così si legge da ogni angolo
        const q = depth(z,y)/DENT.depth, shade = 1 - k*q*(0.45 + Math.max(-0.45, Math.min(0.4, (DENT.y-y)/DENT.ry*0.6)));
        C.setXYZ(i, shade, shade, shade);
        if(nx < -0.2){
          const hy = k*(depth(z,y+e)-depth(z,y-e))/(2*e), hz = k*(depth(z+e,y)-depth(z-e,y))/(2*e);
          const n = V(-1, -nor0[i*3+1]/nx + hy, -nor0[i*3+2]/nx + hz).normalize();
          N.setXYZ(i, n.x, n.y, n.z);
        }
      }
      P.needsUpdate = N.needsUpdate = C.needsUpdate = true;
      door.geometry.computeBoundingSphere(); door.geometry.computeBoundingBox();
    }

    /* geometria di una zona = triangoli che le appartengono, spostati di "off" lungo la normale */
    let zoneTris = null;
    function triangles(){
      if(zoneTris) return zoneTris;
      zoneTris = {};
      const add = (z, t) => (zoneTris[z] = zoneTris[z]||[]).push(t);
      const a = V(), b = V(), c = V(), m = V();
      for(const mesh of meshes){
        const P = mesh.geometry.attributes.position, idx = mesh.geometry.index, n = idx ? idx.count : P.count;
        for(let i=0;i<n;i+=3){
          const ids = [0,1,2].map(k=>idx ? idx.getX(i+k) : i+k);
          a.fromBufferAttribute(P, ids[0]).applyMatrix4(mesh.matrixWorld);
          b.fromBufferAttribute(P, ids[1]).applyMatrix4(mesh.matrixWorld);
          c.fromBufferAttribute(P, ids[2]).applyMatrix4(mesh.matrixWorld);
          m.copy(a).add(b).add(c).divideScalar(3);
          const z = classify(mesh, m); if(!z) continue;
          add(z, [mesh, ids]);
          if(mesh===door && m.x<-0.85){
            const r = dentR(m);
            if(r<1) add('dentArea', [mesh, ids]);
            if(r<0.42) add('dentLow', [mesh, ids]);
          }
        }
      }
      return zoneTris;
    }
    /* fessure: linea lungo il bordo anteriore e posteriore della portiera */
    function gapCurve(front){
      const P = door.geometry.attributes.position, pts = [];
      for(let y=0.2; y<=0.9; y+=0.07){
        let best = null;
        for(let i=0;i<P.count;i++){
          if(Math.abs(P.getY(i)-y)>0.035 || P.getX(i)>-0.85) continue;
          if(!best || (front ? P.getZ(i)>best.z : P.getZ(i)<best.z)) best = V().fromBufferAttribute(P,i);
        }
        if(best) pts.push(best.add(V(-0.012,0,0)));
      }
      return new THREE.CatmullRomCurve3(pts);
    }
    const gaps = hero ? {} : {gapF:gapCurve(true), gapR:gapCurve(false)};
    const picks = Object.entries(gaps).map(([id,c])=>{
      const m = new THREE.Mesh(own(new THREE.TubeGeometry(c, 40, 0.05, 8)), own(new THREE.MeshBasicMaterial({visible:false})));
      m.userData.zone = id; scene.add(m); m.updateMatrixWorld(); return m;
    });
    function zoneGeometry(id, off){
      if(gaps[id]) return new THREE.TubeGeometry(gaps[id], 40, 0.012+off, 10);
      const list = triangles()[id]; if(!list) return null;
      const pos = [], nor = [], p = V(), n = V(), nm = new THREE.Matrix3();
      for(const [mesh, ids] of list){
        const P = mesh.geometry.attributes.position, N = mesh.geometry.attributes.normal;
        nm.getNormalMatrix(mesh.matrixWorld);
        for(const i of ids){
          n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();
          p.fromBufferAttribute(P,i).applyMatrix4(mesh.matrixWorld).addScaledVector(n, off);
          pos.push(p.x,p.y,p.z); nor.push(n.x,n.y,n.z);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor,3));
      return g;
    }

    /* sovrapposizioni: evidenziazione, coperture, stucco */
    function overlay(id, off, mat){
      const g = zoneGeometry(id, off); if(!g) return null;
      const m = new THREE.Mesh(g, mat); m.renderOrder = 2; scene.add(m); return m;
    }
    const drop = m => { if(m){ scene.remove(m); m.geometry.dispose(); } };
    const hiMat = own(new THREE.MeshBasicMaterial({color:0xffc233, transparent:true, opacity:.45, depthWrite:false, side:THREE.DoubleSide, polygonOffset:true, polygonOffsetFactor:-4}));
    let hi = null, hiId = null, flashTimer = 0;
    function highlight(id){
      if(parts) id = null;      // con le parti separate l'evidenziazione resterebbe sulla posizione originale
      if(id===hiId) return;
      drop(hi); hiId = id; hi = id ? overlay(id, 0.014, hiMat) : null; draw();
    }
    const covers = {}, coverMats = {};
    function cover(id){
      drop(covers[id]);
      const tool = state.covers[id], [color, opacity, rough] = COVER[tool];
      const mat = coverMats[tool] || (coverMats[tool] = own(new THREE.MeshStandardMaterial({color, roughness:rough, transparent:opacity<1, opacity, side:THREE.DoubleSide, envMapIntensity:.7})));
      covers[id] = overlay(id, id.startsWith('gap') ? 0.006 : 0.012, mat); draw();
    }
    function clearCovers(){ Object.keys(covers).forEach(k=>{ drop(covers[k]); delete covers[k]; }); draw(); }
    const stuccoMat = own(new THREE.MeshStandardMaterial({color:0xd9bfa6, roughness:.92, transparent:true, vertexColors:true, depthWrite:false, side:THREE.DoubleSide, polygonOffset:true, polygonOffsetFactor:-2}));
    let stucco = null;
    function applyStucco(){ if(hero) return;
      drop(stucco); stucco = null;
      if(state.stucco>0){ stuccoMat.opacity = state.stucco; stucco = overlay('dentArea', 0.004, stuccoMat);
        if(stucco){                        // bordo sfumato
          const P = stucco.geometry.attributes.position, col = new Float32Array(P.count*4), p = V();
          for(let i=0;i<P.count;i++){ p.fromBufferAttribute(P,i); col.set([1,1,1, Math.max(0, Math.min(1, (0.97-dentR(p))/0.2))], i*4); }
          stucco.geometry.setAttribute('color', new THREE.BufferAttribute(col, 4));
        }
      }
      draw();
    }
    function applyCoat(){ if(hero) return;
      const m = door.material;
      if(state.coat==='base'){ m.roughness = .62; m.clearcoat = 0; m.metalness = .25; }
      else Object.assign(m, paint0);
      m.needsUpdate = true; draw();
    }

    /* camera e comandi */
    const camera = new THREE.PerspectiveCamera(28, 4/3, 0.1, 60);
    const canvas = renderer.domElement;
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', hero ? 'Toyota Innova Zenix in 3D: trascina con un dito in ogni direzione per ruotarla, pizzica con due dita o usa la rotella per lo zoom, frecce per ruotare, + e - per lo zoom' : 'Veicolo 3D: trascina per ruotare, rotella o pizzico per lo zoom, frecce da tastiera per ruotare, + e - per lo zoom');
    const controls = new OrbitControls(camera, canvas);
    canvas.style.touchAction = hero ? 'none' : 'pan-y';   // home: un dito sul modello ruota in ogni direzione; fuori dal modello la pagina scorre
    controls.enablePan = false; controls.minDistance = hero ? 3 : 2; controls.maxDistance = hero ? 12 : 16; controls.zoomSpeed = 1;
    controls.minPolarAngle = hero ? 0.05 : 0; controls.maxPolarAngle = hero ? Math.PI-0.05 : Math.PI*0.52;
    if(hero) controls.touches = {ONE:THREE.TOUCH.ROTATE, TWO:THREE.TOUCH.DOLLY_ROTATE};   // un dito ruota, due dita zoomano (e ruotano)
    controls.enableZoom = true;   // home: pizzico e rotella zoomano sul veicolo
    const VIEWS = {
      porta:{t:V(-0.8,0.5,0.25), d:V(-1,0.24,0.18), w:4.4, h:2},
      lato:{t:V(-0.5,0.45,0.2), d:V(-1,0.25,0.22), w:5.4, h:2.2},
      auto:{t:V(0,0.42,0.2), d:V(-0.9,0.38,0.75), w:6.2, h:2.7},
      didattica:{t:V(0,0.55,0), d:V(-0.9,0.45,0.75), w:7.6, h:3.6},
      hero:{t:V(0,0.55,0), d:V(-0.9,0.34,0.72), w:6.4, h:2.8}
    };
    let aspect = 4/3;
    function home(){
      const v = VIEWS[opts.view||'porta'], t = Math.tan(camera.fov*Math.PI/360);
      const d = Math.max(v.h/(2*t), v.w/(2*t*aspect));
      controls.target.copy(v.t); camera.position.copy(v.t).addScaledVector(v.d.clone().normalize(), d);
      controls.update();
      draw();
    }
    function turn(a, zoom, tilt){
      const off = camera.position.clone().sub(controls.target);
      if(tilt){ const sph = new THREE.Spherical().setFromVector3(off); sph.phi = Math.max(controls.minPolarAngle, Math.min(controls.maxPolarAngle, sph.phi+tilt)); off.setFromSpherical(sph); }
      off.applyAxisAngle(V(0,1,0), a).multiplyScalar(zoom||1);
      off.setLength(Math.min(controls.maxDistance, Math.max(controls.minDistance, off.length())));
      camera.position.copy(controls.target).add(off); controls.update(); draw();
    }

    /* ---- modalità didattiche: ogni zona diventa un gruppo a sé (stesse geometrie, indici diversi) ---- */
    const DIR = {door:[-1,0,0], handle:[-1.5,0,0], mirror:[-1.3,.3,0], trim:[-1.15,.45,0], glass:[-1,.8,0], hood:[0,.8,.3], roof:[0,.9,0],
      windshield:[0,.75,.15], rearwindow:[0,.75,-.2], quarterglass:[-.7,.5,0], fender:[-.7,.1,.2], rear:[-.7,.1,-.2], wheel:[-.9,0,.15], rwheel:[-.9,0,-.15],
      bumperF:[0,0,.8], bumperR:[0,0,-.8], headlight:[0,.3,1.1], taillight:[0,.3,-1.1], sill:[-.5,-.05,0], pillar:[-.4,.6,0]};
    const dirOf = id => { const left = id.endsWith('_l'), d = DIR[left ? id.slice(0,-2) : id]||[0,0,0]; return V(left ? -d[0] : d[0], d[1], d[2]); };
    let parts = null, partMeshes = null, marker = null, markerKey = '';
    const boxes = {}, tints = {}, marks = {};
    function split(){
      if(parts) return;
      highlight(null); parts = {}; partMeshes = [];
      const a = V(), b = V(), c = V(), m = V();
      for(const mesh of meshes){
        const P = mesh.geometry.attributes.position, idx = mesh.geometry.index, n = idx ? idx.count : P.count, lists = {};
        for(let i=0;i<n;i+=3){
          const ids = [0,1,2].map(k=>idx ? idx.getX(i+k) : i+k);
          a.fromBufferAttribute(P, ids[0]).applyMatrix4(mesh.matrixWorld);
          b.fromBufferAttribute(P, ids[1]).applyMatrix4(mesh.matrixWorld);
          c.fromBufferAttribute(P, ids[2]).applyMatrix4(mesh.matrixWorld);
          m.copy(a).add(b).add(c).divideScalar(3);
          const z = classify(mesh, m)||'rest';
          (lists[z] = lists[z]||[]).push(ids[0], ids[1], ids[2]);
          (boxes[z] = boxes[z]||new THREE.Box3()).expandByPoint(a).expandByPoint(b).expandByPoint(c);
        }
        for(const z in lists){
          const g = own(new THREE.BufferGeometry());
          for(const [k,attr] of Object.entries(mesh.geometry.attributes)) g.setAttribute(k, attr);
          g.setIndex(lists[z]);
          const piece = new THREE.Mesh(g, mesh.material); piece.castShadow = true;
          piece.matrixAutoUpdate = false; piece.matrix.copy(mesh.matrixWorld);
          piece.userData = {part:z, base:mesh.material};
          if(!parts[z]){ parts[z] = new THREE.Group(); scene.add(parts[z]); }
          parts[z].add(piece); partMeshes.push(piece);
        }
        mesh.visible = false;
      }
    }
    /* simbolo del danno disegnato su canvas: nessuna immagine esterna */
    function damageMaterial(type){
      if(marks[type]) return marks[type];
      const cv = document.createElement('canvas'); cv.width = cv.height = 128;
      const g = cv.getContext('2d');
      const line = (pts, color, w) => { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); pts.forEach((p,i)=>i ? g.lineTo(p[0],p[1]) : g.moveTo(p[0],p[1])); g.stroke(); };
      const disc = (x,y,r,color) => { g.fillStyle = color; g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fill(); };
      g.lineCap = 'round';
      disc(64,64,58,'rgba(255,255,255,.35)');
      line(Array.from({length:49},(x,i)=>[64+58*Math.cos(i*Math.PI/24), 64+58*Math.sin(i*Math.PI/24)]), '#ffc233', 6);
      if(type==='dent'){ disc(64,64,40,'rgba(20,10,10,.45)'); disc(72,72,24,'rgba(10,0,0,.55)'); disc(50,48,12,'rgba(255,255,255,.8)'); }
      else if(type==='scratch'){ line([[26,88],[100,36]], '#171c24', 9); line([[26,88],[100,36]], '#fff', 4); line([[40,100],[92,66]], '#fff', 3); }
      else if(type==='rust'){ [[58,62,26],[80,74,16],[46,82,11],[82,48,9]].forEach(d=>disc(d[0],d[1],d[2],'#9a4a12')); disc(62,66,12,'#5c2a08'); }
      else line([[30,34],[54,56],[46,70],[72,78],[68,92],[96,100]], '#171c24', 8);
      const map = own(new THREE.CanvasTexture(cv)); map.colorSpace = THREE.SRGBColorSpace;
      return marks[type] = own(new THREE.SpriteMaterial({map, depthTest:false}));
    }
    function show(){
      const v = state.show; if(!v) return;
      split();
      const out = new Set(v.explode), gone = new Set(v.hidden);
      for(const id in parts){
        const group = parts[id], color = v.tint[id] || v.tint['*'];
        group.visible = !gone.has(id);
        group.position.copy(out.has(id) ? dirOf(id) : V(0,0,0));
        const mat = color && (tints[color] || (tints[color] = own(new THREE.MeshStandardMaterial({color, roughness:.6, side:THREE.DoubleSide, envMapIntensity:.6}))));
        group.children.forEach(m=>{ if(m.isMesh) m.material = mat || m.userData.base; });
      }
      scene.updateMatrixWorld(true);
      const d = v.damage, key = d ? d.zone+'|'+d.type : '';
      if(key!==markerKey){
        markerKey = key;
        if(marker){ marker.removeFromParent(); marker = null; }
        if(d && parts[d.zone]){
          const dir = dirOf(d.zone).normalize(); if(!dir.lengthSq()) dir.set(-1,0,0);
          const center = boxes[d.zone].getCenter(V());
          const hit = new THREE.Raycaster(center.clone().addScaledVector(dir,3), dir.clone().negate()).intersectObjects(parts[d.zone].children, false)[0];
          marker = new THREE.Sprite(damageMaterial(d.type)); marker.scale.setScalar(0.34); marker.renderOrder = 3;
          marker.position.copy(hit ? hit.point : center); parts[d.zone].add(marker);
          const dist = camera.position.distanceTo(controls.target);      // si gira la vista verso la parte danneggiata
          camera.position.copy(controls.target).addScaledVector(dir.add(V(0,.35,.15)).normalize(), dist); controls.update();
        }
      }
      draw();
    }

    box.innerHTML = '';
    const stage = document.createElement('div'); stage.className = 'v3d-stage'; box.appendChild(stage);
    stage.appendChild(canvas);
    const ui = document.createElement('div'); ui.className = 'v3d-ui';
    ui.innerHTML = [['u','Ruota in alto','M4 15l8-8 8 8'],['d','Ruota in basso','M4 9l8 8 8-8'],['l','Ruota a sinistra','M9 4L5 8l4 4M5 8h8a6 6 0 0 1 0 12h-3'],['r','Ruota a destra','M15 4l4 4-4 4M19 8h-8a6 6 0 0 0 0 12h3'],['in','Ingrandisci','M12 5v14M5 12h14'],['out','Riduci','M5 12h14'],['home','Vista iniziale','M4 11l8-7 8 7M6 10v10h12V10']]
      .map(b=>'<button type="button" data-v="'+b[0]+'" aria-label="'+b[1]+'" title="'+b[1]+'"><svg class="ico-s" viewBox="0 0 24 24" aria-hidden="true"><path d="'+b[2]+'"/></svg></button>').join('');
    stage.appendChild(ui);
    const act = v => { if(v==='u') turn(0,1,-0.35); else if(v==='d') turn(0,1,0.35); else if(v==='l') turn(-0.4); else if(v==='r') turn(0.4); else if(v==='in') turn(0,0.85); else if(v==='out') turn(0,1.18); else home(); };
    ui.onclick = e=>{ e.stopPropagation(); const b = e.target.closest('[data-v]'); if(b) act(b.dataset.v); };
    canvas.addEventListener('keydown', e=>{
      const k = {ArrowLeft:'l', ArrowRight:'r', ArrowUp:'u', ArrowDown:'d', '+':'in', '-':'out', Home:'home'}[e.key];
      if(k){ e.preventDefault(); act(k); }
    });
    const tip = document.createElement('div'); tip.className = 'v3d-tip'; tip.setAttribute('aria-live','polite'); stage.appendChild(tip);
    const mark = document.createElement('div'); mark.className = 'v3d-mark'; mark.textContent = opts.label||''; if(opts.label) stage.appendChild(mark);
    const coarse = window.matchMedia && window.matchMedia('(pointer:coarse)').matches;
    const say = id => { tip.textContent = id ? nameOf(id) : hero ? (coarse ? 'TRASCINA PER RUOTARE · PIZZICA CON DUE DITA PER LO ZOOM' : 'TRASCINA PER RUOTARE · ROTELLA PER LO ZOOM') : (coarse ? 'TRASCINA ↔ PER RUOTARE · TOCCA UNA PARTE · SCORRI ↕ PER LA PAGINA' : 'TRASCINA PER RUOTARE · CLICCA UNA PARTE'); if(opts.onHover) opts.onHover(id ? nameOf(id) : null); };
    say(null);

    /* elenco parti: alternativa da tastiera e da tocco al clic sul modello */
    const list = opts.list || zones || [];
    if(list.length){
      const bar = document.createElement('div'); bar.className = 'v3d-parts'; bar.setAttribute('role','group'); bar.setAttribute('aria-label','Parti del veicolo');
      bar.innerHTML = list.map(id=>'<button type="button" data-p="'+id+'">'+nameOf(id)+'</button>').join('');
      box.appendChild(bar);
      const over = e=>{ const b = e.target.closest('[data-p]'); if(b){ highlight(b.dataset.p); say(b.dataset.p); } };
      bar.addEventListener('pointerover', over); bar.addEventListener('focusin', over);
      bar.addEventListener('pointerleave', ()=>{ highlight(null); say(null); });
      bar.onclick = e=>{ e.stopPropagation(); const b = e.target.closest('[data-p]'); if(b) pick(b.dataset.p); };
    }

    function pick(id){
      highlight(id); say(id); clearTimeout(flashTimer); flashTimer = setTimeout(()=>highlight(null), 900);
      if(opts.onPick) opts.onPick(id);
    }

    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    function zoneAt(e){
      const r = canvas.getBoundingClientRect();
      ndc.set((e.clientX-r.left)/r.width*2-1, -(e.clientY-r.top)/r.height*2+1);
      ray.setFromCamera(ndc, camera);
      const hits = ray.intersectObjects(parts ? partMeshes.filter(m=>m.parent.visible) : meshes.concat(picks), false);
      if(!hits.length) return null;
      const gid = hits[0].object.userData.zone;
      if(gid && (!zones || zones.includes(gid))) return gid;
      const hit = hits.find(x=>!x.object.userData.zone); if(!hit) return null;
      let z = hit.object.userData.part || classify(hit.object, hit.point);
      if(z==='rest') return null;
      if(z==='door' && zones){
        const d = dentR(hit.point);
        if(d<0.42 && zones.includes('dentLow')) z = 'dentLow';
        else if(d<1.1 && zones.includes('dentArea')) z = 'dentArea';
      }
      return z && (!zones || zones.includes(z)) ? z : null;
    }
    let down = null, moveReq = 0;
    if(!hero){          // in vetrina non si selezionano parti
    canvas.addEventListener('pointerdown', e=>{ down = {x:e.clientX, y:e.clientY, t:Date.now()}; });
    canvas.addEventListener('pointerup', e=>{
      if(down && Math.hypot(e.clientX-down.x, e.clientY-down.y)<14 && Date.now()-down.t<600){ const z = zoneAt(e); if(z) pick(z); }   // tocco del dito: tolleranza ampia, un trascinamento non seleziona per errore
      down = null;
    });
    canvas.addEventListener('pointercancel', ()=>{ down = null; });
    canvas.addEventListener('pointermove', e=>{
      if(down || e.pointerType==='touch' || moveReq) return;
      moveReq = requestAnimationFrame(()=>{ moveReq = 0; const z = zoneAt(e); highlight(z); say(z); canvas.style.cursor = z ? 'pointer' : 'grab'; });
    });
    canvas.addEventListener('pointerleave', ()=>{ highlight(null); say(null); });
    }

    let req = 0;
    function draw(){ if(!req) req = requestAnimationFrame(()=>{ req = 0; if(floor) floor.visible = true; renderer.render(scene, camera); placeMark(); }); }
    const center = bb.getCenter(V()), half = bb.getSize(V()).multiplyScalar(.5);
    function placePins(){
      if(!hero) return;
      const w = stage.clientWidth, hh = stage.clientHeight, view = camera.position.clone().sub(controls.target).normalize();
      const pts = opts.pins.map(pin=>{
        const p = V(...pin.at).multiply(half).add(center).project(camera);
        pin.el.classList.toggle('far', p.z>1 || V(...pin.n).dot(view) < -0.15);   // lato nascosto: attenuato ma sempre cliccabile
        return {x:(p.x+1)/2*w, y:(1-p.y)/2*hh};
      });
      spread(pts, 56, w, hh).forEach((p,i)=>{ opts.pins[i].el.style.left = p.x+'px'; opts.pins[i].el.style.top = p.y+'px'; });
    }
    function placeMark(){
      placePins();
      if(!opts.label) return;
      const p = V(-1.1, DENT.y+DENT.ry, DENT.z).project(camera);
      mark.style.display = state.dent>0.3 && camera.position.x<-1 && Math.abs(p.x)<1 && Math.abs(p.y)<1 ? 'block' : 'none';
      mark.style.left = (p.x+1)*50+'%'; mark.style.top = (1-p.y)*50+'%';
    }
    let first = true;
    const size = new ResizeObserver(()=>{
      const w = stage.clientWidth, hh = stage.clientHeight; if(!w||!hh) return;
      renderer.setSize(w, hh, false); aspect = w/hh; camera.aspect = aspect; camera.updateProjectionMatrix();
      if(first){ first = false; home(); }
      renderer.render(scene, camera); placeMark();
    });
    controls.addEventListener('change', draw);
    canvas.addEventListener('webglcontextlost', e=>{ e.preventDefault(); box.classList.add('failed'); box.classList.remove('ready'); host.classList.remove('has3d'); if(hero && box.isConnected && opts.onFail) opts.onFail(); });

    applyDent(); applyStucco(); applyCoat(); Object.keys(state.covers).forEach(cover); show();
    host.classList.add('has3d'); box.classList.add('ready'); size.observe(stage);

    return {
      dent(){ applyDent(); applyStucco(); }, paint(){ applyPaint(); draw(); },
      stucco:applyStucco, coat:applyCoat, cover, clearCovers, show, home,
      flash(z){ highlight(z); clearTimeout(flashTimer); flashTimer = setTimeout(()=>highlight(null), 450); },
      dispose(){
        cancelAnimationFrame(req); cancelAnimationFrame(moveReq); clearTimeout(flashTimer); size.disconnect(); controls.dispose();
        drop(hi); drop(stucco); Object.values(covers).forEach(drop);
        owned.forEach(x=>x.dispose()); env.dispose(); if(floor){ floor.geometry.dispose(); floor.material.dispose(); } sun.dispose();
        renderer.dispose(); renderer.forceContextLoss();
      }
    };
  }

  LAB.viewer3d = { mount, classify, nameOf, spread, disposeAll(){ Array.from(live).forEach(h=>h.unmount()); } };
})();
