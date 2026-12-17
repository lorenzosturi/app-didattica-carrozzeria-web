/* ===== AREA PROFESSORE: assegna veicolo, colore, lavorazioni e livello quiz =====
   L'accesso è solo una barriera didattica: tutto il codice gira nel browser, chi lo legge può aggirarlo. */
(function(){
  const LAB = window.LAB;
  const KEY = 'lab.assignment';
  const hash = s => { let h = 7; for(const c of s) h = (h*131 + c.charCodeAt(0)) % 1000000007; return h; };
  const esc = s => String(s).replace(/[<>&"]/g,'');

  const P = LAB.prof = {
    check: (user, pass) => hash(String(user).trim().toLowerCase()+'|'+String(pass)) === 157618839,

    /* false = nessuna lavorazione valida, non si salva niente */
    save(a){
      const stations = LAB.order.filter(id=>(a.stations||[]).includes(id));
      const veh = LAB.vehicles.get(a.vehicle);
      if(!stations.length || !veh || !/^#[0-9a-f]{6}$/i.test(a.color||'')) return false;
      const level = [0,1,2].includes(a.level) ? a.level : null;
      LAB.store.set(KEY, {vehicle:veh.id, color:a.color.toLowerCase(), finish:a.finish, stations, level});
      // veicolo e colore si leggono dalle stesse chiavi della scelta libera: valgono in tutta l'app
      LAB.vehicles.select(veh.id);
      LAB.store.set('lab.paint', {version:2, color:a.color.toLowerCase(), finish:a.finish});
      return true;
    },
    clear(){ LAB.store.set(KEY, null); },

    enter(){
      const bg = LAB.modal('<h2>AREA PROFESSORE</h2>'+
        '<input id="pfuser" autocomplete="off" autocapitalize="words" aria-label="Nome professore" placeholder="NOME">'+
        '<input id="pfpass" type="password" inputmode="numeric" autocomplete="off" aria-label="Password" placeholder="PASSWORD">'+
        '<p id="pferr" class="kr" role="alert" hidden>NOME O PASSWORD NON CORRETTI.</p>',
        [{label:'ENTRA', cls:'blue', keep:true, fn:()=>{
          const pass = bg.querySelector('#pfpass');
          if(!P.check(bg.querySelector('#pfuser').value, pass.value)){ bg.querySelector('#pferr').hidden = false; pass.value = ''; pass.focus(); return false; }
          P.panel(); return true;
        }},{label:'ANNULLA'}]);
      bg.querySelectorAll('input').forEach(i=>i.addEventListener('keydown', e=>{ if(e.key==='Enter'){ e.preventDefault(); bg.querySelector('.btns .btn').click(); } }));
      setTimeout(()=>bg.querySelector('#pfuser').focus(), 60);
    },

    panel(){
      const st = LAB.state;
      LAB.stopCurrent(); document.body.classList.remove('inex');
      st.view = 'tool'; st.stationId = null; st.exerciseActive = false; st.needed = []; st.restartFn = null;
      const view = LAB.$('#view'); view.innerHTML = '';
      const a = LAB.assignment(), paint = LAB.store.get('lab.paint', null) || {};
      const cur = a || {vehicle:LAB.vehicles.current().id, color:paint.color||'#6b7280', finish:paint.finish||'metallizzato', stations:[], level:null};
      const opt = (v, label, sel) => '<option value="'+v+'"'+(v===sel?' selected':'')+'>'+esc(label)+'</option>';
      const box = LAB.el('div','station tool',
        '<div class="sthead"><button type="button" class="btn back">← Torna al percorso</button><h2>Area professore</h2></div>'+
        '<form class="card profform" novalidate>'+
        '<p>'+(a ? 'C\'È UN LAVORO ASSEGNATO: PUOI MODIFICARLO O ANNULLARLO.' : 'NESSUN LAVORO ASSEGNATO: GLI STUDENTI VEDONO TUTTO.')+'</p>'+
        '<label>VEICOLO <select name="vehicle">'+LAB.vehicles.list().map(v=>opt(v.id, v.name, cur.vehicle)).join('')+'</select></label>'+
        '<label>COLORE <input type="color" name="color" value="'+esc(cur.color)+'"></label>'+
        '<label>FINITURA <select name="finish">'+[['lucido','Lucido'],['opaco','Opaco'],['metallizzato','Metallizzato']].map(f=>opt(f[0], f[1], cur.finish)).join('')+'</select></label>'+
        '<fieldset><legend>LAVORAZIONI E QUIZ COLLEGATI (ALMENO UNA)</legend>'+LAB.order.map(id=>
          '<label><input type="checkbox" name="st" value="'+id+'"'+(cur.stations.includes(id)?' checked':'')+'> '+LAB.stations[id].short+'</label>').join('')+'</fieldset>'+
        '<label>LIVELLO QUIZ <select name="level">'+[['','A scelta dello studente'],['0','Livello 1'],['1','Livello 2'],['2','Livello 3']].map(l=>opt(l[0], l[1], cur.level==null?'':String(cur.level))).join('')+'</select></label>'+
        '<p class="kr perr" role="alert" hidden>SCEGLI ALMENO UNA LAVORAZIONE.</p>'+
        '<button type="submit" class="btn green">CONFERMA</button>'+
        (a ? '<button type="button" class="btn red pfree">ANNULLA ASSEGNAZIONE (MODALITÀ LIBERA)</button>' : '')+
        '</form>');
      view.appendChild(box);
      const form = box.querySelector('form'), field = n => form.querySelector('[name="'+n+'"]');
      box.querySelector('.back').onclick = ()=>LAB.showMap();
      form.onsubmit = e=>{
        e.preventDefault();
        const lv = field('level').value;
        const ok = P.save({vehicle:field('vehicle').value, color:field('color').value, finish:field('finish').value,
          stations:[...form.querySelectorAll('[name="st"]:checked')].map(x=>x.value), level:lv===''?null:Number(lv)});
        if(!ok){ form.querySelector('.perr').hidden = false; return; }
        st.lastStation = null; LAB.showMap();
      };
      const free = box.querySelector('.pfree');
      if(free) free.onclick = ()=>{ P.clear(); LAB.showMap(); };
      LAB.emit('nav'); LAB.emit('dpi'); LAB.scrollTop();
    }
  };
})();
