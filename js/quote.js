/* ===== PREVENTIVO DIDATTICO =====
   Calcoli in centesimi interi. Margine sul totale di manodopera, materiali e ricambi; IVA sull'imponibile. */
(function(){
  const LAB = window.LAB;
  const MAX = {hours:1000, rate:1000, margin:300, vat:100, qty:10000, price:100000};

  /* "1,5" → 1.5 · "1.234,50" → 1234.5 · vuoto → 0 · non valido, negativo o oltre il massimo → NaN */
  function num(v, max){
    let s = String(v==null?'':v).trim().replace(/\s|€|%/g,'');
    if(!s) return 0;
    if(s.includes(',')) s = s.replace(/\./g,'').replace(',','.');
    if(!/^\d+(\.\d+)?$|^\.\d+$/.test(s)) return NaN;
    const n = Number(s);
    return n<=max ? n : NaN;
  }
  const cents = x => Math.round((x+Number.EPSILON)*100);

  /* q = {hours, rate, margin, vat, mats:[{desc,qty,price}], parts:[...]}. Importi del risultato in centesimi. */
  function calc(q){
    const errors = [];
    const val = (v, max, label) => { const n = num(v, max); if(Number.isNaN(n)) errors.push(label+': numero da 0 a '+max.toLocaleString('it-IT')+'.'); return n; };
    const hours = val(q.hours, MAX.hours, 'Ore di manodopera'), rate = val(q.rate, MAX.rate, 'Tariffa oraria'),
      margin = val(q.margin, MAX.margin, 'Margine'), vat = val(q.vat, MAX.vat, 'IVA');
    const rows = (list, kind) => list.map((r,i)=>{
      const qty = val(r.qty, MAX.qty, kind+' riga '+(i+1)+', quantità'), price = val(r.price, MAX.price, kind+' riga '+(i+1)+', prezzo');
      return {desc:r.desc, qty, price, total:cents(qty*price)};
    });
    const mats = rows(q.mats, 'Materiali'), parts = rows(q.parts, 'Ricambi');
    const sum = a => a.reduce((t,r)=>t+r.total, 0);
    const labor = cents(hours*rate), matTot = sum(mats), partTot = sum(parts), sub = labor+matTot+partTot;
    const marginTot = Math.round(sub*margin/100), net = sub+marginTot, vatTot = Math.round(net*vat/100);
    return {errors, hours, rate, margin, vat, mats, parts, labor, matTot, partTot, sub, marginTot, net, vatTot, total:net+vatTot};
  }
  const euro = c => (c/100).toLocaleString('it-IT', {style:'currency', currency:'EUR'});
  const dec = n => n.toLocaleString('it-IT', {maximumFractionDigits:4});

  /* separatore ";" (Excel italiano). Le celle che iniziano come formule vengono neutralizzate. */
  function csv(title, r){
    const cell = v => { let s = String(v==null?'':v); if(/^[=+\-@\t\r]/.test(s)) s = "'"+s; return '"'+s.replace(/"/g,'""')+'"'; };
    const money = c => (c/100).toFixed(2).replace('.',',');
    const line = (...a) => a.map(cell).join(';');
    const out = [line('Preventivo didattico (indicativo)', title), line('Tipo','Descrizione','Quantità','Prezzo unitario','Importo'),
      line('Manodopera','Ore di lavoro', dec(r.hours), dec(r.rate), money(r.labor))];
    r.mats.forEach(x=>out.push(line('Materiale', x.desc, dec(x.qty), dec(x.price), money(x.total))));
    r.parts.forEach(x=>out.push(line('Ricambio', x.desc, dec(x.qty), dec(x.price), money(x.total))));
    [['Subtotale', r.sub],['Margine '+dec(r.margin)+'%', r.marginTot],['Imponibile', r.net],['IVA '+dec(r.vat)+'%', r.vatTot],['Totale', r.total]]
      .forEach(x=>out.push(line(x[0],'','','', money(x[1]))));
    return out.join('\r\n');
  }
  LAB.quote = {num, calc, euro, csv};

  const rowsOf = a => a.map(x=>({desc:x[0], qty:String(x[1]), price:String(x[2]).replace('.',',')}));
  function preset(id){
    const sc = LAB.SCENARIOS.find(x=>x.id===id);
    return sc ? {title:sc.name, hours:String(LAB.scenarios.hours(sc)).replace('.',','), mats:rowsOf(sc.mats), parts:rowsOf(sc.parts)}
      : {title:'Voci libere', hours:'1', mats:[{desc:'',qty:'1',price:'0'}], parts:[]};
  }
  const attr = s => String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');

  function render(box, id){
    let q = Object.assign({rate:'45', margin:'15', vat:'22'}, preset(id||LAB.SCENARIOS[0].id));
    const field = (k, label) => '<label>'+label+'<input data-k="'+k+'" inputmode="decimal" value="'+attr(q[k])+'"></label>';
    box.innerHTML = '<p class="notice">Strumento didattico: prezzi, tempi e tariffa sono esempi modificabili, non un listino né un preventivo valido per un cliente.</p>'+
      '<div class="card noprint"><label class="wide">Intervento<select class="qpreset">'+
      LAB.SCENARIOS.map(s=>'<option value="'+s.id+'">'+s.name+'</option>').join('')+'<option value="libero">Voci libere</option></select></label>'+
      '<div class="qfields">'+field('hours','Ore di manodopera')+field('rate','Tariffa oraria (€)')+field('margin','Margine (%)')+field('vat','IVA (%)')+'</div>'+
      '<h3>Materiali</h3><div class="qrows" data-list="mats"></div><button type="button" class="btn" data-add="mats">+ Aggiungi materiale</button>'+
      '<h3>Ricambi</h3><div class="qrows" data-list="parts"></div><button type="button" class="btn" data-add="parts">+ Aggiungi ricambio</button></div>'+
      '<div class="scfb fb err qerr noprint" role="alert" hidden></div>'+
      '<div class="card qsum" aria-live="polite"></div>'+
      '<div class="qactions noprint"><button type="button" class="btn blue qprint">Stampa il riepilogo</button><button type="button" class="btn qcsv">Scarica CSV</button></div>';
    const $ = s => box.querySelector(s);
    $('.qpreset').value = LAB.SCENARIOS.some(s=>s.id===id) ? id : id ? 'libero' : LAB.SCENARIOS[0].id;

    function drawRows(){
      ['mats','parts'].forEach(list=>{
        const host = box.querySelector('[data-list="'+list+'"]');
        const input = (r,i,k,label,mode) => '<label>'+label+'<input data-list="'+list+'" data-i="'+i+'" data-f="'+k+'" inputmode="'+mode+'" maxlength="80" value="'+attr(r[k])+'"></label>';
        host.innerHTML = q[list].map((r,i)=>'<div class="qrow">'+input(r,i,'desc','Descrizione','text')+input(r,i,'qty','Quantità','decimal')+
          input(r,i,'price','Prezzo (€)','decimal')+'<button type="button" class="btn" data-del="'+list+'" data-i="'+i+'" aria-label="Rimuovi la riga '+(i+1)+'">Rimuovi</button></div>').join('')||'<p>Nessuna voce.</p>';
      });
    }
    function update(){
      const r = calc(q), bad = r.errors.length>0;
      $('.qerr').hidden = !bad; $('.qerr').innerHTML = r.errors.join('<br>');
      $('.qprint').disabled = $('.qcsv').disabled = bad;
      box.querySelectorAll('input').forEach(i=>{
        const k = i.dataset.f||i.dataset.k; if(k==='desc') return;
        const max = MAX[k]; i.setAttribute('aria-invalid', Number.isNaN(num(i.value, max)));
      });
      const e = c => bad ? '—' : euro(c);
      const items = (list, kind) => list.map(x=>'<tr><td>'+(attr(x.desc)||kind)+' × '+(bad?'—':dec(x.qty))+'</td><td>'+e(x.total)+'</td></tr>').join('');
      const tr = (label, c, cls) => '<tr class="'+(cls||'')+'"><th scope="row">'+label+'</th><td>'+e(c)+'</td></tr>';
      $('.qsum').innerHTML = '<h3>Riepilogo · '+attr(q.title)+'</h3><table><tbody>'+
        tr('Manodopera '+(bad?'':'('+dec(r.hours)+' h × '+euro(cents(r.rate))+')'), r.labor)+
        items(r.mats,'Materiale')+items(r.parts,'Ricambio')+
        tr('Materiali', r.matTot)+tr('Ricambi', r.partTot)+tr('Margine '+(bad?'':dec(r.margin)+'%'), r.marginTot)+
        tr('Totale imponibile', r.net, 'qnet')+tr('IVA '+(bad?'':dec(r.vat)+'%'), r.vatTot, 'qvat')+tr('Totale', r.total, 'qtot')+
        '</tbody></table><p>Preventivo didattico e indicativo'+(LAB.student?' · studente: '+attr(LAB.student):'')+'.</p>';
    }

    box.addEventListener('input', onInput);
    function onInput(ev){
      const t = ev.target; if(t.tagName!=='INPUT') return;
      if(t.dataset.k) q[t.dataset.k] = t.value; else q[t.dataset.list][+t.dataset.i][t.dataset.f] = t.value;
      update();
    }
    box.onclick = ev=>{
      const t = ev.target.closest('button'); if(!t) return;
      if(t.dataset.add){ q[t.dataset.add].push({desc:'',qty:'1',price:'0'}); drawRows(); update(); }
      else if(t.dataset.del){ q[t.dataset.del].splice(+t.dataset.i,1); drawRows(); update(); }
      else if(t.classList.contains('qprint')) window.print();
      else if(t.classList.contains('qcsv')){
        const r = calc(q); if(r.errors.length) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob(['﻿'+csv(q.title, r)], {type:'text/csv;charset=utf-8'}));
        a.download = 'preventivo-didattico.csv'; document.body.appendChild(a); a.click(); a.remove();
      }
    };
    $('.qpreset').onchange = ev=>{
      Object.assign(q, preset(ev.target.value));
      box.querySelector('[data-k="hours"]').value = q.hours; drawRows(); update();
    };
    drawRows(); update();
  }

  LAB.tools.add('preventivo', {name:'Preventivo didattico', icon:'moneta', text:'Ore, materiali, ricambi, margine e IVA: totale da stampare o scaricare.', render});
})();
