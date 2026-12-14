/* ===== INGRESSO: la porta del laboratorio =====
   Foto reali ritagliate sullo stesso telaio: sfondo = corridoio con interno visibile a porta aperta,
   anta = solo il battente chiuso (maniglia a sinistra, cerniere a destra). L'anta ruota verso chi
   guarda intorno alla cerniera destra, come la porta vera. sessionStorage 'lab.entered' ricorda
   l'ingresso per questa scheda (ricarica compresa); "Termina sessione" lo cancella. */
(function(){
  const LAB = window.LAB;

  LAB.isInside = ()=>{ try{ return sessionStorage.getItem('lab.entered')==='1'; }catch(e){ return false; } };

  LAB.showEntrance = function(){
    LAB.state.view = 'door';
    const view = LAB.$('#view'); view.innerHTML = '';
    const box = LAB.el('section','entrance',
      '<div class="doorframe"><div class="doorway">'+
        '<img class="inside-photo" alt="Laboratorio visto dalla porta aperta">'+
        '<div class="door" id="labdoor" aria-hidden="true">'+
          '<img class="leaf-photo" alt="Porta chiusa del Laboratorio Carrozzieri"><span class="door-shade"></span>'+
        '</div>'+
        '<div class="entrance-copy"><h2>INGRESSO LABORATORIO</h2><p>APRI LA PORTA PER ENTRARE E INIZIARE IL PERCORSO.</p></div>'+
      '</div></div>'+
      '<button type="button" class="btn opendoor" aria-label="Apri la porta del laboratorio" aria-expanded="false" aria-controls="labdoor">APRI LA PORTA</button>');
    view.appendChild(box);
    const door = box.querySelector('.door'), btn = box.querySelector('.opendoor');
    const leaf = box.querySelector('.leaf-photo'), inside = box.querySelector('.inside-photo');
    [leaf,inside].forEach(img=>{ img.onload = ()=>img.classList.add('ready'); });
    LAB.setPhoto(inside,'porta-sfondo');  // stessa inquadratura: telaio e soglia allineati
    LAB.setPhoto(leaf,'porta-anta');      // solo anta, senza margini di corridoio

    let opening = false;
    function open(){
      if(opening) return; opening = true;
      try{ sessionStorage.setItem('lab.entered','1'); }catch(e){}
      btn.setAttribute('aria-expanded','true'); box.classList.add('open');
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setTimeout(()=>{
        if(!box.isConnected) return;
        LAB.showMap();
        const main = LAB.$('#pathbox'); main.parentNode.classList.add('arrive');
        main.tabIndex = -1; main.setAttribute('aria-label','Il tuo percorso');
        if(!document.querySelector('.modalbg')) main.focus({preventScroll:true});
      }, still ? 50 : 1750);
    }
    btn.onclick = open; door.onclick = open;
    LAB.emit('nav'); LAB.scrollTop();
  };
})();
