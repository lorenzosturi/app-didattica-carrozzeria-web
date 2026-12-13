/* ===== SCENARI REALI =====
   Un danno, sei passi di scelte, feedback dopo ogni scelta. La risposta giusta non è mai evidenziata prima.
   Passi: kind 'one' (una scelta), 'many' (più scelte e conferma), 'order' (lavorazioni in ordine).
   Opzione: {t, ok, msg}. Nei passi 'many' le opzioni giuste hanno "need": il motivo per cui servono.
   Ore e costi sono indicativi, a scopo didattico. */
(function(){
  const LAB = window.LAB;
  const shuffle = a => { a = a.slice(); for(let i=a.length-1;i>0;i--){ const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; };
  const yes = (t, need) => ({t, ok:true, need});
  const no = (t, msg) => ({t, ok:false, msg});

  const one = (title, q, right, why, wrong) => ({title, q, kind:'one', okMsg:why, opts:[{t:right, ok:true}].concat(wrong.map(w=>no(w[0], w[1])))});
  const many = (title, q, okMsg, right, wrong) => ({title, q, kind:'many', okMsg, opts:right.map(r=>yes(r[0], r[1])).concat(wrong.map(w=>no(w[0], w[1])))});
  /* seq: [[lavorazione, perché viene qui]] già nell'ordine corretto */
  const order = (seq) => ({title:'Ciclo di lavorazione', q:'Tocca le lavorazioni nell\'ordine in cui le faresti.', kind:'order',
    okMsg:'Ciclo completo e nell\'ordine giusto.', seq:seq.map(s=>({t:s[0], msg:s[1]}))});

  const BASE_DPI = [['Guanti','le mani vanno protette da lamiera, abrasivi e prodotti'], ['Occhiali','gli occhi vanno protetti da schegge e schizzi'],
    ['Scarpe antinfortunistiche','un pezzo o un attrezzo può cadere sui piedi'], ['Tuta da lavoro','pelle e vestiti vanno protetti']];
  const PAINT_DPI = BASE_DPI.concat([['Mascherina FFP2/FFP3','carteggiando si respira polvere fine'],
    ['Maschera a carboni attivi','sgrassante, stucco e vernici liberano vapori di solventi'], ['Otoprotettori','la levigatrice è rumorosa']]);
  const BAD_DPI = [['Mascherina chirurgica','Non filtra né la polvere fine né i vapori dei solventi: non è un DPI per la carrozzeria.'],
    ['Occhiali da sole','Non sono protettivi: non resistono agli urti e lasciano passare schizzi e schegge dai lati.'],
    ['Guanti di stoffa','Assorbono solventi e prodotti e li tengono a contatto con la pelle.']];
  const paintDpi = () => many('DPI', 'Quali DPI servono per questa riparazione?', 'DPI completi: ogni rischio ha la sua protezione.', PAINT_DPI, BAD_DPI);

  LAB.SCENARIOS = [
  { id:'portiera', name:'Portiera ammaccata e graffiata', icon:'lattoneria',
    damage:'Urto in parcheggio sulla portiera anteriore destra: ammaccatura di circa 10 cm con la vernice graffiata fino al fondo.',
    goal:'Riportare in forma la lamiera e ripristinare il ciclo di verniciatura senza differenze visibili.',
    time:[['Valutazione',0.3],['Smontaggio e protezioni',0.8],['Lattoneria e preparazione',2.5],['Verniciatura',1.8],['Rimontaggio e controllo',0.8]],
    mats:[['Carte abrasive e dischi',1,14],['Stucco e sgrassante',1,18],['Fondo, base e trasparente',1,65],['Materiale per mascheratura',1,9]],
    parts:[['Clip e fermi portiera',6,1.2]],
    steps:[
      one('Valutazione','Da dove cominci?','Lavo e sgrasso, poi controllo forma, profondità e fondo con luce radente e mano',
        'Sul pezzo pulito si vedono i limiti veri del danno e si decide il metodo.',[
        ['Stucco subito il punto ammaccato','Lo stucco non sostituisce la lamiera in forma: a spessore si ritira e si crepa.'],
        ['Ordino una portiera nuova','La lamiera è riparabile: sostituire costa di più e non serve.'],
        ['Uso solo il levabolli (PDR)','La vernice è rotta fino al fondo: il PDR vale solo a vernice integra.']]),
      many('Smontaggio e protezione','Cosa smonti o proteggi prima di lavorare?','Accessi liberi e parti delicate al sicuro.',
        [['Maniglia e modanature','maniglia e modanature vanno tolte: sotto i bordi la carta e la vernice non arrivano'],
         ['Coperture sul vetro e sugli interni','scintille e polvere rovinano vetro e sedili'],
         ['Batteria scollegata prima di saldare','con la saldatrice a punti la centralina va protetta']],
        [['Ruota posteriore','Non interessa la zona di lavoro: tempo perso.'],['Parabrezza','È lontano dal danno e va solo coperto se si spruzza.']]),
      paintDpi(),
      many('Attrezzi','Quali attrezzi e prodotti prepari?','Attrezzatura corretta per lamiera e finitura.',
        [['Saldatrice a punti con estrattore','il fondo dell\'ammaccatura non è raggiungibile da dietro: serve il tiro'],
         ['Tampone lungo e carte abrasive','per trovare alti e bassi e livellare'],['Stucco con indurente','per le piccole differenze rimaste dopo il tiro'],
         ['Pistola a spruzzo','per fondo, base e trasparente']],
        [['Mola da taglio','Asporta e scalda la lamiera: rischi di forarla.'],['Pennello','Non dà una finitura uniforme su un pannello.']]),
      order([['Sgrassare e carteggiare l\'area','Prima si pulisce e si apre la zona: i contaminanti finirebbero nella lamiera e nello stucco.'],
        ['Tirare l\'ammaccatura','La lamiera va in forma prima di stuccare.'],['Stuccare e carteggiare','Lo stucco corregge solo le piccole differenze, sulla lamiera già in forma.'],
        ['Applicare il fondo e carteggiarlo','Il fondo isola lo stucco e dà una superficie uniforme al colore.'],['Sgrassare e mascherare','Ultima pulizia e coperture subito prima di spruzzare.'],
        ['Applicare la base','Il colore va sul fondo asciutto e pulito.'],['Applicare il trasparente','Il trasparente protegge la base dopo l\'appassimento.']]),
      one('Controllo finale','Come controlli il lavoro?','Essiccato il trasparente: luce radente, confronto colore con i pannelli vicini, fessure e funzionamento',
        'Forma, colore, finitura e funzionamento vanno verificati tutti prima della consegna.',[
        ['Guardo il colore sotto il neon e consegno','Una sola luce non mostra ondulazioni né differenze di tinta.'],
        ['Lucido subito a fresco','Sul trasparente non indurito si fanno segni e si rovina la finitura.'],
        ['Controllo solo che la portiera chiuda','Mancano forma, colore e difetti di verniciatura.']])
    ]},
  { id:'paraurti', name:'Paraurti crepato e graffiato', icon:'smontaggio',
    damage:'Paraurti anteriore in plastica con una crepa di 8 cm sullo spigolo e graffi profondi.',
    goal:'Ripristinare la plastica in modo resistente e riverniciare con prodotti adatti ai supporti flessibili.',
    time:[['Valutazione',0.3],['Smontaggio e protezioni',0.7],['Riparazione plastica e preparazione',1.8],['Verniciatura',1.5],['Rimontaggio e controllo',0.7]],
    mats:[['Kit riparazione plastica',1,28],['Promotore di adesione e fondo',1,22],['Base e trasparente con flessibilizzante',1,55],['Carte abrasive e mascheratura',1,15]],
    parts:[['Clip e rivetti paraurti',10,0.9]],
    steps:[
      one('Valutazione','Cosa verifichi prima di decidere?','Il tipo di plastica (sigla sul retro), l\'estensione della crepa e se gli attacchi sono integri',
        'Sigla e attacchi dicono se si può riparare e con quale prodotto.',[
        ['Applico stucco metallico sulla crepa','Su un supporto flessibile lo stucco rigido si stacca e la crepa riappare.'],
        ['Salto la sigla: le plastiche sono tutte uguali','Plastiche diverse chiedono metodi e prodotti diversi.'],
        ['Scaldo forte con la pistola termica per chiuderla','Il calore eccessivo deforma e non ricongiunge la crepa.']]),
      many('Smontaggio e protezione','Cosa fai prima di riparare?','Paraurti al banco, con il retro accessibile.',
        [['Smontare il paraurti e appoggiarlo su cavalletti imbottiti','la crepa va rinforzata da dietro'],
         ['Scollegare fendinebbia e sensori','tirando il paraurti i cavi si strappano'],
         ['Conservare clip e viti etichettate','al rimontaggio ogni fissaggio deve tornare al suo posto']],
        [['Smontare le portiere','Non hanno niente a che fare con il paraurti.'],['Riparare lasciandolo montato','Senza accesso al retro la riparazione non tiene.']]),
      paintDpi(),
      many('Attrezzi','Cosa prepari per la riparazione?','Attrezzatura adatta alla plastica.',
        [['Saldatore per plastica o adesivo strutturale','per ricongiungere la crepa'],['Rete di rinforzo sul retro','senza rinforzo la crepa si riapre alle vibrazioni'],
         ['Promotore di adesione per plastiche','il fondo da solo non aderisce bene su molte plastiche'],['Additivo flessibilizzante','la vernice deve seguire la flessione del pezzo']],
        [['Saldatrice a punti','Serve per la lamiera: la plastica fonde.'],['Martello e tasso','Sono attrezzi da lamiera e possono spaccare la plastica.']]),
      order([['Lavare e sgrassare','I residui di distaccante e sporco fanno staccare tutto.'],['Saldare o incollare la crepa e rinforzare il retro','La struttura si ripristina prima di livellare.'],
        ['Carteggiare e applicare il riempitivo per plastiche','Si livella solo dopo che la riparazione è solida.'],['Applicare il promotore di adesione','Va sulla plastica nuda, prima del fondo.'],
        ['Applicare il fondo flessibile e carteggiarlo','Uniforma il supporto.'],['Applicare base e trasparente flessibile','Finitura finale, sul fondo carteggiato e pulito.']]),
      one('Controllo finale','Cosa controlli prima della consegna?','Adesione, assenza della crepa, colore, allineamento delle fessure e funzionamento di sensori e luci',
        'Il paraurti deve essere integro, allineato e con i dispositivi funzionanti.',[
        ['Solo il colore da lontano','Restano fuori fessure, sensori e riparazione.'],
        ['Piego forte il pezzo per provarlo','Si rovina la finitura appena fatta.'],
        ['Consegno con i sensori scollegati, li prova il cliente','È un lavoro incompleto e pericoloso.']])
    ]},
  { id:'cofano', name:'Cofano con grandine', icon:'levabolli',
    damage:'Dopo una grandinata il cofano ha molte piccole ammaccature tonde. La vernice è integra.',
    goal:'Togliere i bolli a freddo conservando la verniciatura originale.',
    time:[['Valutazione e mappatura',0.5],['Smontaggio rivestimento',0.4],['Lavorazione levabolli',3.5],['Lucidatura e controllo',0.6]],
    mats:[['Colla a caldo e tasselli (consumo)',1,12],['Detergente e panni',1,8],['Pasta lucidante',1,6]],
    parts:[['Clip rivestimento cofano',8,0.8]],
    steps:[
      one('Valutazione','Come valuti il danno?','Lavo il cofano e conto i bolli con la lampada a righe, controllando che la vernice sia integra',
        'Le righe riflesse mostrano ogni bollo; a vernice integra si può lavorare con il PDR.',[
        ['Carteggio tutto il cofano per vedere meglio','Si distrugge una verniciatura originale che era sana.'],
        ['Stucco ogni bollo','Con vernice integra non serve stuccare né riverniciare.'],
        ['Conto i bolli a occhio al sole','Senza riflesso controllato molti bolli non si vedono.']]),
      many('Smontaggio e protezione','Cosa prepari sul veicolo?','Accesso al retro del cofano e parti vicine protette.',
        [['Rimuovere il rivestimento interno del cofano','le leve devono arrivare dietro la lamiera'],
         ['Proteggere parafanghi e parabrezza','le leve e la cintura graffiano le parti vicine']],
        [['Smontare il paraurti','Non dà accesso ai bolli del cofano.'],['Incartare l\'auto come per verniciare','Non si spruzza nulla.']]),
      many('DPI','Quali DPI servono per il levabolli?','DPI giusti: qui non ci sono polvere né vapori di vernice.', BASE_DPI,
        BAD_DPI.concat([['Maschera a carboni attivi','Non si usano solventi nebulizzati: non è richiesta per il levabolli a freddo.']])),
      many('Attrezzi','Quali attrezzi usi?','Kit levabolli completo.',
        [['Leve levabolli','per spingere da dietro dove si arriva'],['Tasselli a colla e martelletto a trazione','per i punti dietro i rinforzi'],
         ['Punzone e martelletto','per abbassare i rialzi'],['Lampada a righe','senza riflesso non si vede quando il bollo è in piano']],
        [['Stucco','La vernice è integra: non si stucca.'],['Levigatrice','Rovinerebbe la verniciatura originale.']]),
      order([['Lavare e mappare i bolli','Si segna il lavoro prima di iniziare.'],['Rimuovere il rivestimento interno','Serve l\'accesso prima di usare le leve.'],
        ['Spingere da dietro con le leve','Prima i bolli raggiungibili.'],['Tirare a colla i punti non raggiungibili','Si completa dove le leve non arrivano.'],
        ['Rifinire i rialzi con il punzone','La finitura si fa quando i bolli sono già saliti.'],['Togliere la colla e lucidare','Pulizia e lucidatura alla fine.']]),
      one('Controllo finale','Come verifichi il risultato?','Passo la lampada a righe da più angoli: riflessi diritti e vernice senza crepe, poi rimonto il rivestimento',
        'Riflessi diritti da più direzioni indicano una superficie in forma.',[
        ['Passo solo la mano','La mano non sente le micro ondulazioni.'],
        ['Controllo da un solo punto','Molti difetti compaiono solo cambiando angolo.'],
        ['Copro i bolli rimasti con la cera','Si nasconde il difetto, non si ripara.']])
    ]},
  { id:'parafango', name:'Parafango con ruggine e graffio', icon:'carteggiatura',
    damage:'Sul parafango anteriore un graffio profondo, lasciato aperto a lungo, ha fatto ruggine attorno all\'arco ruota.',
    goal:'Eliminare tutta la ruggine, proteggere la lamiera e ripristinare la finitura.',
    time:[['Valutazione',0.3],['Smontaggio e protezioni',0.6],['Rimozione ruggine e preparazione',2.2],['Verniciatura',1.7],['Rimontaggio e controllo',0.6]],
    mats:[['Dischi abrasivi',1,12],['Fondo epossidico',1,24],['Stucco',1,10],['Fondo, base e trasparente',1,60],['Protettivo per scatolati e mascheratura',1,16]],
    parts:[['Clip passaruota',6,1]],
    steps:[
      one('Valutazione','Cosa controlli per primo?','Se la lamiera è forata o indebolita, sondando la zona e guardando anche dal lato interno',
        'Ruggine superficiale si tratta; se la lamiera è passata serve sostituire la parte corrosa.',[
        ['Vernicio sopra la ruggine','La corrosione continua sotto e la vernice si solleva.'],
        ['Guardo solo la macchia esterna','La corrosione spesso è più estesa all\'interno.'],
        ['Riempio tutto con lo stucco','Lo stucco su ruggine non aderisce e trattiene umidità.']]),
      many('Smontaggio e protezione','Cosa smonti o proteggi?','Arco ruota accessibile e parti vicine coperte.',
        [['Ruota anteriore e passaruota','l\'arco va raggiunto anche da dentro'],['Coperture su freni, portiera e faro','polvere di ferro e overspray vanno tenuti fuori']],
        [['Sedili','Non c\'entrano con il parafango.'],['Vetro posteriore','È lontano dalla zona di lavoro.']]),
      paintDpi(),
      many('Attrezzi','Quali attrezzi e prodotti prepari?','Ciclo anticorrosione completo.',
        [['Disco per rimozione ruggine','si deve arrivare a lamiera sana e lucida'],['Fondo epossidico anticorrosione','isola la lamiera nuda da aria e umidità'],
         ['Stucco con indurente','per livellare il solco del graffio'],['Pistola a spruzzo','per fondo, base e trasparente']],
        [['Carta P1500 a mano','È troppo fine: non toglie la ruggine.'],['Silicone','Non protegge dalla corrosione e fa sfogare la vernice.']]),
      order([['Lavare e sgrassare','Si evita di portare sporco e grassi nella lamiera.'],['Togliere tutta la ruggine fino a lamiera sana','Qualsiasi residuo fa ripartire la corrosione.'],
        ['Applicare il fondo epossidico','La lamiera nuda va protetta subito.'],['Stuccare e carteggiare','Si livella sopra il fondo, secondo scheda tecnica.'],
        ['Applicare il fondo riempitivo e carteggiarlo','Uniforma la zona.'],['Applicare base e trasparente','Colore e protezione.'],
        ['Proteggere l\'interno dell\'arco','A verniciatura asciutta si protegge il lato nascosto.']]),
      one('Controllo finale','Cosa verifichi?','Continuità della protezione dentro e fuori, finitura a luce radente, fessure e fissaggi rimontati',
        'Contro la ruggine conta anche il lato che non si vede.',[
        ['Solo il lato esterno','La corrosione riparte da dentro.'],
        ['Lavo ad alta pressione appena spruzzato','La vernice non è ancora indurita.'],
        ['Controllo solo che la ruota giri','Mancano finitura e protezione.']])
    ]}
  ];

  const S = LAB.scenarios = {
    hours: sc => Math.round(sc.time.reduce((a,x)=>a+x[1],0)*10)/10,
    /* costo indicativo senza margine e IVA, con la tariffa preimpostata del preventivo */
    cost: sc => Math.round((S.hours(sc)*45 + sc.mats.concat(sc.parts).reduce((a,x)=>a+x[1]*x[2],0))*100)/100,
    score: errors => Math.max(0, 100-8*errors),
    /* one: ans = opzione; many: ans = opzioni selezionate; order: ans = {done:n, pick:voce} */
    check(step, ans){
      if(step.kind==='one') return ans.ok ? {ok:true, msgs:[step.okMsg]} : {ok:false, msgs:[ans.msg]};
      if(step.kind==='order'){
        const i = step.seq.indexOf(ans.pick);
        return i===ans.done ? {ok:true, msgs:[ans.pick.msg]} : {ok:false, msgs:['Non ancora: prima manca un altro passaggio. '+ans.pick.msg]};
      }
      const wrong = ans.filter(o=>!o.ok), missing = step.opts.filter(o=>o.ok && !ans.includes(o));
      if(!wrong.length && !missing.length) return {ok:true, msgs:[step.okMsg]};
      const msgs = wrong.map(o=>o.t+': '+o.msg);
      if(missing.length) msgs.push(LAB.state.mode==='lezione'
        ? 'Manca ancora qualcosa. Ricorda che '+missing[0].need+'.'
        : 'La scelta è incompleta: elementi mancanti '+missing.length+'.');
      return {ok:false, msgs};
    }
  };

  const money = n => n.toLocaleString('it-IT', {style:'currency', currency:'EUR'});
  const hours = n => n.toLocaleString('it-IT')+' h';

  function list(box){
    box.innerHTML = '<p>Scegli un caso. Ogni scenario ha sei passi e un riepilogo finale.</p>';
    const grid = LAB.el('div','toolgrid');
    LAB.SCENARIOS.forEach(sc=>{
      const b = LAB.el('button','toolcard','<span class="ic">'+LAB.icon(sc.icon)+'</span><span class="t">'+sc.name+'<small>'+sc.damage+'</small></span>');
      b.type = 'button'; b.dataset.sc = sc.id; b.onclick = ()=>run(box, sc); grid.appendChild(b);
    });
    box.appendChild(grid);
  }

  function run(box, source){
    LAB.stopCurrent();
    const sid = 'scenario-'+source.id, mode = LAB.state.mode;
    const sc = Object.assign({}, source, {steps:source.steps.map(s=>Object.assign({}, s, s.seq ? {shown:shuffle(s.seq)} : {shown:shuffle(s.opts)}))});
    let at = 0, errors = 0;
    LAB.state.stationId = sid; LAB.state.exerciseActive = true; LAB.state.restartFn = ()=>run(box, source);
    LAB.newRun(sid);

    box.innerHTML = '<div class="card"><h3>'+sc.name+'</h3><p>'+sc.damage+'</p><p><b>Obiettivo:</b> '+sc.goal+'</p></div><div class="scstep"></div>';
    const host = box.querySelector('.scstep');

    const fail = (title, msgs, key) => { errors++; LAB.logError({station:sid, code:'SCELTA', title:sc.name+': '+title, msg:msgs.join(' '), penalty:8, key}); };

    function show(){
      const step = sc.steps[at];
      host.innerHTML = '<div class="card"><p class="eyebrow">Passo '+(at+1)+' di '+sc.steps.length+' · errori: <span class="scerr">'+errors+'</span></p>'+
        '<h3>'+step.title+'</h3><p>'+step.q+'</p><div class="scopts" role="group" aria-label="'+step.title+'"></div>'+
        '<div class="scfb" role="status" aria-live="polite"></div><div class="scnav"></div></div>';
      const opts = host.querySelector('.scopts'), fb = host.querySelector('.scfb'), nav = host.querySelector('.scnav');
      const say = (ok, msgs) => { fb.className = 'scfb fb '+(ok?'ok':'err'); fb.innerHTML = '<div class="ico">'+LAB.icon(ok?'ok':'err')+'</div><div>'+msgs.join('<br>')+'</div>'; host.querySelector('.scerr').textContent = errors; };
      const next = () => {
        opts.querySelectorAll('button').forEach(b=>{ b.disabled = true; });
        const last = at===sc.steps.length-1;
        const b = LAB.el('button','btn primary', last ? 'Vedi il riepilogo' : 'Avanti');
        b.onclick = ()=>{ if(last) finish(); else { at++; show(); LAB.scrollToEl(host); } };
        nav.innerHTML = ''; nav.appendChild(b); b.focus({preventScroll:true});
      };
      const option = (o, onClick) => { const b = LAB.el('button','tbtn scopt', o.t); b.type = 'button'; b.onclick = ()=>onClick(b); opts.appendChild(b); return b; };

      if(step.kind==='one') step.shown.forEach((o,i)=>option(o, b=>{
        const r = S.check(step, o);
        if(!r.ok){ fail(step.title, r.msgs, at+':'+i); b.disabled = true; b.classList.add('ko'); }
        else b.classList.add('okk');
        say(r.ok, r.msgs); if(r.ok) next();
      }));
      else if(step.kind==='many'){
        const picked = new Set(); let tries = 0;
        step.shown.forEach(o=>{ const b = option(o, ()=>{ picked.has(o) ? picked.delete(o) : picked.add(o); b.classList.toggle('on', picked.has(o)); b.setAttribute('aria-pressed', picked.has(o)); }); b.setAttribute('aria-pressed','false'); });
        const ok = LAB.el('button','btn blue scconfirm','Conferma la scelta'); nav.appendChild(ok);
        ok.onclick = ()=>{
          if(!picked.size) return say(false, ['Seleziona almeno una voce.']);
          const r = S.check(step, Array.from(picked));
          if(!r.ok) fail(step.title, r.msgs, at+':'+(tries++));
          say(r.ok, r.msgs); if(r.ok) next();
        };
      } else {
        let done = 0;
        const seqBox = LAB.el('ol','scseq'); host.querySelector('.card').insertBefore(seqBox, opts);
        step.shown.forEach(o=>option(o, b=>{
          const r = S.check(step, {done, pick:o});
          if(!r.ok){ fail(step.title, r.msgs, at+':'+done+':'+step.seq.indexOf(o)); return say(false, r.msgs); }
          done++; b.disabled = true; b.classList.add('okk'); seqBox.appendChild(LAB.el('li',null,o.t));
          say(true, r.msgs); if(done===step.seq.length){ say(true, [step.okMsg]); next(); }
        }));
      }
    }

    function finish(){
      LAB.state.exerciseActive = false;
      const score = S.score(errors);
      LAB.recordResult({station:sid, kind:'scenario', mode, score, of:100, errors});
      const coins = LAB.coins.exercise(errors, sid);
      const rows = sc.time.map(x=>'<li>'+x[0]+': '+hours(x[1])+'</li>').join('');
      host.innerHTML = '<div class="success"><h2 class="kg">Scenario completato</h2>'+
        '<p class="scres">Punteggio <b>'+score+'/100</b> · errori <b>'+errors+'</b></p><div class="btns"></div></div>'+
        '<div class="card"><h3>Tempi stimati ('+hours(S.hours(sc))+')</h3><ul>'+rows+'</ul>'+
        '<p><b>Costo indicativo:</b> '+money(S.cost(sc))+' tra manodopera (45 €/h), materiali e ricambi, senza margine e IVA. Valore didattico, non di mercato.</p>'+coins+'</div>';
      const bar = host.querySelector('.btns');
      const add = (cls, label, fn) => { const b = LAB.el('button','btn '+cls, label); b.onclick = fn; bar.appendChild(b); };
      add('primary','Torna al percorso', ()=>LAB.showMap());
      add('','Altro scenario', ()=>{ LAB.stopCurrent(); LAB.state.stationId = null; list(box); LAB.emit('nav'); LAB.scrollTop(); });
      add('','Ripeti questo scenario', ()=>run(box, source));
      add('','Fai il preventivo di questo lavoro', ()=>LAB.tools.open('preventivo', source.id));
      LAB.scrollTop();
    }
    show(); LAB.scrollTop();
  }

  LAB.tools.add('scenari', {name:'Scenari reali', icon:'lattoneria', text:'Quattro danni veri da affrontare, con feedback a ogni scelta.',
    render(box, id){ const sc = LAB.SCENARIOS.find(x=>x.id===id); sc ? run(box, sc) : list(box); }});
})();
