/* ===== MOTORE QUIZ (riutilizzabile da tutte le postazioni) =====
   Ogni postazione fornisce i propri dati con:
     LAB.quizData.<idPostazione> = { title, levels:[ {id, name, desc, stars, questions:[ {q, o:[a,b,c,d], a:indiceCorretta, e:spiegazione} ]} ] }
   Le risposte vengono rimescolate a ogni tentativo.
   LEZIONE: correzione immediata con spiegazione. VERIFICA: nessuna correzione fino alla fine, poi revisione. */
(function(){
  const LAB = window.LAB;
  LAB.quizData = LAB.quizData || {};

  const shuffle = a => { a = a.slice(); for(let i=a.length-1;i>0;i--){ const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; };
  const store = { get:k=>LAB.store.get(k,null), set:(k,v)=>LAB.store.set(k,v) };
  const LET = ['A','B','C','D'];

  LAB.mountQuiz = function(root, cfg){
    let alive = true, run = null;
    const bestKey = lv => LAB.key('lab.quiz.'+cfg.stationId+'.'+lv.id);
    const stName = (LAB.stations[cfg.stationId]||{}).short || 'QUESTA POSTAZIONE';

    /* livello imposto dal professore (null = tutti) */
    const only = ()=>{ const a = LAB.assignment(); return a && a.level!=null && cfg.levels[a.level] ? a.level : null; };

    function levels(){
      const mode = LAB.state.mode;
      let h = '<div class="quiz"><div class="qtitle"><h3>'+LAB.icon('quiz')+' '+(cfg.title||'QUIZ')+'</h3>'+
        '<span class="qmodebadge '+mode+'">'+(mode==='lezione'?'LEZIONE: CORREZIONE SUBITO':'VERIFICA: CORREZIONE ALLA FINE')+'</span></div>'+
        '<p style="margin:0 0 12px;font-size:18px">SCEGLI IL <span class="kb">LIVELLO</span>: 20 DOMANDE, 4 RISPOSTE, <span class="kr">UNA SOLA GIUSTA</span>. ATTENZIONE ALLE RISPOSTE SIMILI!</p>'+
        '<div class="qlevels">';
      cfg.levels.forEach((lv,i)=>{
        if(only()!=null && i!==only()) return;
        const b = store.get(bestKey(lv));
        h += '<button class="qcard l'+(i+1)+'" data-l="'+i+'"><span class="lv">LIVELLO '+(i+1)+'</span><span class="nm">'+lv.name+'</span>'+
          '<span class="st">'+[0,1,2,3,4].map(k=>LAB.icon('stella', k<=i?'full':'')).join('')+'</span>'+
          '<span class="ds">'+lv.desc+'</span>'+
          '<span class="best">'+(b!=null ? 'RECORD: '+b+'/'+lv.questions.length : 'NON ANCORA FATTO')+'</span></button>';
      });
      h += '</div></div>';
      root.innerHTML = h;
      const todo = only()!=null ? only() : Math.max(0, cfg.levels.findIndex(lv=>store.get(bestKey(lv))==null));
      const now = LAB.el('div');
      LAB.path.nowBox(now, 'Scegli un livello. Per completare la fase basta finirne uno (20 domande).', 'INIZIA IL LIVELLO '+(todo+1), ()=>start(todo));
      root.querySelector('.qtitle').after(now);
      root.querySelectorAll('.qcard').forEach(btn=>btn.onclick = ()=>start(parseInt(btn.dataset.l,10)));
      if(LAB.scrollToEl) LAB.scrollToEl(root.querySelector('.quiz'));
    }

    function start(li){
      const lv = cfg.levels[li];
      const qs = shuffle(lv.questions).map(q=>{
        const opts = shuffle(q.o.map((t,i)=>({t:t, ok:i===q.a})));
        return {q:q.q, e:q.e, opts:opts, pick:null};
      });
      LAB.coins.runReset();
      run = {li:li, lv:lv, qs:qs, i:0, done:false};
      question();
    }

    function dots(){
      const lez = LAB.state.mode==='lezione';
      return run.qs.map((q,k)=>{
        let c = '';
        if(k===run.i && !run.done) c = 'cur';
        else if(q.pick!=null) c = lez ? (q.opts[q.pick].ok?'ok':'ko') : 'sel';
        return '<i class="'+c+'"></i>';
      }).join('');
    }

    function question(){
      const lez = LAB.state.mode==='lezione', q = run.qs[run.i], answered = q.pick!=null;
      const n = run.qs.length, last = run.i===n-1;
      let h = '<div class="quiz"><div class="qtop"><span class="chipl" style="background:var(--g-viola)">LIVELLO '+(run.li+1)+': '+run.lv.name+'</span>'+
        '<div class="qdots">'+dots()+'</div><button class="btn" id="qexit">ESCI</button></div>'+
        '<div class="qbox"><div class="n">DOMANDA '+(run.i+1)+' DI '+n+'</div><div class="q">'+q.q+'</div></div><div class="qopts">';
      q.opts.forEach((o,k)=>{
        let cls = 'qopt';
        if(answered){
          if(lez){ if(o.ok) cls += ' right'; else if(k===q.pick) cls += ' wrong'; else cls += ' dim'; }
          else if(k===q.pick) cls += ' sel';
        }
        h += '<button class="'+cls+'" data-k="'+k+'" '+(answered&&lez?'disabled':'')+'><span class="lt">'+LET[k]+'</span><span>'+o.t+'</span></button>';
      });
      h += '</div>';
      if(answered && lez){
        const ok = q.opts[q.pick].ok;
        h += '<div class="qexp '+(ok?'ok':'ko')+'"><span class="ic">'+LAB.icon(ok?'ok':'err')+'</span><div><b class="'+(ok?'kg':'kr')+'">'+(ok?'ESATTO!':'NON PROPRIO.')+'</b> '+q.e+'</div></div>';
      }
      h += '<div class="qnav"><span class="qtodo">COSA FARE ORA: '+(answered ? (last?'premi FINE QUIZ':'premi AVANTI') : 'tocca una risposta')+'</span>'+
        (run.i>0 && !lez ? '<button class="btn" id="qprev">← INDIETRO</button>' : '')+
        (answered ? '<button class="btn '+(last?'green':'violet')+'" id="qnext">'+(last?'FINE QUIZ':'AVANTI →')+'</button>' :  '<button class="btn" disabled>SCEGLI UNA RISPOSTA</button>')+
        '</div></div>';
      root.innerHTML = h;
      root.querySelector('#qexit').onclick = levels;
      root.querySelectorAll('.qopt').forEach(b=>b.onclick = ()=>pick(parseInt(b.dataset.k,10)));
      const nx = root.querySelector('#qnext'); if(nx) nx.onclick = next;
      const pv = root.querySelector('#qprev'); if(pv) pv.onclick = ()=>{ run.i--; question(); };
      if(LAB.scrollToEl) LAB.scrollToEl(root.querySelector('.qtop'));
    }

    function pick(k){
      const q = run.qs[run.i], lez = LAB.state.mode==='lezione';
      if(q.pick!=null && lez) return;
      q.pick = k; if(lez){ LAB.coins.answer(cfg.stationId, q.q, q.opts[k].ok); } question();
    }
    function next(){
      if(run.i < run.qs.length-1){ run.i++; question(); }
      else finish();
    }

    function finish(){
      const unanswered = run.qs.filter(q=>q.pick==null).length;
      if(unanswered){
        const idx = run.qs.findIndex(q=>q.pick==null); run.i = idx; question(); return;
      }
      run.done = true;
      const n = run.qs.length, score = run.qs.filter(q=>q.opts[q.pick].ok).length;
      const prev = store.get(bestKey(run.lv)); const rec = prev==null || score>prev;
      if(rec) store.set(bestKey(run.lv), score);
      const coinHtml = LAB.coins.quizEnd(cfg.stationId, run.qs, rec, score);
      LAB.recordResult({station:cfg.stationId, kind:'quiz', level:run.li+1, score:score, of:n});
      const stars = score>=18?5:score>=15?4:score>=12?3:score>=9?2:score>=5?1:0;
      const msg = score>=18?['CAMPIONE DI '+stName+'!','kg']:score>=15?['OTTIMO LAVORO!','kg']:score>=12?['BRAVO, CI SEI QUASI','kb']:score>=9?['SUFFICIENTE: RIPASSA LA SCHEDA','kb']:['DA RIPETERE: RILEGGI LA SCHEDA TECNICA','kr'];
      let h = '<div class="quiz qres"><div class="success"><h2>'+LAB.path.successTitle(cfg.stationId,'QUIZ')+'</h2><div class="btns"></div></div>'+
        '<div class="qtitle"><h3>RISULTATO: LIVELLO '+(run.li+1)+' - '+run.lv.name+'</h3></div>'+
        '<div class="qbox"><div class="big">'+score+'/'+n+'</div>'+
        '<div class="stars">'+[0,1,2,3,4].map(k=>LAB.icon('stella', k<stars?'full':'')).join('')+'</div>'+
        '<h2 class="'+msg[1]+'" style="margin:6px 0">'+msg[0]+'</h2>'+(rec?'<div class="qmodebadge lezione" style="display:inline-block">NUOVO RECORD!</div>':'')+'</div>'+
        coinHtml+'<div class="qnav" style="justify-content:center"><button class="btn" id="qretry">↻ RIPROVA (RISPOSTE RIMESCOLATE)</button>'+
        (only()==null && run.li<cfg.levels.length-1?'<button class="btn" id="qnextlv">LIVELLO SUCCESSIVO →</button>':'')+
        '<button class="btn" id="qlist">TUTTI I LIVELLI</button></div>';
      const wrong = run.qs.filter(q=>!q.opts[q.pick].ok);
      h += '<h3 style="margin:16px 0 4px" class="'+(wrong.length?'kr':'kg')+'">'+(wrong.length?'REVISIONE DEGLI ERRORI ('+wrong.length+')':'NESSUN ERRORE: PERFETTO!')+'</h3><div class="qrev">';
      wrong.forEach(q=>{
        const ok = q.opts.find(o=>o.ok);
        h += '<div class="it"><b>'+q.q+'</b><div class="a"><span class="kr">LA TUA RISPOSTA:</span> '+q.opts[q.pick].t+'</div>'+
          '<div class="a"><span class="kg">RISPOSTA GIUSTA:</span> '+ok.t+'</div><div class="a"><span class="kb">PERCHÉ:</span> '+q.e+'</div></div>';
      });
      h += '</div></div>';
      root.innerHTML = h;
      LAB.path.successButtons(cfg.stationId).forEach(x=>{ const b = LAB.el('button','btn '+(x.cls||''), x.label); b.onclick = x.fn; root.querySelector('.success .btns').appendChild(b); });
      if(LAB.state.refreshNow) LAB.state.refreshNow();
      root.querySelector('#qretry').onclick = ()=>start(run.li);
      const nl = root.querySelector('#qnextlv'); if(nl) nl.onclick = ()=>start(run.li+1);
      root.querySelector('#qlist').onclick = levels;
      if(LAB.scrollToEl) LAB.scrollToEl(root.querySelector('.quiz'));
    }

    const onKey = e=>{
      if(!alive || !run || run.done || !root.querySelector('.qopts')) return;
      const k = 'abcd'.indexOf(e.key.toLowerCase());
      if(k>=0) pick(k);
      else if(e.key==='Enter'){ const nx = root.querySelector('#qnext'); if(nx) nx.click(); }
    };
    const onMode = ()=>{ if(alive){ run = null; levels(); } };
    document.addEventListener('keydown', onKey);
    LAB.on('mode', onMode);
    levels();
    return { active(){ return !!run && !run.done; }, unmount(){ alive = false; document.removeEventListener('keydown', onKey); LAB.off('mode', onMode); } };
  };
})();
