/* ===== MOTORE "PROVA TECNICA" A FASI (riutilizzabile) =====
   Usato da Lattoneria e Verniciatura. La scena è la fiancata della Mustang rossa (foto), con la portiera e l'ammaccatura.
   cfg = { id, tools:{id:{l,sub}}, dpi:[...], pen:{}, steps:[ ... ], doneTitle, doneText }
   step di tipo 'zone':   { t, txt, tips, kind:'zone', zone:'dentArea'|'dentLow'|'door', ok:['toolId'], wrong:{toolId:'msg'}, wrongDefault, okMsg, fx:{dent,stucco,coat}, dpi:[...] }
   step di tipo 'choice': { t, txt, tips, kind:'choice', q:'domanda', opts:[{t, ok:true|false, msg}], okMsg, dpi:[...] }                  */
(function(){
  const LAB = window.LAB, B = LAB.B, R = LAB.R, G = LAB.G, NS = 'http://www.w3.org/2000/svg';
  const shuffle = a => { a = a.slice(); for(let i=a.length-1;i>0;i--){ const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; };
  const DOOR = '543,716 947,783 933,1107 537,951';

  LAB.mountProcedure = function(root, cfg){
    const SID = cfg.id, ST = {phase:0, tool:null, alive:true, fx:{}};
    const steps = cfg.steps.map(s=> s.kind==='choice' ? Object.assign({}, s, {opts:shuffle(s.opts)}) : s);
    const PEN = Object.assign({DPI:5, ORDINE:8, ATTREZZO:6, SCELTA:6}, cfg.pen||{});
    root.innerHTML = '<div class="ex"><div class="card"><h3>FASI</h3><ul class="steps" id="steps"></ul></div>'+
      '<div><div id="guide"></div><div class="stagebox photo"><svg id="scene" viewBox="60 380 1440 1080" style="display:block;width:100%;height:auto;background:#222"></svg>'+
      '<div class="hud"><div class="pill" id="zname">PASSA SU UNA PARTE DELLA PORTIERA</div></div></div><div class="fb" id="fb" role="status" aria-live="polite"></div></div>'+
      '<div class="card pal" id="pal"></div></div>';
    const $ = s => root.querySelector(s);
    const svgEl = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); Object.keys(attrs||{}).forEach(k=>e.setAttribute(k, attrs[k])); if(parent) parent.appendChild(e); return e; };
    const fbEl = $('#fb');
    /* veicolo 3D: le zone sono le stesse della foto, quindi la logica delle fasi non cambia */
    const usesDent = steps.some(s=>/^dent/.test(s.zone||''));
    const zones = ['door'].concat(cfg.zones||[], usesDent ? ['dentArea','dentLow'] : []);
    const v3 = LAB.viewer3d.mount($('.stagebox'), {zones, dent:SID!=='verniciatura', label:SID!=='verniciatura'?'AMMACCATURA':'', onPick:z=>clickZone(z)});
    const fb = (type, html) => { fbEl.className = 'fb '+type; fbEl.innerHTML = '<div class="ico">'+LAB.icon(type==='err'?'err':type==='ok'?'ok':'info')+'</div><div>'+html+'</div>'; };
    const err = (code, title, msg, key) => { LAB.logError({station:SID, code:code, title:title, msg:msg, penalty:PEN[code]||5, key:key||(code+':'+ST.phase)}); fb('err','<b class="kr">'+title+'</b><br>'+msg); };

    /* ---- scena ---- */
    const S = $('#scene'), Z = {};
    const defs = svgEl('defs',{},S);
    svgEl('image',{href:'img/mustang.jpg',x:60,y:380,width:1440,height:1080,preserveAspectRatio:'none'},S);
    const cl = svgEl('clipPath',{id:'dclip'},defs); svgEl('polygon',{points:DOOR},cl);
    svgEl('polygon',{points:DOOR,fill:'none',stroke:'#ffe34d','stroke-width':5,'stroke-dasharray':'18 10','pointer-events':'none'},S);
    const gd = svgEl('radialGradient',{id:'pS',cx:'55%',cy:'60%',r:'55%'},defs);
    svgEl('stop',{offset:'0%','stop-color':'#2a0004','stop-opacity':.55},gd); svgEl('stop',{offset:'60%','stop-color':'#3a0008','stop-opacity':.22},gd); svgEl('stop',{offset:'100%','stop-color':'#3a0008','stop-opacity':0},gd);
    const gh = svgEl('radialGradient',{id:'pH',cx:'40%',cy:'35%',r:'55%'},defs);
    svgEl('stop',{offset:'0%','stop-color':'#fff','stop-opacity':.6},gh); svgEl('stop',{offset:'100%','stop-color':'#fff','stop-opacity':0},gh);
    const gb = svgEl('linearGradient',{id:'pBase',x1:0,y1:0,x2:1,y2:1},defs);
    svgEl('stop',{offset:'0%','stop-color':'#ff2a2a','stop-opacity':.55},gb); svgEl('stop',{offset:'100%','stop-color':'#c00018','stop-opacity':.55},gb);
    const gc = svgEl('linearGradient',{id:'pClear',x1:0,y1:0,x2:1,y2:1},defs);
    svgEl('stop',{offset:'0%','stop-color':'#fff','stop-opacity':.45},gc); svgEl('stop',{offset:'40%','stop-color':'#fff','stop-opacity':.05},gc); svgEl('stop',{offset:'100%','stop-color':'#fff','stop-opacity':.3},gc);
    const dent = svgEl('g',{'pointer-events':'none'},S);
    svgEl('ellipse',{cx:770,cy:965,rx:78,ry:50,transform:'rotate(-8 770 965)',fill:'url(#pS)'},dent);
    svgEl('ellipse',{cx:748,cy:945,rx:46,ry:26,transform:'rotate(-8 748 945)',fill:'url(#pH)'},dent);
    svgEl('ellipse',{cx:770,cy:965,rx:92,ry:60,transform:'rotate(-8 770 965)',fill:'none',stroke:'#fff','stroke-opacity':.16,'stroke-width':3},dent);
    const stucco = svgEl('ellipse',{cx:770,cy:965,rx:84,ry:56,transform:'rotate(-8 770 965)',fill:'#f1c9c2',opacity:0,'pointer-events':'none'},S);
    const coat = svgEl('rect',{x:537,y:700,width:0,height:430,'clip-path':'url(#dclip)','pointer-events':'none',fill:'url(#pBase)'},S);
    const hit = (id, shape, attrs, name) => {
      const ov = svgEl(shape, Object.assign({fill:'#ffe34d','fill-opacity':0,stroke:'none','pointer-events':'none'}, attrs), S);
      const h = svgEl(shape, Object.assign({fill:'#fff','fill-opacity':0,stroke:'transparent','stroke-width':4,'data-z':id,style:'cursor:pointer'}, attrs), S);
      h.addEventListener('mouseenter', ()=>{ h.setAttribute('stroke','#fff'); h.setAttribute('fill-opacity',.2); $('#zname').textContent = name; });
      h.addEventListener('mouseleave', ()=>{ h.setAttribute('stroke','transparent'); h.setAttribute('fill-opacity',0); $('#zname').textContent = 'PASSA SU UNA PARTE DELLA PORTIERA'; });
      h.addEventListener('click', ()=>clickZone(id));
      Z[id] = {ov:ov, hit:h, n:name};
    };
    hit('door','polygon',{points:DOOR},'PANNELLO PORTIERA');
    hit('dentArea','ellipse',{cx:770,cy:965,rx:130,ry:88,transform:'rotate(-8 770 965)'},'ZONA DELL\'AMMACCATURA (AREA DI LAVORO)');
    hit('dentLow','ellipse',{cx:770,cy:965,rx:52,ry:34,transform:'rotate(-8 770 965)'},'PUNTO PIÙ PROFONDO DELL\'AMMACCATURA');
    const XZ = {handle:['583,767 647,777 644,796 583,790','MANIGLIA ESTERNA'], trim:['548,706 946,774 948,800 548,732','MODANATURA / GUARNIZIONE'], glass:['650,570 790,552 915,700 945,765 633,715','VETRO'], mirror:['736,690 902,698 942,768 860,782 742,745','SPECCHIETTO'], fender:['962,790 1500,900 1500,1060 1380,990 1180,960 1090,1010 1070,1100 942,1105','PARAFANGO ANTERIORE']};
    (cfg.zones||[]).forEach(id=>{ if(XZ[id]) hit(id,'polygon',{points:XZ[id][0]},XZ[id][1]); });
    const lbl = svgEl('g',{'pointer-events':'none'},S);
    svgEl('rect',{x:600,y:812,width:260,height:46,rx:23,fill:'#150f45',opacity:.88},lbl);
    const t = svgEl('text',{x:730,y:844,'text-anchor':'middle',fill:'#fff','font-weight':900,'font-size':27,'font-family':'Barlow,Arial'},lbl); t.textContent = 'AMMACCATURA';
    svgEl('path',{d:'M740 860 L752 915',stroke:'#ffe34d','stroke-width':6,'marker-end':'url(#arrP)'},lbl);
    const mk = svgEl('marker',{id:'arrP',markerWidth:8,markerHeight:8,refX:4,refY:4,orient:'auto'},defs); svgEl('path',{d:'M0 0 L8 4 L0 8 Z',fill:'#ffe34d'},mk);

    function applyFx(fx){
      if(!fx) return;
      if(fx.dent!=null) v3.dent(fx.dent);
      if(fx.stucco!=null) v3.stucco(fx.stucco);
      if(fx.coat) v3.coat(fx.coat);
      if(fx.flash) v3.flash(fx.flash);
      if(fx.dent!=null) dent.setAttribute('opacity', fx.dent);
      if(fx.stucco!=null){ stucco.setAttribute('opacity', fx.stucco); }
      if(fx.coat){
        coat.setAttribute('fill', fx.coat==='clear' ? 'url(#pClear)' : 'url(#pBase)'); coat.setAttribute('width',0);
        let w = 0; const iv = setInterval(()=>{ w += 16; coat.setAttribute('width', Math.min(410,w)); if(w>=410||!ST.alive) clearInterval(iv); }, 30);
      }
      if(fx.flash){ const o = Z[fx.flash].ov; o.setAttribute('fill-opacity',.5); setTimeout(()=>o.setAttribute('fill-opacity',0), 450); }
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
      if(s.kind==='choice'){ fb('info','RISPONDI ALLA DOMANDA NELLA COLONNA A DESTRA, POI PROSEGUI.'); return; }
      if(!ST.tool){ fb('info','SCEGLI PRIMA UN '+B('ATTREZZO')+' NELLA COLONNA A DESTRA.'); return; }
      if(z!==s.zone){
        const later = steps.findIndex((x,i)=>i>ST.phase && x.kind==='zone' && x.zone===z);
        if(later>=0) err('ORDINE','ORDINE ERRATO','SEGUI LA SEQUENZA: ADESSO TOCCA A '+B(s.t)+'. '+R('NON SALTARE FASI')+'.','ord:'+z+':'+ST.phase);
        else fb('info','QUESTA PARTE NON SERVE ORA: ADESSO TOCCA A '+B(s.t)+'.');
        return;
      }
      if(!s.ok.includes(ST.tool)){
        err('ATTREZZO','ATTREZZO NON ADATTO: '+cfg.tools[ST.tool].l, (s.wrong&&s.wrong[ST.tool]) || s.wrongDefault || ('PER QUESTA FASE SERVE: '+B(s.ok.map(k=>cfg.tools[k].l).join(' / ')))+'.', 'att:'+ST.phase+':'+ST.tool);
        return;
      }
      applyFx(Object.assign({flash:z}, s.fx||{}));
      next(s.okMsg || ('BENE: FASE '+B(s.t)+' COMPLETATA.'));
    }
    function choose(k){
      if(ST.phase>=steps.length) return;
      const s = steps[ST.phase]; if(s.kind!=='choice') return;
      if(!dpiGate()) return;
      const o = s.opts[k];
      if(o.ok){ applyFx(s.fx); next(s.okMsg || ('ESATTO: '+(o.msg||''))); }
      else err('SCELTA','SCELTA ERRATA', o.msg || 'NON È LA SCELTA GIUSTA PER QUESTA FASE.', 'sc:'+ST.phase+':'+k);
    }

    /* ---- UI ---- */
    function renderSteps(){
      const ver = LAB.state.mode==='verifica';
      $('#steps').innerHTML = steps.map((p,i)=>{
        const cls = i<ST.phase ? 'done' : i===ST.phase ? 'cur' : '';
        const name = (!ver || i<ST.phase) ? p.t : (i===ST.phase ? 'FASE IN CORSO' : '???');
        return '<li class="'+cls+'"><span class="b">'+(i<ST.phase?'✓':(i+1))+'</span><span>'+name+'</span></li>';
      }).join('');
    }
    function renderGuide(){
      if(LAB.state.mode!=='lezione'){ $('#guide').innerHTML = '<div class="guide exam"><h4>MODALITÀ VERIFICA</h4><p>NESSUN SUGGERIMENTO: SCEGLI TU DPI, ATTREZZI E SEQUENZA. OGNI ERRORE TOGLIE PUNTI.</p></div>'; return; }
      if(ST.phase>=steps.length){ $('#guide').innerHTML = ''; return; }
      const p = steps[ST.phase], req = reqDpi();
      $('#guide').innerHTML = '<div class="guide"><h4>FASE '+(ST.phase+1)+' DI '+steps.length+': '+p.t+'</h4><p>'+p.txt+'</p>'+(p.tips&&p.tips.length?'<p>'+p.tips.map(x=>'▸ '+x).join('<br>')+'</p>':'')+
        '<div class="chips">'+req.map(id=>{ const d = LAB.dpiById(id), ok = LAB.state.dpi.has(id); return '<span class="chip '+(ok?'ok':'ko')+'">'+(ok?'✔ ':'✖ ')+d.label+'</span>'; }).join('')+'</div></div>';
    }
    function renderPal(){
      let h = '<h3>ATTREZZI</h3><div class="row">'+Object.keys(cfg.tools).map(k=>'<button class="tbtn full'+(ST.tool===k?' on':'')+'" data-a="tool:'+k+'">'+cfg.tools[k].l+'<small style="display:block;font-size:11px">'+cfg.tools[k].sub+'</small></button>').join('')+'</div>';
      const s = steps[ST.phase];
      if(s && s.kind==='choice'){
        h += '<h5>DOMANDA</h5><p style="margin:2px 0 6px;font-size:15px">'+s.q+'</p><div class="row">'+s.opts.map((o,k)=>'<button class="tbtn full" data-a="opt:'+k+'">'+o.t+'</button>').join('')+'</div>';
      }
      h += '<div class="row" style="margin-top:6px"><button class="tbtn full" data-a="reset">RICOMINCIA</button></div>';
      $('#pal').innerHTML = h;
    }
    const renderAll = () => { renderGuide(); renderSteps(); renderPal(); };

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
      LAB.modal(h,[{label:'RIPETI', cls:'blue', fn:()=>LAB.emit('restart')},{label:'VEDI REGISTRO ERRORI', fn:()=>LAB.toggleDrawer(true)},{label:'TORNA ALLA MAPPA', cls:'green', fn:()=>LAB.showMap()}]);
    }

    root.addEventListener('click', e=>{
      const b = e.target.closest('[data-a]'); if(!b) return; const a = b.dataset.a;
      if(a.startsWith('tool:')){ ST.tool = a.slice(5); renderPal(); fb('info','ATTREZZO: '+B(cfg.tools[ST.tool].l)+'. ORA CLICCA SULLA PORTIERA.'); }
      else if(a.startsWith('opt:')) choose(parseInt(a.slice(4),10));
      else if(a==='reset') LAB.emit('restart');
    });
    const onDpi = ()=>renderGuide();
    LAB.on('dpi', onDpi);
    fb('info','BENVENUTO ALLA PROVA TECNICA. INDOSSA I '+B('DPI')+' E SEGUI LE FASI.');
    refresh(); renderAll();
    return { unmount(){ ST.alive = false; v3.unmount(); LAB.off('dpi', onDpi); LAB.setNeeded([]); } };
  };
})();
