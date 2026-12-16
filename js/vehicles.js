/* ===== REGISTRO VEICOLI =====
   Solo modelli reali, presenti nel repository e con licenza verificata. Come aggiungerne uno: README, "Aggiungere un veicolo".
   Campi: id, name, author, license, licenseUrl, source, modified, notes, version (cambiala quando cambia il file),
   sorgente: chunks + global (GLB in base64, funziona col doppio clic) oppure url (.glb, solo da http/https),
   facoltativi: rotationY (gradi), paintMaterials (nomi esatti dei materiali di carrozzeria), profile.
   Convenzione assi dopo la normalizzazione: +Z muso, +Y alto, -X fianco destro; ruote a y=0, centro in x=z=0.
   API: LAB.vehicles.{ list(), get(id), current(), select(id), defaultId, credit(v), materialKind(), normalize() } */
(function(){
  const LAB = window.LAB;
  const KEY = 'lab.vehicle';
  const LIST = [
    {id:'toyota-innova', name:'Toyota Innova Zenix 2023', author:'3DShowroom', license:'CC BY 4.0',
     licenseUrl:'https://creativecommons.org/licenses/by/4.0/',
     source:'https://sketchfab.com/3d-models/toyota-kijang-innova-zenix-2023-highpoly-c8e1bbc9292b4e198dba839c32f02fa9',
     modified:'alleggerito', version:'20261216.1',
     chunks:[1,2,3,4].map(i=>'js/vendor/innova-model-'+i+'.js'), global:'LAB_HOME_GLB', file:'models/innova.glb',
     paintMaterials:['Paint'], profile:'innova', notes:'Mesh unica: le parti si ricavano da materiale e posizione.'},
    {id:'audi-a3-sedan', name:"Audi A3 Sedan", author:"Nieve5677 (@niev)", license:'CC BY 4.0', licenseUrl:'https://creativecommons.org/licenses/by/4.0/', source:'https://sketchfab.com/3d-models/audi-a3-sedan-2630a39360fc411a850885ad4d4875f1', modified:'alleggerito', version:'20261216.1', chunks:['js/vendor/audi-a3-sedan-model-1.js','js/vendor/audi-a3-sedan-model-2.js'], global:'LAB_GLB_AUDI_A3_SEDAN', file:'models/audi-a3-sedan.glb'},
    {id:'black-car', name:"black Car", author:"neighbor (@kylekip)", license:'CC BY 4.0', licenseUrl:'https://creativecommons.org/licenses/by/4.0/', source:'https://sketchfab.com/3d-models/black-car-a3fa58f9e86d4cc68aab386f84238e68', modified:'alleggerito', version:'20261216.1', chunks:['js/vendor/black-car-model-1.js'], global:'LAB_GLB_BLACK_CAR', file:'models/black-car.glb', paintMaterials:["270"]},
    {id:'bmw-ix', name:"BMW iX", author:"Nieve5677 (@niev)", license:'CC BY 4.0', licenseUrl:'https://creativecommons.org/licenses/by/4.0/', source:'https://sketchfab.com/3d-models/bmw-ix-d1ec93fecd5643fea36e5c5f772e0382', modified:'alleggerito', version:'20261216.1', chunks:['js/vendor/bmw-ix-model-1.js','js/vendor/bmw-ix-model-2.js','js/vendor/bmw-ix-model-3.js'], global:'LAB_GLB_BMW_IX', file:'models/bmw-ix.glb', paintMaterials:["Kapot20011Mtl","Kapot11Mtl"]},
    {id:'bmw-m3-g80', name:"2021 BMW M3 G80", author:"twr422", license:'CC BY 4.0', licenseUrl:'https://creativecommons.org/licenses/by/4.0/', source:'https://sketchfab.com/3d-models/2021-bmw-m3-g80-f153f11578314facb9f03ff96b3eed7a', modified:'alleggerito', version:'20261216.1', chunks:['js/vendor/bmw-m3-g80-model-1.js'], global:'LAB_GLB_BMW_M3_G80', file:'models/bmw-m3-g80.glb', paintMaterials:["paint_shader_opaque"]},
    {id:'bugatti-veyron', name:"2011 Bugatti Veyron 16.4 Super Sport", author:"OUTPISTON", license:'CC BY-NC-SA 4.0', licenseUrl:'https://creativecommons.org/licenses/by-nc-sa/4.0/', source:'https://sketchfab.com/3d-models/2011-bugatti-veyron-164-super-sport-a05711401f484a749674c1314bf7ef20', modified:'alleggerito', version:'20261216.1', chunks:['js/vendor/bugatti-veyron-model-1.js','js/vendor/bugatti-veyron-model-2.js','js/vendor/bugatti-veyron-model-3.js'], global:'LAB_GLB_BUGATTI_VEYRON', file:'models/bugatti-veyron.glb'},
    {id:'citroen-c4-picasso', name:"Citroen C4 Picasso", author:"Nieve5677 (@niev)", license:'CC BY 4.0', licenseUrl:'https://creativecommons.org/licenses/by/4.0/', source:'https://sketchfab.com/3d-models/citroen-c4-picasso-2513579c85ab48e88dca71c8791d4fbe', modified:'alleggerito', version:'20261216.1', chunks:['js/vendor/citroen-c4-picasso-model-1.js','js/vendor/citroen-c4-picasso-model-2.js','js/vendor/citroen-c4-picasso-model-3.js','js/vendor/citroen-c4-picasso-model-4.js','js/vendor/citroen-c4-picasso-model-5.js'], global:'LAB_GLB_CITROEN_C4_PICASSO', file:'models/citroen-c4-picasso.glb'},
    {id:'citroen-ds5', name:"Citroen DS5", author:"Nieve5677 (@niev)", license:'CC BY 4.0', licenseUrl:'https://creativecommons.org/licenses/by/4.0/', source:'https://sketchfab.com/3d-models/citroen-ds5-5e7d4390514941b391ac8f92f1a1f22c', modified:'alleggerito', version:'20261216.1', chunks:['js/vendor/citroen-ds5-model-1.js','js/vendor/citroen-ds5-model-2.js'], global:'LAB_GLB_CITROEN_DS5', file:'models/citroen-ds5.glb', paintMaterials:["Material__carpai"]},
    {id:'ds9', name:"DS9", author:"Nieve5677 (@niev)", license:'CC BY 4.0', licenseUrl:'https://creativecommons.org/licenses/by/4.0/', source:'https://sketchfab.com/3d-models/ds9-51ce99c11b9e429c890490b9dcbe0ae8', modified:'alleggerito', version:'20261216.1', chunks:['js/vendor/ds9-model-1.js','js/vendor/ds9-model-2.js','js/vendor/ds9-model-3.js'], global:'LAB_GLB_DS9', file:'models/ds9.glb'},
    {id:'ferrari-458-italia', name:"Ferrari 458 Italia", author:"uliana (@uliana-)", license:'CC BY 4.0', licenseUrl:'https://creativecommons.org/licenses/by/4.0/', source:'https://sketchfab.com/3d-models/ferrari-458-italia-detailed-pbr-car-model-635c66af95794db0bf956e15f2eba29e', modified:'alleggerito', version:'20261216.1', chunks:['js/vendor/ferrari-458-italia-model-1.js','js/vendor/ferrari-458-italia-model-2.js','js/vendor/ferrari-458-italia-model-3.js','js/vendor/ferrari-458-italia-model-4.js','js/vendor/ferrari-458-italia-model-5.js','js/vendor/ferrari-458-italia-model-6.js'], global:'LAB_GLB_FERRARI_458_ITALIA', file:'models/ferrari-458-italia.glb', paintMaterials:["Rosso__natural_clearcoat"]},
    {id:'ferrari-849-testarossa', name:"Ferrari 849 Testarossa", author:"amogusstrikesback2", license:'CC BY 4.0', licenseUrl:'https://creativecommons.org/licenses/by/4.0/', source:'https://sketchfab.com/3d-models/ferrari-849-testarossa-9b641a6de3fb497c9d1dd862f3d8a36a', modified:'alleggerito', version:'20261216.1', chunks:['js/vendor/ferrari-849-testarossa-model-1.js','js/vendor/ferrari-849-testarossa-model-2.js'], global:'LAB_GLB_FERRARI_849_TESTAROSSA', file:'models/ferrari-849-testarossa.glb', paintMaterials:["carpaint.001"]},
    {id:'ford-ecosport', name:"Ford Ecosport", author:"Nieve5677 (@niev)", license:'CC BY 4.0', licenseUrl:'https://creativecommons.org/licenses/by/4.0/', source:'https://sketchfab.com/3d-models/ford-ecosport-a95d12ee662244f6b22b6175b69f4dad', modified:'alleggerito', version:'20261216.1', chunks:['js/vendor/ford-ecosport-model-1.js','js/vendor/ford-ecosport-model-2.js','js/vendor/ford-ecosport-model-3.js','js/vendor/ford-ecosport-model-4.js','js/vendor/ford-ecosport-model-5.js'], global:'LAB_GLB_FORD_ECOSPORT', file:'models/ford-ecosport.glb', paintMaterials:["NC03_01_Blend_Pintura_Principal"]},
    {id:'honda-accord', name:"Honda Accord", author:"Nieve5677 (@niev)", license:'CC BY 4.0', licenseUrl:'https://creativecommons.org/licenses/by/4.0/', source:'https://sketchfab.com/3d-models/honda-accord-692364ae409e4925b6a7bef535657b5c', modified:'alleggerito', version:'20261216.1', chunks:['js/vendor/honda-accord-model-1.js','js/vendor/honda-accord-model-2.js','js/vendor/honda-accord-model-3.js'], global:'LAB_GLB_HONDA_ACCORD', file:'models/honda-accord.glb'},
    {id:'honda-civic', name:"Honda Civic", author:"ItsDiyor", license:'CC BY 4.0', licenseUrl:'https://creativecommons.org/licenses/by/4.0/', source:'https://sketchfab.com/3d-models/honda-civic-81317a396a1947d48fa17d1c1cb20108', modified:'alleggerito', version:'20261216.1', chunks:['js/vendor/honda-civic-model-1.js','js/vendor/honda-civic-model-2.js','js/vendor/honda-civic-model-3.js'], global:'LAB_GLB_HONDA_CIVIC', file:'models/honda-civic.glb', paintMaterials:["cheqi"]},
    {id:'kuhl-gr-supra', name:"2024 KUHL GR Supra 90R GTWR Spec-D", author:"Ddiaz Design", license:'CC BY-NC-SA 4.0', licenseUrl:'https://creativecommons.org/licenses/by-nc-sa/4.0/', source:'https://sketchfab.com/3d-models/2024-kuhl-gr-supra-90r-gtwr-spec-d-92ecde576d5f4f5bbc680554cca88f43', modified:'alleggerito', version:'20261216.1', chunks:['js/vendor/kuhl-gr-supra-model-1.js','js/vendor/kuhl-gr-supra-model-2.js','js/vendor/kuhl-gr-supra-model-3.js'], global:'LAB_GLB_KUHL_GR_SUPRA', file:'models/kuhl-gr-supra.glb'},
    {id:'land-rover-evoque', name:"Land Rover Evoque", author:"Nieve5677 (@niev)", license:'CC BY 4.0', licenseUrl:'https://creativecommons.org/licenses/by/4.0/', source:'https://sketchfab.com/3d-models/land-rover-evoque-275420b3261146059de495a4fe8a7f24', modified:'alleggerito', version:'20261216.1', chunks:['js/vendor/land-rover-evoque-model-1.js','js/vendor/land-rover-evoque-model-2.js','js/vendor/land-rover-evoque-model-3.js','js/vendor/land-rover-evoque-model-4.js','js/vendor/land-rover-evoque-model-5.js','js/vendor/land-rover-evoque-model-6.js','js/vendor/land-rover-evoque-model-7.js'], global:'LAB_GLB_LAND_ROVER_EVOQUE', file:'models/land-rover-evoque.glb'},
    {id:'mercedes-eqs', name:"2021 Mercedes EQS 580 4Matic", author:"Ddiaz Design", license:'CC BY-NC-SA 4.0', licenseUrl:'https://creativecommons.org/licenses/by-nc-sa/4.0/', source:'https://sketchfab.com/3d-models/2021-mercedes-eqs-580-4matic-e4be2b610d4a4ff892958c51eab5a446', modified:'alleggerito', version:'20261216.1', chunks:['js/vendor/mercedes-eqs-model-1.js'], global:'LAB_GLB_MERCEDES_EQS', file:'models/mercedes-eqs.glb'},
    {id:'mercedes-s203-c32-amg', name:"Mercedes-Benz S203 C32 AMG (2002-2007)", author:"Merc_TV (@szymonpasterczyk)", license:'CC BY 4.0', licenseUrl:'https://creativecommons.org/licenses/by/4.0/', source:'https://sketchfab.com/3d-models/mercedes-benz-s203-c32-amg-2002-2007-fc4588525e4443e8b7696542085b5674', modified:'alleggerito', version:'20261216.1', chunks:['js/vendor/mercedes-s203-c32-amg-model-1.js','js/vendor/mercedes-s203-c32-amg-model-2.js','js/vendor/mercedes-s203-c32-amg-model-3.js'], global:'LAB_GLB_MERCEDES_S203_C32_AMG', file:'models/mercedes-s203-c32-amg.glb'},
    {id:'old-car-lowpoly', name:"Old car lowpoly", author:"mudroljub", license:'CC BY 4.0', licenseUrl:'https://creativecommons.org/licenses/by/4.0/', source:'https://sketchfab.com/3d-models/old-car-lowpoly-ee89d26293eb4468b4c206ea30389964', modified:'alleggerito', version:'20261216.1', chunks:['js/vendor/old-car-lowpoly-model-1.js'], global:'LAB_GLB_OLD_CAR_LOWPOLY', file:'models/old-car-lowpoly.glb'},
    {id:'pagani-huayra-bc', name:"Pagani Huayra BC", author:"amogusstrikesback2", license:'CC BY 4.0', licenseUrl:'https://creativecommons.org/licenses/by/4.0/', source:'https://sketchfab.com/3d-models/pagani-huayra-bc-116d88c232fc4069b60f2651181bb73b', modified:'alleggerito', version:'20261216.1', chunks:['js/vendor/pagani-huayra-bc-model-1.js','js/vendor/pagani-huayra-bc-model-2.js'], global:'LAB_GLB_PAGANI_HUAYRA_BC', file:'models/pagani-huayra-bc.glb', paintMaterials:["carpaint.001"]},
    {id:'seat-ateca', name:"2021 Seat Ateca", author:"Ddiaz Design", license:'CC BY-NC-SA 4.0', licenseUrl:'https://creativecommons.org/licenses/by-nc-sa/4.0/', source:'https://sketchfab.com/3d-models/2021-seat-ateca-7da10b07c48d4a5aa7d718e34688c711', modified:'alleggerito', version:'20261216.1', chunks:['js/vendor/seat-ateca-model-1.js','js/vendor/seat-ateca-model-2.js','js/vendor/seat-ateca-model-3.js','js/vendor/seat-ateca-model-4.js'], global:'LAB_GLB_SEAT_ATECA', file:'models/seat-ateca.glb', paintMaterials:["Chapa"]},
    {id:'sian', name:"Sián: Ultimate Hybrid Supercar", author:"zizian", license:'CC BY 4.0', licenseUrl:'https://creativecommons.org/licenses/by/4.0/', source:'https://sketchfab.com/3d-models/3d-model-sian-ultimate-hybrid-supercar-dcbd2abedc344f00a66250f14ba01900', modified:'alleggerito', version:'20261216.1', chunks:['js/vendor/sian-model-1.js','js/vendor/sian-model-2.js','js/vendor/sian-model-3.js','js/vendor/sian-model-4.js','js/vendor/sian-model-5.js','js/vendor/sian-model-6.js'], global:'LAB_GLB_SIAN', file:'models/sian.glb'},
    {id:'skoda-epiq', name:"2027 Skoda Epiq", author:"Ddiaz Design", license:'CC BY-NC-SA 4.0', licenseUrl:'https://creativecommons.org/licenses/by-nc-sa/4.0/', source:'https://sketchfab.com/3d-models/2027-skoda-epiq-624421a2319e4f249e4192aa9c0bc42b', modified:'alleggerito', version:'20261216.1', chunks:['js/vendor/skoda-epiq-model-1.js','js/vendor/skoda-epiq-model-2.js','js/vendor/skoda-epiq-model-3.js','js/vendor/skoda-epiq-model-4.js','js/vendor/skoda-epiq-model-5.js','js/vendor/skoda-epiq-model-6.js'], global:'LAB_GLB_SKODA_EPIQ', file:'models/skoda-epiq.glb'}
  ];

  /* ingombro di riferimento (metri): inquadrature, zone e ammaccatura sono tarate su queste misure */
  const REF = {length:4.7514, halfW:1.0446, height:1.754};

  /* prudente: nel dubbio non è carrozzeria, così vetri, gomme, luci e targhe non vengono mai colorati */
  const KINDS = [
    ['glass', /glass|window|windshield|windscreen|vetr|cristall|parabrezza|lunotto/],
    ['wheel', /tire|tyre|wheel|rubber|gomm|pneumatic|cerchi|(^|[^a-z])rims?([^a-z]|$)/],
    ['light', /(^|[^a-z])light|(head|tail|brake|fog)[ _-]?light|lamp|lens|faro|fari|fanal/],
    ['other', /plate|targa|chrome|cromo|plastic|trim|interior|interni|seat|sedil|logo|badge|mirror|grill|caliper|brake/],
    ['body', /paint|body|carrozz|vernice/]
  ];
  function materialKind(material, mesh, paintMaterials){
    if(paintMaterials && paintMaterials.includes(material)) return 'body';
    const s = ((material||'')+' '+(mesh||'')).toLowerCase(), hit = KINDS.find(k=>k[1].test(s)), kind = hit ? hit[0] : 'other';
    return paintMaterials && kind==='body' ? 'other' : kind;   // elenco esplicito: vale solo quello
  }

  /* box = ingombro {min:[x,y,z], max:[x,y,z]} del modello com'è nel file. Prima la correzione dichiarata, poi
     l'asse orizzontale lungo diventa Z. Il verso del muso non si può dedurre: se è dietro, rotationY:180.
     -> {rotationY (radianti), scale, position} */
  function normalize(box, rotationY){
    const turned = deg => {
      const a = deg*Math.PI/180, c = Math.cos(a), s = Math.sin(a), lo = [Infinity, box.min[1], Infinity], hi = [-Infinity, box.max[1], -Infinity];
      for(const x of [box.min[0], box.max[0]]) for(const z of [box.min[2], box.max[2]]){
        const px = x*c+z*s, pz = z*c-x*s;
        lo[0] = Math.min(lo[0], px); hi[0] = Math.max(hi[0], px); lo[2] = Math.min(lo[2], pz); hi[2] = Math.max(hi[2], pz);
      }
      return {lo, hi};
    };
    let deg = rotationY||0, b = turned(deg);
    if(b.hi[0]-b.lo[0] > (b.hi[2]-b.lo[2])*1.001){ deg += 90; b = turned(deg); }
    const length = b.hi[2]-b.lo[2], scale = length>0 ? REF.length/length : 1;
    return {rotationY:deg*Math.PI/180, scale, position:[-(b.lo[0]+b.hi[0])/2*scale, -b.lo[1]*scale, -(b.lo[2]+b.hi[2])/2*scale]};
  }

  const get = id => LIST.find(v=>v.id===id) || null;
  const defaultId = LIST[0].id;
  LAB.vehicles = {
    REF, defaultId, get, materialKind, normalize,
    list: ()=>LIST.slice(),
    current: ()=>get(LAB.store.get(KEY, defaultId)) || get(defaultId),
    select(id){ if(!get(id)) return false; LAB.store.set(KEY, id); return true; },
    credit: v => v.name+', modello 3D di '+v.author+' ('+v.license+')'+(v.modified ? ', '+v.modified : '')+'.'
  };
})();
