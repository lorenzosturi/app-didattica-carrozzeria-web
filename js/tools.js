/* ===== STRUMENTI DEL LABORATORIO =====
   Card nella schermata del percorso e contenitore comune: da ogni strumento si torna sempre al percorso.
   Uno strumento: LAB.tools.add(id, {name, text, icon, render(box, arg)}) */
(function(){
  const LAB = window.LAB;
  const T = LAB.tools = {
    list:{}, order:[],
    add(id, def){ T.list[id] = def; T.order.push(id); },
    /* riquadro nella home, sotto il percorso */
    render(wrap){
      const sec = LAB.el('section','toolsec');
      sec.appendChild(LAB.el('h3','sect','Strumenti del laboratorio'));
      const grid = LAB.el('div','toolgrid');
      T.order.forEach(id=>{
        const d = T.list[id];
        const b = LAB.el('button','toolcard','<span class="ic">'+LAB.icon(d.icon)+'</span><span class="t">'+d.name+'<small>'+d.text+'</small></span>');
        b.type = 'button'; b.dataset.tool = id; b.onclick = ()=>T.open(id);
        grid.appendChild(b);
      });
      sec.appendChild(grid); wrap.appendChild(sec);
    },
    open(id, arg){
      const d = T.list[id], st = LAB.state;
      LAB.stopCurrent();
      st.view = 'tool'; st.stationId = null; st.exerciseActive = false; st.needed = []; st.restartFn = null;
      document.body.classList.remove('inex');
      const view = LAB.$('#view'); view.innerHTML = '';
      const box = LAB.el('div','station tool');
      const head = LAB.el('div','sthead');
      const back = LAB.el('button','btn back','<span aria-hidden="true">←</span> Torna al percorso');
      back.onclick = ()=>LAB.showMap();
      head.appendChild(back);
      head.appendChild(LAB.el('h2',null,'<span class="num">Strumenti del laboratorio</span> '+d.name));
      box.appendChild(head);
      const content = LAB.el('div'); box.appendChild(content); view.appendChild(box);
      d.render(content, arg);
      LAB.emit('nav'); LAB.emit('dpi'); LAB.scrollTop();
    }
  };
})();
