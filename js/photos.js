/* ===== FOTO REALI DEL LABORATORIO =====
   Dati immagine in js/photos-1..4.js, caricati solo quando servono (peso iniziale invariato). */
(function(){
  const LAB = window.LAB; LAB.photos = LAB.photos || {};
  const VERSION = '20261215.1';
  const CHUNK = {
    'porta':1,'porta-sfondo':1,'porta-anta':1,'interno':1,'banco-alto':1,
    'carrello':2,'cassetti-cacciaviti':2,'cassetti-chiavi':2,'martelli-tassi':2,'armadio-lattoneria':2,'tiro-lamiera':2,
    'levigatrice':3,'levigatrice-lato':3,'disco-abrasivo':3,'armadio-stucco':3,'detailing':3,
    'banco-morse':4,'armadio-vernici':4,'pistola':4
  };
  const loading = {};
  const valid = src => typeof src === 'string' && src.indexOf('data:image/') === 0;
  LAB.photoChunk = id => CHUNK[id] || 0;
  LAB.loadPhoto = function(id, done){
    if(valid(LAB.photos[id])){ done(LAB.photos[id]); return; }
    const n = CHUNK[id]; if(!n){ done(null); return; }
    (loading[n] = loading[n] || []).push([id,done]);
    if(loading[n].length > 1) return;
    let attempt = 0;
    const finish = ()=>{
      const q = loading[n] || []; delete loading[n];
      q.forEach(([k,cb])=>cb(valid(LAB.photos[k]) ? LAB.photos[k] : null));
    };
    const loadChunk = ()=>{
      attempt++;
      const s = document.createElement('script');
      s.src = 'js/photos-'+n+'.js?v='+VERSION+(attempt > 1 ? '&retry='+attempt : '');
      s.onload = ()=>{
        if(valid(LAB.photos[id]) || attempt >= 2) finish(); else loadChunk();
      };
      s.onerror = ()=>{ if(attempt < 2) loadChunk(); else finish(); };
      document.head.appendChild(s);
    };
    loadChunk();
  };
  LAB.setPhoto = function(img, id){
    if(!img) return;
    img.dataset.photo = id;
    img.classList.add('photo-loading');
    img.classList.remove('photo-ready','photo-failed');
    const previousLoad = img.onload, previousError = img.onerror;
    img.onload = function(ev){
      img.classList.remove('photo-loading','photo-failed');
      img.classList.add('photo-ready');
      const fig = img.closest && img.closest('.labphoto');
      if(fig) fig.classList.remove('photo-failed');
      if(previousLoad) previousLoad.call(img, ev);
    };
    img.onerror = function(ev){
      img.classList.remove('photo-loading','photo-ready');
      img.classList.add('photo-failed');
      img.removeAttribute('src');
      img.alt = '';
      const fig = img.closest && img.closest('.labphoto');
      if(fig) fig.classList.add('photo-failed');
      if(previousError) previousError.call(img, ev);
    };
    LAB.loadPhoto(id, src=>{
      /* Non controllare isConnected: figure e miniature vengono create fuori dal DOM e
         inserite subito dopo. Se il pacchetto e' gia' in memoria, la callback e'
         sincrona e il vecchio controllo scartava definitivamente la foto. */
      if(valid(src)){
        if(img.src !== src) img.src = src;
        else if(img.complete && img.naturalWidth) img.onload();
      }else{
        img.onerror();
      }
    });
  };
  LAB.photoFigure = function(id, caption, cls){
    const fig = LAB.el('figure','labphoto '+(cls||''));
    fig.setAttribute('role','img');
    fig.setAttribute('aria-label',caption);
    const img = document.createElement('img');
    /* La didascalia descrive gia' la foto: alt vuoto evita testo rotto visibile
       durante il caricamento o in caso di errore. */
    img.alt = ''; img.setAttribute('aria-hidden','true');
    img.loading = 'eager'; img.decoding = 'async';
    fig.appendChild(img); fig.appendChild(LAB.el('figcaption','',caption));
    LAB.setPhoto(img, id); return fig;
  };
})();
