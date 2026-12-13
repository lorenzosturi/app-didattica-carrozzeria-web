/* ===== INGRESSO: la porta del laboratorio =====
   Il percorso non viene disegnato finché la porta non è aperta. sessionStorage 'lab.entered' ricorda l'ingresso
   per questa scheda del browser (ricarica compresa); "Termina sessione" lo cancella. */
(function(){
  const LAB = window.LAB;
  const PHOTO = 'img/porta-lab.jpg';   // foto vera della porta: se manca resta la porta disegnata

  LAB.isInside = ()=>{ try{ return sessionStorage.getItem('lab.entered')==='1'; }catch(e){ return false; } };

  LAB.showEntrance = function(){
    LAB.state.view = 'door';
    const view = LAB.$('#view'); view.innerHTML = '';
    const box = LAB.el('section','entrance',
      '<h2>INGRESSO LABORATORIO</h2><p>APRI LA PORTA PER ENTRARE E INIZIARE IL PERCORSO.</p>'+
      '<div class="doorframe"><div class="doorway">'+
        '<div class="inside" aria-hidden="true"></div>'+
        '<div class="door" id="labdoor" aria-hidden="true"><div class="dwin"></div>'+
          '<div class="dsign">LABORATORIO<br>CARROZZERIA</div><div class="dhandle"></div><div class="dkick"></div></div>'+
      '</div></div>'+
      '<button type="button" class="btn opendoor" aria-label="Apri la porta del laboratorio" aria-expanded="false" aria-controls="labdoor">APRI LA PORTA</button>');
    view.appendChild(box);
    const door = box.querySelector('.door'), btn = box.querySelector('.opendoor');

    const img = new Image(); img.alt = '';
    img.onload = ()=>{ // la porta prende le proporzioni della foto: niente tagli per gli scatti verticali
      if(img.naturalHeight) box.style.setProperty('--ratio', Math.min(.8, Math.max(.45, img.naturalWidth/img.naturalHeight)));
      door.appendChild(img);
    };
    img.src = PHOTO;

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
      }, still ? 50 : 1600);
    }
    btn.onclick = open; door.onclick = open;
    LAB.emit('nav'); LAB.scrollTop();
  };
})();
