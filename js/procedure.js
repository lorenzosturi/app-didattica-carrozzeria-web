/* ===== MOTORE "PROVA TECNICA" A FASI (riutilizzabile) =====
   Usato da Smontaggio, Lattoneria, Levabolli e Verniciatura. La scena è la Toyota Innova 3D, con la portiera e l'ammaccatura.
   cfg = { id, tools:{id:{l,sub}}, dpi:[...], pen:{}, steps:[ ... ], doneTitle, doneText }
   step di tipo 'zone':   { t, txt, tips, kind:'zone', zone:'dentArea'|'dentLow'|'door', ok:['toolId'], wrong:{toolId:'msg'}, wrongDefault, okMsg, fx:{dent,stucco,coat}, dpi:[...] }
   step di tipo 'choice': { t, txt, tips, kind:'choice', q:'domanda', opts:[{t, ok:true|false, msg}], okMsg, dpi:[...] }                  */
(function(){
  const LAB = window.LAB, B = LAB.B, R = LAB.R, G = LAB.G;
  const shuffle = a => { a = a.slice(); for(let i=a.length-1;i>0;i--){ const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; };

  LAB.mountProcedure = function(root, cfg){
    const SID = cfg.id, ST = {phase:0, tool:null, alive:true, fx:{}};
    const steps = cfg.steps.map(s=> s.kind==='choice' ? Object.assign({}, s, {opts:shuffle(s.opts)}) : s);
    const PEN = Object.assign({DPI:5, ORDINE:8, ATTREZZO:6, SCELTA:6}, cfg.pen||{});
    root.innerHTML = '<div class="ex"><div class="card"><h3>PASSI</h3><ul class="steps" id="steps"></ul></div>'+
      '<div><div id="guide"></div><div class="stagebox">'+
      '<div class="hud"><div class="pill" id="zname">TOCCA UNA PARTE DELLA PORTIERA</div></div></div><div id="spray"></div><div class="fb" id="fb" role="status" aria-live="polite"></div></div>'+
      '<div class="card pal" id="pal"></div></div>';
    const $ = s => root.querySelector(s);
    const fbEl = $('#fb');
    /* veicolo 3D: le zone sono le stesse della foto, quindi la logica delle fasi non cambia */
    const usesDent = steps.some(s=>/^dent/.test(s.zone||''));
    const zones = ['door'].concat(cfg.zones||[], usesDent ? ['dentArea','dentLow'] : []);
    const v3 = LAB.viewer3d.mount($('.stagebox'), {zones, dent:SID!=='verniciatura', label:SID!=='verniciatura'?'AMMACCATURA':'', onPick:z=>clickZone(z),
      onHover:n=>{ $('#zname').textContent = n || 'TOCCA UNA PARTE DELLA PORTIERA'; },
      onFail:()=>{ $('.stagebox').innerHTML = '<p class="notice">Modello 3D non disponibile su questo dispositivo: scegli la parte dall\'elenco.</p><div class="v3d-parts">'+
        zones.map(z=>'<button type="button" data-zone="'+z+'">'+LAB.viewer3d.nameOf(z)+'</button>').join('')+'</div>';
        $('.stagebox').querySelectorAll('[data-zone]').forEach(b=>b.onclick=()=>clickZone(b.dataset.zone)); }});
    const fb = (type, html) => { fbEl.className = 'fb '+type; fbEl.innerHTML = '<div class="ico">'+LAB.icon(type==='err'?'err':type==='ok'?'ok':'info')+'</div><div>'+html+'</div>'; };
    const err = (code, title, msg, key) => { LAB.logError({station:SID, code:code, title:title, msg:msg, penalty:PEN[code]||5, key:key||(code+':'+ST.phase)}); fb('err','<b class="kr">'+title+'</b><br>'+msg); };

    function applyFx(fx){
      if(!fx) return;
      if(fx.dent!=null) v3.dent(fx.dent);
      if(fx.stucco!=null) v3.stucco(fx.stucco);
      if(fx.coat) v3.coat(fx.coat);
      if(fx.flash) v3.flash(fx.flash);
    }

    /* ---- DPI ---- */
    const reqDpi = () => (steps[Math.min(ST.phase,steps.length-1)].dpi) || cfg.dpi;
    function dpiGate(){
      const c = LAB.checkDpi(reqDpi()); if(c.ok) return true;
      const lines = c.missing.map(id=>{ const d = LAB.dpiById(id); return '• '+B(d.label)+': '+d.why; });
      if(c.missing.includes('carboni') && LAB.state.dpi.has('ffp')) lines.push(R('LA FFP FERMA LA POLVERE, NON I VAPORI DEI SOLVENTI: SERVE IL FILTRO A CARBONI ATTIVI'));
      err('DPI','DPI MANCANTI: NON PUOI INIZIARE', lines.join('<br>'), 'dpi:'+ST.phase+':'+c.missing.join(','));
      return false;
    }
    const refresh = () => LAB.setNeeded(ST.phase>=steps.length ? [] : reqDpi());

    /* ---- logica ---- */
    function next(msg){
      ST.phase++; ST.tool = null; refresh(); renderAll();
      fb('ok', msg);
      if(ST.phase>=steps.length) finish();
    }
    function clickZone(z){
      if(ST.phase>=steps.length) return;
      if(!dpiGate()) return;
      const s = steps[ST.phase];
      if(s.kind==='choice'){ fb('info','RISPONDI ALLA DOMANDA NELL\'ELENCO QUI SOPRA, POI PROSEGUI.'); return; }
      if(!ST.tool){ fb('info','SCEGLI PRIMA UN '+B('ATTREZZO')+' NELL\'ELENCO.'); return; }
      if(z!==s.zone){
        const later = steps.findIndex((x,i)=>i>ST.phase && x.kind==='zone' && x.zone===z);
        if(later>=0) err('ORDINE','ORDINE ERRATO','SEGUI LA SEQUENZA: ADESSO TOCCA A '+B(s.t)+'. '+R('NON SALTARE PASSI')+'.','ord:'+z+':'+ST.phase);
        else fb('info','QUESTA PARTE NON SERVE ORA: ADESSO TOCCA A '+B(s.t)+'.');
        return;
      }
      if(!s.ok.includes(ST.tool)){
        err('ATTREZZO','ATTREZZO NON ADATTO: '+cfg.tools[ST.tool].l, (s.wrong&&s.wrong[ST.tool]) || s.wrongDefault || ('PER QUESTO PASSO SERVE: '+B(s.ok.map(k=>cfg.tools[k].l).join(' / ')))+'.', 'att:'+ST.phase+':'+ST.tool);
        return;
      }
      if(s.spray){ fb('info','SPRUZZA TRASCINANDO SUL '+B('PANNELLO')+' QUI SOTTO.'); LAB.scrollToEl($('#spray')); return; }
      applyFx(Object.assign({flash:z}, s.fx||{}));
      next(s.okMsg || ('BENE: PASSO '+B(s.t)+' COMPLETATO.'));
    }
    function choose(k){
      if(ST.phase>=steps.length) return;
      const s = steps[ST.phase]; if(s.kind!=='choice') return;
      if(!dpiGate()) return;
      const o = s.opts[k];
      if(o.ok){ applyFx(s.fx); next(s.okMsg || ('ESATTO: '+(o.msg||''))); }
      else err('SCELTA','SCELTA ERRATA', o.msg || 'NON È LA SCELTA GIUSTA PER QUESTO PASSO.', 'sc:'+ST.phase+':'+k);
    }

    /* ---- UI ---- */
    function renderSteps(){
      const ver = LAB.state.mode==='verifica';
      $('#steps').innerHTML = steps.map((p,i)=>{
        const cls = i<ST.phase ? 'done' : i===ST.phase ? 'cur' : '';
        const name = (!ver || i<ST.phase) ? p.t : (i===ST.phase ? 'PASSO IN CORSO' : '???');
        return '<li class="'+cls+'"><span class="b">'+(i<ST.phase?'✓':(i+1))+'</span><span>'+name+'</span></li>';
      }).join('');
    }
    function renderGuide(){
      if(LAB.state.mode!=='lezione'){ $('#guide').innerHTML = '<div class="guide exam"><h4>MODALITÀ VERIFICA</h4><p>NESSUN SUGGERIMENTO: SCEGLI TU DPI, ATTREZZI E SEQUENZA. OGNI ERRORE TOGLIE PUNTI.</p></div>'; return; }
      if(ST.phase>=steps.length){ $('#guide').innerHTML = ''; return; }
      const p = steps[ST.phase], req = reqDpi();
      $('#guide').innerHTML = '<div class="guide"><h4>PASSO '+(ST.phase+1)+' DI '+steps.length+': '+p.t+'</h4><p>'+p.txt+'</p>'+(p.tips&&p.tips.length?'<p>'+p.tips.map(x=>'▸ '+x).join('<br>')+'</p>':'')+
        '<div class="chips">'+req.map(id=>{ const d = LAB.dpiById(id), ok = LAB.state.dpi.has(id); return '<span class="chip '+(ok?'ok':'ko')+'">'+(ok?'✔ ':'✖ ')+d.label+'</span>'; }).join('')+'</div></div>';
    }
    function renderPal(){
      let h = '<h3>ATTREZZI</h3><div class="row">'+Object.keys(cfg.tools).map(k=>'<button class="tbtn full'+(ST.tool===k?' on':'')+'" data-a="tool:'+k+'">'+cfg.tools[k].l+'<small style="display:block;font-size:11px">'+cfg.tools[k].sub+'</small></button>').join('')+'</div>';
      const s = steps[ST.phase];
      if(s && s.kind==='choice'){
        h += '<h5>DOMANDA</h5><p style="margin:2px 0 6px;font-size:15px">'+s.q+'</p><div class="row">'+s.opts.map((o,k)=>'<button class="tbtn full optbtn" data-a="opt:'+k+'">'+o.t+'</button>').join('')+'</div>';
      }
      h += '<div class="row" style="margin-top:6px"><button class="tbtn full" data-a="reset">RICOMINCIA</button></div>';
      $('#pal').innerHTML = h; LAB.toolPics($('#pal'), SID);
    }
    const renderAll = () => { renderGuide(); renderSteps(); renderPal(); renderSpray(); };
    /* passi "spray": la mano si dà sul pannello, col gesto (js/spray.js) */
    let spray = null;
    function renderSpray(){
      const s = steps[ST.phase], on = !!(s && s.spray && ST.tool==='pistola');
      if(spray && spray.phase===ST.phase && on) return;
      if(spray){ spray.unmount(); spray = null; }
      if(!on) return;
      const phase = ST.phase;
      spray = LAB.spray.mount($('#spray'), {coat:s.spray, color:(LAB.store.get('lab.paint', null)||{}).color,
        canStart:dpiGate,
        onResult:r=>{
          if(r.ok){ applyFx(s.fx); next((s.okMsg||'MANO COMPLETATA.')+' '+r.text); }
          else err(r.code, r.title, r.text, r.code+':'+phase);
        }});
      spray.phase = phase;
      LAB.scrollToEl($('#spray'));
    }

    function finish(){
      const errs = LAB.runErrors(SID), v = LAB.state.mode==='verifica', sc = LAB.score(SID);
      const by = {}; errs.forEach(e=>{ by[e.title] = (by[e.title]||0)+1; });
      const rows = Object.keys(by).map(t=>'<li>'+t+' × '+by[t]+'</li>').join('');
      let h;
      if(v){
        const g = sc>=90?['OTTIMO','kg']:sc>=75?['BUONO','kb']:sc>=60?['SUFFICIENTE','kb']:['DA RIPETERE','kr'];
        h = '<h2>VERIFICA CONCLUSA</h2><div class="big '+g[1]+'">'+sc+'/100</div><h2 class="'+g[1]+'">'+g[0]+'</h2>'+(errs.length?'<p>ERRORI REGISTRATI: '+errs.length+'</p><ul>'+rows+'</ul>':'<p class="kg">NESSUN ERRORE!</p>');
      } else {
        h = '<h2 class="kg">'+cfg.doneTitle+'</h2><p>'+cfg.doneText+'</p>'+(errs.length?'<p>ERRORI FATTI DURANTE LA LEZIONE: '+errs.length+' (NESSUNA PENALITÀ).</p><ul>'+rows+'</ul>':'<p class="kg">NESSUN ERRORE!</p>');
      }
      LAB.recordResult({station:SID, kind:'esercitazione', score:v?sc:'', errors:errs.length});
      h += LAB.coins.exercise(errs.length, SID);
      LAB.path.completeExercise(SID, h);
    }

    root.addEventListener('click', e=>{
      const b = e.target.closest('[data-a]'); if(!b) return; const a = b.dataset.a;
      if(a.startsWith('tool:')){ ST.tool = a.slice(5); renderPal(); const s = steps[ST.phase];
        fb('info','ATTREZZO: '+B(cfg.tools[ST.tool].l)+'. '+(s&&s.spray&&ST.tool==='pistola' ? 'ORA SPRUZZA SUL PANNELLO.' : 'ORA TOCCA LA PORTIERA.')); renderSpray(); }
      else if(a.startsWith('opt:')) choose(parseInt(a.slice(4),10));
      else if(a==='reset') LAB.emit('restart');
    });
    const onDpi = ()=>renderGuide();
    LAB.on('dpi', onDpi);
    fb('info','BENVENUTO ALLA PROVA TECNICA. INDOSSA I '+B('DPI')+' E SEGUI I PASSI.');
    refresh(); renderAll();
    return { unmount(){ ST.alive = false; if(spray) spray.unmount(); v3.unmount(); LAB.off('dpi', onDpi); LAB.setNeeded([]); } };
  };
})();
