/* ===== VEICOLO 3D =====
   Carica solo il veicolo scelto (js/vehicles.js), in home e in tutte le sezioni. I modelli incorporati in js/vendor funzionano anche col doppio clic su index.html.
   Si carica solo quando serve. Se WebGL o il modello mancano chi ha montato decide cosa mostrare (opts.onFail).
   LAB.viewer3d.mount(host, opts) → { dent(v), stucco(a), coat(k), cover(zona, attrezzo), clearCovers(), flash(zona), setVehicle(id), unmount() }
   opts: { vehicle:id (assente = scelto), onReady({paintable}), zones:[id] (assente = tutte), list:[id], onPick(id), onHover(nome), dent:bool, view:'porta'|'lato'|'auto'|'hero', label, onFail }
   view:'hero' è la vetrina della home: rotazione completa, zoom, clic su una parte = resta evidenziata col suo nome. */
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

  /* La Innova è una mesh unica senza nomi di parte: la parte si ricava da materiale e posizione
     (coordinate mondo in metri: +Z muso, +Y alto, -X lato destro, quello su cui si lavora). */
  function classify(mesh, p){
    const mat = (mesh.material && mesh.material.name) || '';
    const side = p.x>0 ? '_l' : '', ax = Math.abs(p.x);
    if(/shader7[012]$/.test(mat) || (/shader6[13]$/.test(mat) && p.y<0.72 && ax>0.55))
      return (p.z>0 ? 'wheel' : 'rwheel')+side;
    if(ax>0.94 && p.y>0.95 && p.y<1.42 && p.z>0.6 && p.z<1.25) return 'mirror'+side;
    if(mat==='Glass'){
      if(p.z<-1.72 && ax<0.82) return 'rearwindow';
      if(p.z>0.42 && ax<0.82) return 'windshield';
      if(ax>0.55) return (p.z<-0.78 ? 'quarterglass' : 'glass')+side;
      return null;
    }
    if(p.z>2.02 && p.y>0.72 && p.y<1.14 && ax>0.42 && /shader(55|61|63)$/.test(mat)) return 'headlight';
    if(p.z<-2.02 && p.y>0.92 && p.y<1.3 && ax>0.4 && /shader(55|65|66|69)$/.test(mat)) return 'taillight';
    if(ax>0.7 && p.y>1.14 && p.z>-1.95 && p.z<1.12){
      if(mat==='Glass' || /shader55$/.test(mat)) return (p.z<-0.78 ? 'quarterglass' : 'glass')+side;
      if(/shader61$/.test(mat)) return 'trim'+side;
      return 'pillar'+side;
    }
    if(mat==='Paint' && p.y>1.58 && ax<0.8 && p.z>-2.05 && p.z<0.68) return 'roof';
    if(mat==='Paint' && p.z>1.16 && p.y>0.96 && ax<0.8) return 'hood';
    if(p.z>2.0 && p.y<1.02) return 'bumperF';
    if(p.z<-2.0 && p.y<1.06) return 'bumperR';
    if(ax>0.7){
      if(p.y>1.06 && p.y<1.62 && p.z>-2.0 && p.z<1.15 && mat!=='Paint') return 'pillar'+side;
      if(p.y>0.94 && p.y<1.06 && ((p.z>0.14 && p.z<0.36) || (p.z>-0.76 && p.z<-0.54))) return 'handle'+side;
      if(p.y>1.03 && p.y<1.14 && p.z>-1.75 && p.z<1.1) return 'trim'+side;
      if(p.y<0.4 && p.z>-1.1 && p.z<1.15) return 'sill'+side;
      if(p.z>=1.08 && p.y>0.32 && p.y<1.14) return 'fender'+side;
      if(p.z>=0.18 && p.z<1.08 && p.y>0.32 && p.y<1.14) return 'door'+side;
      if(p.z<0.18 && p.z>-2.05 && p.y>0.32 && p.y<1.14) return 'rear'+side;
      if(p.y>=1.14 && p.z>-2.0 && p.z<1.15) return 'pillar'+side;
    }
    return null;
  }

  /* altri modelli: il tipo di materiale/nome decide ruote, vetri e fari, il resto va per posizione come sulla Innova */
  function classifyByKind(kind, p){
    const side = p.x>0 ? '_l' : '';
    if(kind==='wheel') return (p.z>0 ? 'wheel' : 'rwheel')+side;
    if(kind==='light') return p.z>0 ? 'headlight' : 'taillight';
    return classify({material:{name:kind==='glass' ? 'Glass' : 'Paint'}}, p);
  }

  const DENT = {z:0.62, y:0.72, rz:0.28, ry:0.19, depth:0.07};
  const dentR = p => Math.hypot((p.z-DENT.z)/DENT.rz, (p.y-DENT.y)/DENT.ry);
  const COVER = {nastro:['#e4cc8c',.96,.85], cordolo:['#f2c230',1,.9], film:['#c9b8ee',.62,.12], carta:['#b79566',1,.95], sfuma:['#7fd1bd',.96,.8]};

  /* ---- home: parti con lato e posizione, nomi per lo studente ---- */
  const HERO = {   // [nome, genere m/f per "destro/destra"; assente = nessun lato]
    door:['Portiera anteriore','f'], rdoor:['Portiera posteriore','f'], handle:['Maniglia anteriore','f'], rhandle:['Maniglia posteriore','f'],
    mirror:['Specchietto','m'], glass:['Vetro anteriore','m'], rglass:['Vetro posteriore','m'], quarterglass:['Vetro laterale posteriore','m'],
    fender:['Parafango anteriore','m'], rear:['Parafango posteriore','m'], wheel:['Ruota anteriore','f'], rwheel:['Ruota posteriore','f'],
    headlight:['Faro','m'], taillight:['Fanale','m'], sill:['Sottoporta','m'], pillar:['Montante','m'], trim:['Modanatura','f'],
    hood:['Cofano'], roof:['Tetto'], windshield:['Parabrezza'], rearwindow:['Lunotto'], bumperF:['Paraurti anteriore'], bumperR:['Paraurti posteriore']
  };
  /* id di classify + punto (misure di riferimento) -> id con portiera posteriore distinta e lato (_l = sinistro) */
  function heroPart(id, p){
    if(!id) return null;
    let base = id.replace(/_l$/,'');
    if(base==='rear' && p.z>-0.9) base = 'rdoor';
    else if((base==='glass' || base==='handle') && p.z<0.18) base = 'r'+base;
    const h = HERO[base];
    return h ? base+(h[1] && p.x>0 ? '_l' : '') : null;
  }
  function heroName(id){
    const [name, g] = HERO[id.replace(/_l$/,'')];
    return g ? name+' '+(id.endsWith('_l') ? 'sinistr' : 'destr')+(g==='f' ? 'a' : 'o') : name;
  }
  const heroList = ()=>Object.keys(HERO).flatMap(k=>HERO[k][1] ? [k, k+'_l'] : [k]);

  const live = new Set();
  let libs;
  const ASSET_V = '20261215.1';   // three.js
  const loadScript = (src, v) => new Promise((ok, ko)=>{ const s = document.createElement('script'); s.src = src+'?v='+v; s.onload = ok; s.onerror = ()=>{ s.remove(); ko(new Error('manca '+src)); }; document.head.appendChild(s); });
  const three = () => libs || (libs = loadScript('js/vendor/three.bundle.js', ASSET_V).catch(e=>{ libs = null; throw e; }));
  const cache = new Map();   // un modello per veicolo e versione, per tutta la sessione
  function loadModel(veh){
    const key = veh.id+'@'+veh.version;
    if(!cache.has(key)){
      const p = three().then(()=>{
        if(!veh.chunks) return new window.T.GLTFLoader().loadAsync(veh.url+'?v='+veh.version);   // solo da http(s)
        return veh.chunks.reduce((q,src)=>q.then(()=>loadScript(src, veh.version)), Promise.resolve()).then(()=>{
          const s = atob(window[veh.global]), bin = new Uint8Array(s.length);
          for(let i=0;i<s.length;i++) bin[i] = s.charCodeAt(i);
          delete window[veh.global];
          return new window.T.GLTFLoader().parseAsync(bin.buffer, '');
        });
      });
      p.catch(()=>cache.delete(key));   // si può ritentare
      cache.set(key, p);
    }
    return cache.get(key);
  }
  const hasWebGL = () => { try{ return !!document.createElement('canvas').getContext('webgl2'); }catch(e){ return false; } };

  function mount(host, opts){
    opts = opts||{};
    const zones = opts.zones||null;
    const box = document.createElement('div'); box.className = 'v3d';
    host.appendChild(box);
    const savedPaint = LAB.store && LAB.store.get('lab.paint', null);
    const state = {dent: opts.dent ? 1 : 0, stucco:0, coat:null, covers:{}, show:null, paint: opts.paint||(savedPaint&&savedPaint.version===2&&/^#[0-9a-f]{6}$/i.test(savedPaint.color||'') ? {color:savedPaint.color, finish:savedPaint.finish} : {color:'#6b7280', finish:'metallizzato'})};
    let api = null, dead = false, seq = 0, veh = (opts.vehicle && LAB.vehicles.get(opts.vehicle)) || LAB.vehicles.current();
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
      setVehicle(id){ const next = LAB.vehicles.get(id); if(dead || !next || (next===veh && !box.classList.contains('failed'))) return; veh = next; load(); },
      unmount(){ if(dead) return; dead = true; live.delete(h); if(api) api.dispose(); box.remove(); host.classList.remove('has3d'); }
    };
    live.add(h);
    const fail = e => { console.warn('Veicolo 3D non disponibile:', e.message||e); if(dead) return; box.classList.add('failed'); box.innerHTML = ''; host.classList.remove('has3d'); if(opts.onFail) opts.onFail(); };
    function load(){
      const token = ++seq, wanted = veh;   // un cambio durante il caricamento scarta il modello precedente
      if(api){ api.dispose(); api = null; }
      host.classList.remove('has3d'); box.className = 'v3d';
      box.innerHTML = '<div class="v3d-load" role="status">CARICAMENTO MODELLO 3D…</div>';
      const run = hasWebGL() ? loadModel(wanted) : Promise.reject(new Error('WebGL assente'));
      run.then(model=>{ if(!dead && token===seq) api = build(box, host, opts, zones, state, model, wanted); })
        .catch(e=>{ if(token===seq) fail(e); });
    }
    load();
    return h;
  }

  function build(box, host, opts, zones, state, model, veh){
    const {THREE, OrbitControls, RoomEnvironment} = window.T;
    const V = (x,y,z)=>new THREE.Vector3(x,y,z);
    const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene(); scene.background = new THREE.Color(0xffffff);   // ovunque: sfondo totalmente bianco, neutro
    const pm = new THREE.PMREMGenerator(renderer);
    const env = pm.fromScene(new RoomEnvironment(), 0.03); scene.environment = env.texture; if('environmentIntensity' in scene) scene.environmentIntensity = 0.62; pm.dispose();
    const hero = opts.view==='hero';
    const VEH = LAB.vehicles, inner = model.scene.clone(true), car = new THREE.Group(); car.add(inner); scene.add(car); car.updateMatrixWorld(true);
    const raw = new THREE.Box3().setFromObject(car, true);   // preciso: le ruote sono sterzate
    const fit = VEH.normalize({min:raw.min.toArray(), max:raw.max.toArray()}, veh.rotationY);
    inner.rotation.y = fit.rotationY; car.scale.setScalar(fit.scale); car.position.fromArray(fit.position); car.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(car, true);
    /* toRef: punto del modello -> misure di riferimento, dove valgono zone e ammaccatura; fromRef: il contrario */
    const sx = (bb.max.x-bb.min.x)/2/VEH.REF.halfW || 1, sy = bb.max.y/VEH.REF.height || 1;
    const toRef = p => V(p.x/sx, p.y/sy, p.z), fromRef = (x,y,z) => V(x*sx, y*sy, z);
    const kindOf = mesh => mesh.userData.kind;
    const cls = (mesh, p) => { const r = toRef(p), z = veh.profile==='innova' ? classify(mesh, r) : classifyByKind(kindOf(mesh), r); return hero ? heroPart(z, r) : z; };
    const label = id => hero ? heroName(id) : nameOf(id);
    const meshes = []; const owned = []; const own = x => (owned.push(x), x);
    car.traverse(o=>{ if(o.isMesh){ o.castShadow = true; meshes.push(o);
      if(!o.geometry.attributes.normal) o.geometry.computeVertexNormals();
      o.userData.kind = VEH.materialKind(o.material.name, o.name, veh.paintMaterials);
      { o.material = own(o.material.clone()); const m = o.material;
        m.envMapIntensity = 1.1;
        if(o.userData.kind==='body'){ m.map = null; m.color.set(0x6b7280); m.metalness = .85; m.clearcoat = .6; m.clearcoatRoughness = .12; m.roughness = .32; m.envMapIntensity = 1.1; if('specularIntensity' in m) m.specularIntensity = .5; if(m.specularColor) m.specularColor.set(0x888888); if('iridescence' in m) m.iridescence = 0; m.needsUpdate = true; }
        else if(m.name==='Glass' || (o.userData.kind==='glass' && m.transmission>0)){                 // vetro trasparente semplice: la trasmissione vera raddoppia il lavoro del telefono
          m.transmission = 0; m.transparent = true; m.opacity = .3; m.depthWrite = false; m.color.set(0x0c1418); m.roughness = .03; m.envMapIntensity = 1.65; o.castShadow = false; }
        else if(m.roughness < .1){ m.envMapIntensity = 1.45; }   // cromature
      }
    } });

    const paintMats = meshes.filter(o=>o.userData.kind==='body').map(o=>o.material);   // nessuna carrozzeria riconosciuta: non si colora nulla
    box.dataset.paintable = paintMats.length ? 'si' : 'no';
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
    const sun = new THREE.DirectionalLight(0xfff2df, 1.35); sun.position.set(-2.5, 6, 2); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 6;
    Object.assign(sun.shadow.camera, {left:-3.2, right:3.2, top:3.2, bottom:-3.2, near:1, far:12});
    scene.add(sun);
    renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;   // scena ferma: ombra calcolata una volta
    { const fill = new THREE.DirectionalLight(0xdcecff, .25); fill.position.set(4,3,-2); scene.add(fill);
      const rim = new THREE.DirectionalLight(0xffffff, .45); rim.position.set(2.5,4,-5); scene.add(rim); }
    const floor = null;   // niente piano d'appoggio: ruotando in verticale perderebbe senso

    /* ammaccatura sulla portiera anteriore destra: si deformano i vertici verniciati
       (mesh unica: niente pezzo separato). Coordinate mondo ricavate dalla matrice della mesh. */
    const dentMeshes = [], dentVerts = [];
    for(const mesh of hero ? [] : meshes.filter(o=>o.userData.kind==='body')){
      const P = mesh.geometry.attributes.position, v = V(), found = [];
      // copia float di posizione/normale: gli attributi originali sono quantizzati e condivisi col modello in cache
      const pos = new Float32Array(P.count*3), nor = new Float32Array(P.count*3), N = mesh.geometry.attributes.normal;
      for(let i=0;i<P.count;i++){ pos.set([P.getX(i),P.getY(i),P.getZ(i)], i*3); nor.set([N.getX(i),N.getY(i),N.getZ(i)], i*3); }
      const inv = new THREE.Matrix4().copy(mesh.matrixWorld).invert();
      for(let i=0;i<P.count;i++){
        v.set(pos[i*3],pos[i*3+1],pos[i*3+2]).applyMatrix4(mesh.matrixWorld);
        const r = toRef(v);
        if(r.x<-0.78 && dentR(r)<1.35) found.push({mesh, i, x:v.x, y:v.y, z:v.z, ry:r.y, rz:r.z,
          nx:nor[i*3], ny:nor[i*3+1], nz:nor[i*3+2], inv});
      }
      if(!found.length) continue;
      const g = mesh.geometry.clone();
      g.setAttribute('position', new THREE.BufferAttribute(pos,3));
      g.setAttribute('normal', new THREE.BufferAttribute(nor,3));
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(P.count*3).fill(1),3));
      mesh.geometry = own(g); mesh.material.vertexColors = true;
      dentMeshes.push(mesh); dentVerts.push(...found);
    }
    const depth = (z,y) => DENT.depth*Math.exp(-2.2*(((z-DENT.z)/DENT.rz)**2 + ((y-DENT.y)/DENT.ry)**2));
    function applyDent(){ if(hero) return;
      const k = state.dent, e = 0.004, v = V();
      for(const d of dentVerts){
        const {position:P, normal:N, color:C} = d.mesh.geometry.attributes, nm = new THREE.Matrix3().getNormalMatrix(d.mesh.matrixWorld);
        v.set(d.x + k*depth(d.rz,d.ry), d.y, d.z).applyMatrix4(d.inv);
        P.setXYZ(d.i, v.x, v.y, v.z);
        const q = depth(d.rz,d.ry)/DENT.depth,
              shade = 1 - k*q*(0.45 + Math.max(-0.45, Math.min(0.4, (DENT.y-d.ry)/DENT.ry*0.6)));
        C.setXYZ(d.i, shade, shade, shade);
        const wn = V(d.nx,d.ny,d.nz).applyMatrix3(nm).normalize();
        if(wn.x < -0.2){
          const hy = k*(depth(d.rz,d.ry+e)-depth(d.rz,d.ry-e))/(2*e), hz = k*(depth(d.rz+e,d.ry)-depth(d.rz-e,d.ry))/(2*e);
          const n = V(-1, -wn.y/wn.x + hy, -wn.z/wn.x + hz).normalize();
          const ln = n.applyMatrix3(new THREE.Matrix3().getNormalMatrix(d.inv)).normalize();
          N.setXYZ(d.i, ln.x, ln.y, ln.z);
        }
      }
      for(const mesh of dentMeshes){
        const a = mesh.geometry.attributes;
        a.position.needsUpdate = a.normal.needsUpdate = a.color.needsUpdate = true;
        mesh.geometry.computeBoundingSphere();
      }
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
          const z = cls(mesh, m); if(!z) continue;
          add(z, [mesh, ids]);
          if(z==='door' && toRef(m).x<-0.78){
            const r = dentR(toRef(m));
            if(r<1) add('dentArea', [mesh, ids]);
            if(r<0.42) add('dentLow', [mesh, ids]);
          }
        }
      }
      return zoneTris;
    }
    /* fessure: bordi anteriore e posteriore della portiera anteriore destra (misure di riferimento) */
    function gapCurve(front){
      const z = front ? 1.08 : 0.18, pts = [];
      for(let y=0.42; y<=1.06; y+=0.08) pts.push(fromRef(-0.925 + 0.02*Math.sin((y-0.42)/0.64*Math.PI), y, z));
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
          for(let i=0;i<P.count;i++){ p.fromBufferAttribute(P,i); col.set([1,1,1, Math.max(0, Math.min(1, (0.97-dentR(toRef(p)))/0.2))], i*4); }
          stucco.geometry.setAttribute('color', new THREE.BufferAttribute(col, 4));
        }
      }
      draw();
    }
    let coatMesh = null;
    const coatMat = own(new THREE.MeshPhysicalMaterial({transparent:true, opacity:.5, roughness:.6, clearcoat:0, depthWrite:false, side:THREE.DoubleSide, polygonOffset:true, polygonOffsetFactor:-3}));
    function applyCoat(){ if(hero) return;
      drop(coatMesh); coatMesh = null;
      if(state.coat){
        if(state.coat==='base'){ coatMat.color.set(state.paint.color||'#6b7280'); coatMat.opacity = .55; coatMat.roughness = .62; coatMat.clearcoat = 0; }
        else { coatMat.color.set(0xffffff); coatMat.opacity = .22; coatMat.roughness = .08; coatMat.clearcoat = 1; }
        coatMat.needsUpdate = true;
        coatMesh = overlay('door', 0.008, coatMat);
      }
      draw();
    }

    /* camera e comandi */
    const camera = new THREE.PerspectiveCamera(28, 4/3, 0.1, 60);
    const canvas = renderer.domElement;
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', veh.name+' in 3D: trascina con un dito in ogni direzione per ruotarla, pizzica con due dita o usa la rotella per lo zoom, frecce per ruotare, + e - per lo zoom'+', tocca una parte per sceglierla');
    const controls = new OrbitControls(camera, canvas);
    canvas.style.touchAction = 'none';   // un dito sul modello ruota in ogni direzione; fuori dal modello la pagina scorre
    controls.enablePan = false; controls.minDistance = 2.2; controls.maxDistance = 12; controls.zoomSpeed = 1;
    controls.minPolarAngle = 0.05; controls.maxPolarAngle = Math.PI-0.05;
    controls.touches = {ONE:THREE.TOUCH.ROTATE, TWO:THREE.TOUCH.DOLLY_ROTATE};   // un dito ruota, due dita zoomano (e ruotano)
    controls.enableZoom = true;   // pizzico e rotella zoomano sul veicolo
    const VIEWS = {
      porta:{t:V(-0.45,0.78,0.62), d:V(-1,0.24,0.3), w:2.6, h:1.9},
      lato:{t:V(0,0.85,0), d:V(-1,0.22,0.25), w:5.4, h:2.3},
      auto:{t:V(0,0.8,0), d:V(-0.9,0.38,0.75), w:5.8, h:2.6},
      didattica:{t:V(0,0.8,0), d:V(-0.9,0.45,0.75), w:6.6, h:3.2},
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
          const z = cls(mesh, m)||'rest';
          (lists[z] = lists[z]||[]).push(ids[0], ids[1], ids[2]);
          (boxes[z] = boxes[z]||new THREE.Box3()).expandByPoint(a).expandByPoint(b).expandByPoint(c);
        }
        for(const z in lists){
          const g = own(new THREE.BufferGeometry());
          for(const [k,attr] of Object.entries(mesh.geometry.attributes)) g.setAttribute(k, attr);
          g.setIndex(lists[z]);
          const piece = new THREE.Mesh(g, mesh.material); piece.castShadow = true;
          piece.matrixAutoUpdate = false; piece.matrix.copy(mesh.matrixWorld);
          piece.userData = {part:z, base:mesh.material, kind:kindOf(mesh)};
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
    const ui = document.createElement('div'); ui.className = 'v3d-ui'; ui.setAttribute('role','group'); ui.setAttribute('aria-label','Comandi della vista 3D');
    ui.innerHTML = [['u','Ruota in alto','M4 15l8-8 8 8'],['d','Ruota in basso','M4 9l8 8 8-8'],['l','Ruota a sinistra','M9 4L5 8l4 4M5 8h8a6 6 0 0 1 0 12h-3'],['r','Ruota a destra','M15 4l4 4-4 4M19 8h-8a6 6 0 0 0 0 12h3'],['in','Ingrandisci il veicolo (zoom avanti)','M12 5v14M5 12h14'],['out','Riduci il veicolo (zoom indietro)','M5 12h14'],['home','Vista iniziale','M4 11l8-7 8 7M6 10v10h12V10']]
      .map(b=>'<button type="button" data-v="'+b[0]+'" aria-label="'+b[1]+'" title="'+b[1]+'"><svg class="ico-s" viewBox="0 0 24 24" aria-hidden="true"><path d="'+b[2]+'"/></svg></button>').join('');
    box.appendChild(ui);   // fuori dal riquadro: non copre pin, COLORE, VEICOLO né il suggerimento
    const act = v => { if(v==='u') turn(0,1,-0.35); else if(v==='d') turn(0,1,0.35); else if(v==='l') turn(-0.4); else if(v==='r') turn(0.4); else if(v==='in') turn(0,0.85); else if(v==='out') turn(0,1.18); else home(); };
    ui.onclick = e=>{ e.stopPropagation(); const b = e.target.closest('[data-v]'); if(b) act(b.dataset.v); };
    canvas.addEventListener('keydown', e=>{
      const k = {ArrowLeft:'l', ArrowRight:'r', ArrowUp:'u', ArrowDown:'d', '+':'in', '-':'out', Home:'home'}[e.key];
      if(k){ e.preventDefault(); act(k); }
    });
    const tip = document.createElement('div'); tip.className = 'v3d-tip'; tip.setAttribute('aria-live','polite'); stage.appendChild(tip);
    const mark = document.createElement('div'); mark.className = 'v3d-mark'; mark.textContent = opts.label||''; if(opts.label) stage.appendChild(mark);
    const coarse = window.matchMedia && window.matchMedia('(pointer:coarse)').matches;
    const say = id => { tip.textContent = id ? label(id) : (coarse ? 'TRASCINA IN OGNI DIREZIONE · PIZZICA CON DUE DITA PER LO ZOOM · TOCCA UNA PARTE' : 'TRASCINA PER RUOTARE · ROTELLA PER LO ZOOM · CLICCA UNA PARTE'); tip.classList.toggle('sel', hero && !!id); if(opts.onHover) opts.onHover(id ? label(id) : null); };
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
      highlight(id); say(id); clearTimeout(flashTimer);
      if(!hero) flashTimer = setTimeout(()=>highlight(null), 900);   // in home la parte resta accesa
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
      let z = hit.object.userData.part || cls(hit.object, hit.point);
      if(z==='rest') return null;
      if(z==='door' && zones){
        const d = dentR(toRef(hit.point));
        if(d<0.42 && zones.includes('dentLow')) z = 'dentLow';
        else if(d<1.1 && zones.includes('dentArea')) z = 'dentArea';
      }
      return z && (!zones || zones.includes(z)) ? z : null;
    }
    let down = null, moveReq = 0;
    const moved = e => Math.hypot(e.clientX-down.x, e.clientY-down.y)>=14;
    canvas.addEventListener('pointerdown', e=>{ down = e.isPrimary===false ? null : {x:e.clientX, y:e.clientY, t:Date.now()}; });   // due dita = zoom, non selezione
    canvas.addEventListener('pointerup', e=>{
      // tocco del dito: tolleranza ampia, un trascinamento non seleziona per errore
      if(down && !moved(e) && Date.now()-down.t<600){ const z = zoneAt(e); if(z) pick(z); else if(hero){ highlight(null); say(null); } }
      down = null;
    });
    canvas.addEventListener('pointercancel', ()=>{ down = null; });
    canvas.addEventListener('pointermove', e=>{
      if(down && moved(e)) down = null;   // è una rotazione, anche se poi il puntatore torna dov'era partito
      if(hero || down || e.pointerType==='touch' || moveReq) return;
      moveReq = requestAnimationFrame(()=>{ moveReq = 0; const z = zoneAt(e); highlight(z); say(z); canvas.style.cursor = z ? 'pointer' : 'grab'; });
    });
    canvas.addEventListener('pointerleave', ()=>{ if(!hero){ highlight(null); say(null); } });

    let req = 0, gone = false;
    function draw(){ if(!req) req = requestAnimationFrame(()=>{ req = 0; if(floor) floor.visible = true; renderer.render(scene, camera); placeMark(); }); }
    function placeMark(){
      if(!opts.label) return;
      const p = fromRef(-1.02, DENT.y+DENT.ry, DENT.z).project(camera);
      mark.style.display = state.dent>0.3 && camera.position.x<-0.9 && Math.abs(p.x)<1 && Math.abs(p.y)<1 ? 'block' : 'none';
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
    canvas.addEventListener('webglcontextlost', e=>{ e.preventDefault(); if(gone) return; box.classList.add('failed'); box.classList.remove('ready'); host.classList.remove('has3d'); if(hero && box.isConnected && opts.onFail) opts.onFail(); });

    applyDent(); applyStucco(); applyCoat(); Object.keys(state.covers).forEach(cover); show();
    host.classList.add('has3d'); box.classList.add('ready'); size.observe(stage);
    if(opts.onReady) opts.onReady({paintable:paintMats.length>0});

    return {
      dent(){ applyDent(); applyStucco(); }, paint(){ applyPaint(); draw(); },
      stucco:applyStucco, coat:applyCoat, cover, clearCovers, show, home,
      flash(z){ highlight(z); clearTimeout(flashTimer); flashTimer = setTimeout(()=>highlight(null), 450); },
      dispose(){
        gone = true; cancelAnimationFrame(req); cancelAnimationFrame(moveReq); clearTimeout(flashTimer); size.disconnect(); controls.dispose();
        drop(hi); drop(stucco); drop(coatMesh); Object.values(covers).forEach(drop);
        owned.forEach(x=>x.dispose()); env.dispose(); if(floor){ floor.geometry.dispose(); floor.material.dispose(); } sun.dispose();
        renderer.dispose(); renderer.forceContextLoss();
      }
    };
  }

  LAB.viewer3d = { mount, classify, classifyByKind, nameOf, heroPart, heroName, heroList,disposeAll(){ Array.from(live).forEach(h=>h.unmount()); } };
})();
