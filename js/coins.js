/* ===== MONETE (stile videogioco) =====
   - ESERCITAZIONE: ricompensa a fine prova. LEZIONE: non si perde mai nulla. VERIFICA: ogni errore costa monete.
   - QUIZ: LEZIONE +1 per risposta giusta (solo la prima volta per domanda); VERIFICA +2 giuste (prima volta), -1 per ogni sbagliata.
   - BONUS di livello solo quando si batte il proprio record. Il totale non scende mai sotto zero.
   Salvataggio nel browser (localStorage), se disponibile. */
(function(){
  const LAB = window.LAB;
  const KT = LAB.key('lab.coins.total'), KQ = LAB.key('lab.coins.q');
  const mem = {total:0, q:{}, run:0};
  const store = LAB.store;
  mem.total = Math.max(0, parseInt(store.get(KT, 0),10) || 0);
  mem.q = store.get(KQ, {}) || {};

  const C = LAB.coins = {
    total(){ return mem.total; },
    add(n){
      const before = mem.total; mem.total = Math.max(0, mem.total + n); store.set(KT, mem.total);
      LAB.emit('coins', mem.total - before); return mem.total - before;
    },
    runReset(){ mem.run = 0; },
    seen(key){ return !!mem.q[key]; },
    mark(key){ mem.q[key] = 1; store.set(KQ, mem.q); },
    reset(){ mem.total = 0; mem.q = {}; store.set(KT,0); store.set(KQ,{}); LAB.emit('coins',0); },
    box(real, lines){
      const cls = real>0 ? 'kg' : real<0 ? 'kr' : 'kb';
      return '<div class="coinbox"><div class="cbig '+cls+'">'+LAB.icon('moneta')+' '+(real>0?'+':'')+real+' MONETE</div>'+
        '<ul>'+lines.map(l=>'<li>'+l+'</li>').join('')+'</ul><div class="ctot">TOTALE: '+LAB.icon('moneta')+' '+mem.total+'</div></div>';
    },
    /* esercitazione: errs = numero di errori della prova, sid = postazione.
       Il premio base e il bonus "nessun errore" si prendono una sola volta per postazione e modalità
       (ripetere la prova allena ma non fa guadagnare monete all'infinito). */
    exercise(errs, sid){
      const ver = LAB.state.mode==='verifica', m = ver?'v':'l', lines = [];
      const kBase = 'ex|'+sid+'|'+m, kBonus = 'exb|'+sid+'|'+m;
      let g = 0;
      if(!C.seen(kBase)){
        C.mark(kBase);
        if(ver){
          g += 50; lines.push('PROVA COMPLETATA IN VERIFICA: +50');
          if(errs){ const loss = Math.min(25, 5*errs); g -= loss; lines.push(errs+(errs===1?' ERRORE':' ERRORI')+' × 5 (MAX 25): -'+loss); }
        } else { g += 30; lines.push('PROVA COMPLETATA: +30'); }
      } else lines.push('PREMIO DI BASE GIÀ RISCOSSO PER QUESTA PROVA: RIPETERE ALLENA, MA NON DÀ ALTRE MONETE');
      if(errs===0){
        if(!C.seen(kBonus)){ C.mark(kBonus); const b = ver?30:20; g += b; lines.push('NESSUN ERRORE (PRIMA VOLTA): +'+b); }
      } else if(!ver) lines.push('IN LEZIONE GLI ERRORI NON COSTANO MONETE');
      const real = g ? C.add(g) : 0;
      return C.box(real, lines);
    },
    /* quiz: chiamato a fine livello. In LEZIONE le monete per risposta sono già date (answer) */
    quizEnd(sid, qs, rec, score){
      const ver = LAB.state.mode==='verifica', n = qs.length, lines = []; let g = 0;
      if(ver){
        let right = 0, wrong = 0;
        qs.forEach(q=>{
          const ok = q.opts[q.pick].ok, key = sid+'|v|'+q.q;
          if(ok){ if(!C.seen(key)){ C.mark(key); right++; } } else wrong++;
        });
        if(right){ g += 2*right; lines.push(right+' RISPOSTE GIUSTE NUOVE × 2: +'+(2*right)); }
        if(wrong){ g -= wrong; lines.push(wrong+' RISPOSTE SBAGLIATE × 1: -'+wrong); }
        const bonus = rec ? (score===n ? 20 : score>=n*0.8 ? 10 : 0) : 0;
        if(bonus){ g += bonus; lines.push('BONUS RECORD DI LIVELLO: +'+bonus); }
      } else {
        const bonus = rec ? (score===n ? 10 : score>=n*0.8 ? 5 : 0) : 0;
        if(bonus){ g += bonus; lines.push('BONUS RECORD DI LIVELLO: +'+bonus); }
        if(mem.run){ lines.unshift(mem.run+' RISPOSTE GIUSTE NUOVE × 1 (GIÀ ACCREDITATE): +'+mem.run); }
      }
      const runPaid = (!ver) ? mem.run : 0; mem.run = 0;
      const real = (g ? C.add(g) : 0) + runPaid;
      if(!lines.length) lines.push('NESSUNA NUOVA MONETA IN QUESTO TENTATIVO');
      return C.box(real, lines);
    },
    /* LEZIONE: +1 subito alla prima risposta giusta di una domanda */
    answer(sid, qtext, ok){
      if(!ok || LAB.state.mode!=='lezione') return 0;
      const key = sid+'|l|'+qtext; if(C.seen(key)) return 0;
      C.mark(key); mem.run++; return C.add(1);
    }
  };
})();
