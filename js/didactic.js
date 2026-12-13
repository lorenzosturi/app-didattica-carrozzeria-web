/* ===== VEICOLO 3D DIDATTICO =====
   Esploso, parti rimovibili, zone da verniciare/proteggere e danni. Tutto è anche scritto in pagina:
   senza WebGL o senza modello le informazioni restano leggibili. */
(function(){
  const LAB = window.LAB;
  const both = a => a.reduce((r,id)=>r.concat(id, id+'_l'), []);
  const GROUPS = {
    portiere:{name:'Portiere', ids:both(['door','handle','mirror','trim','glass'])},
    anteriore:{name:'Anteriore', ids:both(['fender']).concat('hood','bumperF','headlight')},
    posteriore:{name:'Posteriore', ids:both(['rear']).concat('bumperR','taillight')},
    ruote:{name:'Ruote', ids:both(['wheel','rwheel'])},
    tetto:{name:'Tetto e vetri', ids:['roof','windshield','rearwindow'].concat(both(['quarterglass']))},
    fiancate:{name:'Sottoporta e montanti', ids:both(['sill','pillar'])}
  };
  const REMOVABLE = {
    door:['Portiera destra',['door','handle','mirror','trim','glass']], hood:['Cofano',['hood']], bumperF:['Paraurti anteriore',['bumperF']],
    bumperR:['Paraurti posteriore',['bumperR']], fender:['Parafango destro',['fender']], wheels:['Ruote',both(['wheel','rwheel'])], mirror:['Specchietto destro',['mirror']]
  };
  /* lavori: parti da verniciare e parti da proteggere; il resto della carrozzeria va coperto */
  const JOBS = {
    door:{name:'Portiera destra', paint:['door'], protect:['handle','trim','glass','mirror','fender','rear','sill','wheel','rwheel']},
    hood:{name:'Cofano', paint:['hood'], protect:['windshield','headlight','bumperF','fender','fender_l']},
    bumperF:{name:'Paraurti anteriore', paint:['bumperF'], protect:['headlight','hood','fender','fender_l','wheel','wheel_l']},
    fender:{name:'Parafango destro', paint:['fender'], protect:['headlight','wheel','door','mirror','hood','windshield','bumperF']}
  };
  const COLORS = {paint:'#f4730f', protect:'#1f6fb2', cover:'#b7b2a8', focus:'#ffc233'};
  const PARTS = ['door','fender','hood','bumperF','roof','mirror','handle','glass','wheel','rear','bumperR','headlight'];
  const DAMAGE = {
    dent:{name:'Ammaccatura', what:'La lamiera è rientrata. Controlla se la vernice è integra e se si arriva dal retro.',
      cycle:['Valutare con luce radente','Vernice integra: levabolli (PDR)','Vernice rotta: tiro o lavoro a mano, stucco, fondo, base e trasparente']},
    scratch:{name:'Graffio', what:'Segno sulla vernice. La profondità decide il ciclo: trasparente, base o fino al supporto.',
      cycle:['Lavare e sgrassare','Solo trasparente: lucidatura','Fino al fondo o alla lamiera: carteggiare, fondo, base e trasparente']},
    rust:{name:'Ruggine', what:'Corrosione della lamiera. Va tolta del tutto; se è passante serve sostituire la parte corrosa.',
      cycle:['Controllare se è passante','Asportare fino a lamiera sana','Fondo epossidico, stucco, fondo, base e trasparente','Proteggere il lato interno']},
    crack:{name:'Crepa', what:'Rottura del materiale, tipica delle parti in plastica. Sulla lamiera indica un danno grave.',
      cycle:['Riconoscere il materiale','Saldare o incollare e rinforzare dal retro','Promotore di adesione e fondo flessibile','Base e trasparente']}
  };
  const MODES = [['explode','Esploso'],['remove','Parti rimovibili'],['mask','Verniciatura e mascheratura'],['damage','Danni']];
  const nameOf = id => LAB.viewer3d.nameOf(id);
  const title = id => LAB.sentence(nameOf(id), true);

  /* stato della pagina → cosa deve mostrare il modello */
  function view(s){
    const v = {explode:[], hidden:[], tint:{}, damage:null};
    if(s.mode==='explode'){
      const ids = s.group==='all' ? Object.values(GROUPS).reduce((a,g)=>a.concat(g.ids),[]) : GROUPS[s.group] ? GROUPS[s.group].ids : [];
      v.explode = ids;
      if(s.group!=='all') ids.forEach(id=>{ v.tint[id] = COLORS.focus; });
    } else if(s.mode==='remove') s.removed.forEach(k=>{ v.hidden = v.hidden.concat(REMOVABLE[k][1]); });
    else if(s.mode==='mask'){
      const j = JOBS[s.job];
      v.tint['*'] = COLORS.cover;
      j.protect.forEach(id=>{ v.tint[id] = COLORS.protect; });
      j.paint.forEach(id=>{ v.tint[id] = COLORS.paint; });
    } else if(s.mode==='damage' && s.damage) v.damage = {zone:s.part, type:s.damage};
    return v;
  }
  LAB.didactic = {view, GROUPS, REMOVABLE, JOBS, DAMAGE, MODES};

  function render(box){
    const s = {mode:'explode', group:'', removed:new Set(), job:'door', part:'door', damage:''};
    box.innerHTML = '<div class="dmodes" role="group" aria-label="Modalità didattica">'+MODES.map(m=>'<button type="button" class="tbtn" data-mode="'+m[0]+'">'+m[1]+'</button>').join('')+
      '<button type="button" class="tbtn warn" data-reset>Reset vista</button></div>'+
      '<div class="explorer"><div class="explorer-stage"></div><aside class="card dpanel"><div class="dctrl"></div><div class="dinfo" aria-live="polite"></div></aside></div>';
    const stage = box.querySelector('.explorer-stage'), ctrl = box.querySelector('.dctrl'), info = box.querySelector('.dinfo');
    const chips = (attr, list, isOn) => '<div class="dchips">'+list.map(x=>'<button type="button" class="tbtn'+(isOn(x[0])?' on':'')+'" data-'+attr+'="'+x[0]+'" aria-pressed="'+isOn(x[0])+'">'+x[1]+'</button>').join('')+'</div>';
    const names = ids => '<ul>'+ids.map(id=>'<li>'+title(id)+'</li>').join('')+'</ul>';
    const legend = items => '<ul class="legend">'+items.map(x=>'<li><i style="background:'+x[0]+'" aria-hidden="true"></i>'+x[1]+'</li>').join('')+'</ul>';
    let car = null;

    function update(){
      box.querySelectorAll('[data-mode]').forEach(b=>{ const on = b.dataset.mode===s.mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      const had = document.activeElement, key = had && ctrl.contains(had) && had.outerHTML.match(/data-\w+="[^"]*"/);
      if(s.mode==='explode'){
        ctrl.innerHTML = '<h3>Scegli un gruppo di parti</h3>'+chips('group', [['all','Tutto esploso']].concat(Object.keys(GROUPS).map(k=>[k, GROUPS[k].name])), k=>s.group===k);
        const groups = GROUPS[s.group] ? [GROUPS[s.group]] : Object.values(GROUPS);
        info.innerHTML = groups.map(g=>'<h4>'+g.name+'</h4><p>'+g.ids.filter(id=>!id.endsWith('_l')).map(title).join(', ')+'</p>').join('')+
          (GROUPS[s.group] ? legend([[COLORS.focus,'Gruppo selezionato']]) : '');
      } else if(s.mode==='remove'){
        ctrl.innerHTML = '<h3>Tocca per smontare o rimontare</h3>'+chips('remove', Object.keys(REMOVABLE).map(k=>[k, REMOVABLE[k][0]]), k=>s.removed.has(k));
        info.innerHTML = s.removed.size ? '<h4>Parti smontate</h4>'+names(Array.from(s.removed).reduce((a,k)=>a.concat(REMOVABLE[k][1]),[]))
          : '<p>Tutte le parti sono montate.</p>';
      } else if(s.mode==='mask'){
        const j = JOBS[s.job];
        ctrl.innerHTML = '<h3>Scegli il lavoro di verniciatura</h3>'+chips('job', Object.keys(JOBS).map(k=>[k, JOBS[k].name]), k=>s.job===k);
        info.innerHTML = legend([[COLORS.paint,'Da verniciare'],[COLORS.protect,'Da proteggere o incartare con cura'],[COLORS.cover,'Resto del veicolo: coprire con film']])+
          '<h4>Da verniciare</h4>'+names(j.paint)+'<h4>Da proteggere o incartare</h4>'+names(j.protect);
      } else {
        const d = DAMAGE[s.damage];
        ctrl.innerHTML = '<h3>1. Parte (anche toccando il modello)</h3>'+chips('part', PARTS.map(id=>[id, title(id)]), id=>s.part===id)+
          '<h3>2. Tipo di danno</h3>'+chips('damage', Object.keys(DAMAGE).map(k=>[k, DAMAGE[k].name]), k=>s.damage===k);
        info.innerHTML = d ? '<h4>'+d.name+' · '+title(s.part)+'</h4><p>'+d.what+'</p><h4>Ciclo consigliato</h4><ol>'+d.cycle.map(x=>'<li>'+x+'</li>').join('')+'</ol>'
          : '<p>Scegli un danno per vedere descrizione e ciclo.</p>'+Object.values(DAMAGE).map(x=>'<p><b>'+x.name+':</b> '+x.what+'</p>').join('');
      }
      if(key){ const b = ctrl.querySelector('['+key[0]+']'); if(b) b.focus({preventScroll:true}); }
      if(car) car.show(view(s));
    }

    box.onclick = e=>{
      const b = e.target.closest('button'); if(!b || stage.contains(b)) return;
      const d = b.dataset;
      if(d.mode) s.mode = d.mode;
      else if(d.group) s.group = s.group===d.group ? '' : d.group;
      else if(d.remove) s.removed.has(d.remove) ? s.removed.delete(d.remove) : s.removed.add(d.remove);
      else if(d.job) s.job = d.job;
      else if(d.part) s.part = d.part;
      else if(d.damage) s.damage = d.damage;
      else if('reset' in d){ s.group = ''; s.removed.clear(); s.job = 'door'; s.part = 'door'; s.damage = ''; if(car) car.home(); }
      else return;
      update();
    };

    car = LAB.viewer3d.mount(stage, {view:'didattica', onPick:id=>{ if(s.mode==='damage'){ s.part = id; update(); } },
      onFail:()=>{ car = null; stage.innerHTML = '<img src="img/mustang.jpg" alt="Fiancata di un\'auto (immagine di riserva)"><p class="notice">Modello 3D non disponibile: parti, zone e danni sono descritti qui accanto.</p>'; }});
    update();
  }

  LAB.tools.add('veicolo', {name:'Veicolo 3D didattico', icon:'incartamento', text:'Esploso, smontaggio, zone da verniciare e danni sul modello.', render});
})();
