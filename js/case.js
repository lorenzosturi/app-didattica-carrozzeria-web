/* ===== TESTI IN FORMA NORMALE =====
   I contenuti didattici sono scritti in MAIUSCOLO nel codice: qui si convertono solo a schermo, senza toccare
   dati, risultati e CSV. Il pulsante "Aa" (body.caps) li rimette tutti maiuscoli.
   shortcut: sigle e nomi propri sono in elenco (KEEP); una sigla nuova va aggiunta qui. */
(function(){
  const LAB = window.LAB;
  const KEEP = ['DPI','PDR','FFP2','FFP3','FFP','CFP','ENAIP','UV','LED','CSV','HVLP','ABS','IVA','OK','LIM','2K','3D','2D','CC BY',
    'Magenta','Mustang','Würth','Academy','Car Concept','Darmstadt Graphics Group','Eric Chadwick','Ballsystem'];
  const keepRe = new RegExp('(?<![\\p{L}\\d])('+KEEP.join('|')+'|P\\d+)(?![\\p{L}\\d])','giu');
  const canon = m => KEEP.find(k=>k.toLowerCase()===m.toLowerCase()) || m.toUpperCase();   // P80, P400…

  LAB.sentence = function(s, start){
    if(/\p{Ll}/u.test(s) || !/\p{Lu}/u.test(s)) return s;                     // già scritto normalmente
    let out = s.toLocaleLowerCase('it').replace(/([.!?▸•]\s+)(\p{Ll})/gu, (m,a,b)=>a+b.toLocaleUpperCase('it'));
    if(start) out = out.replace(/\p{L}/u, c=>c.toLocaleUpperCase('it'));
    out = out.replace(keepRe, canon);
    const who = LAB.student;                                                  // il nome resta come scritto
    if(who){ const i = out.toLowerCase().indexOf(who.toLowerCase()); if(i>=0) out = out.slice(0,i)+who+out.slice(i+who.length); }
    return out;
  };

  /* true se il testo apre una frase: le parole evidenziate (LAB.B/R/G) restano dentro la frase */
  function atStart(n){
    for(let x=n; x; x=x.parentNode){
      for(let p=x.previousSibling; p; p=p.previousSibling){
        if(p.nodeName==='BR') return true;
        const t = p.textContent.trim(); if(t) return /[.!?…▸•]$/.test(t);
      }
      const up = x.parentNode;
      if(!up || !(/^(B|A)$/.test(up.nodeName) || /\bk[brg]\b/.test(up.className))) return true;
    }
    return true;
  }
  function fix(t){
    const p = t.parentNode;
    if(!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName) || p.namespaceURI==='http://www.w3.org/2000/svg') return;
    const v = LAB.sentence(t.nodeValue, atStart(t));
    if(v!==t.nodeValue) t.nodeValue = v;
  }
  function walk(node){
    if(node.nodeType===3) return fix(node);
    if(node.nodeType===1) Array.from(node.childNodes).forEach(walk);
  }

  if(typeof MutationObserver!=='undefined' && typeof document!=='undefined'){
    new MutationObserver(list=>list.forEach(m=> m.type==='characterData' ? fix(m.target) : m.addedNodes.forEach(walk)))
      .observe(document.body, {childList:true, subtree:true, characterData:true});
    walk(document.body);
  }
})();
