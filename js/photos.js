/* ===== FOTO REALI DEL LABORATORIO =====
   Dati immagine in js/photos-1..4.js, caricati solo quando servono (peso iniziale invariato). */
(function(){
  const LAB = window.LAB; LAB.photos = LAB.photos || {};
  const CHUNK = {
    'porta':1,'porta-sfondo':1,'porta-anta':1,'interno':1,'banco-alto':1,
    'carrello':2,'cassetti-cacciaviti':2,'cassetti-chiavi':2,'martelli-tassi':2,'armadio-lattoneria':2,'tiro-lamiera':2,
    'levigatrice':3,'levigatrice-lato':3,'disco-abrasivo':3,'armadio-stucco':3,'detailing':3,
    'banco-morse':4,'armadio-vernici':4,'pistola':4
  };
  const loading = {};
  LAB.photoChunk = id => CHUNK[id] || 0;
  LAB.loadPhoto = function(id, done){
    if(LAB.photos[id]){ done(LAB.photos[id]); return; }
    const n = CHUNK[id]; if(!n){ done(null); return; }
    (loading[n] = loading[n] || []).push([id,done]);
    if(loading[n].length > 1) return;
    const s = document.createElement('script'); s.src = 'js/photos-'+n+'.js?v=20261214.8';
    s.onload = s.onerror = ()=>{ const q = loading[n]; delete loading[n]; q.forEach(([k,cb])=>cb(LAB.photos[k]||null)); };
    document.head.appendChild(s);
  };
  LAB.setPhoto = function(img, id){ LAB.loadPhoto(id, src=>{ if(src && img.isConnected) img.src = src; }); };
  LAB.photoFigure = function(id, caption, cls){
    const fig = LAB.el('figure','labphoto '+(cls||''));
    const img = document.createElement('img'); img.alt = caption; img.loading = 'lazy'; img.decoding = 'async';
    fig.appendChild(img); fig.appendChild(LAB.el('figcaption','',caption));
    LAB.setPhoto(img, id); return fig;
  };
})();
