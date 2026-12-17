/* ===== ICONE (SVG inline a tratto, al posto delle emoji) ===== */
(function(){
  const P = {
    guanti:'M7 21v-4l-3-5a1.6 1.6 0 0 1 2.7-1.6L8 12V5a1.5 1.5 0 0 1 3 0v5V4a1.5 1.5 0 0 1 3 0v6V5a1.5 1.5 0 0 1 3 0v6V8a1.5 1.5 0 0 1 3 0v6c0 3-1 4-2 5v2z',
    occhiali:'M3 10h18v3a4 4 0 0 1-7.5 2h-3A4 4 0 0 1 3 13zM3 10l1-4M21 10l-1-4',
    ffp:'M4 9c3-4 13-4 16 0v3c0 4-4 7-8 7s-8-3-8-7zM8 11h8M8 14h8M4 10L2 8M20 10l2-2',
    carboni:'M5 8c3-3 11-3 14 0v4c0 4-3 7-7 7s-7-3-7-7zM6.5 14a2.8 2.8 0 1 0 0 .1M17.5 14a2.8 2.8 0 1 0 0 .1M9 11h6',
    otoprotettori:'M4 15v-3a8 8 0 0 1 16 0v3M3 14h4v6H3zM17 14h4v6h-4z',
    scarpe:'M5 4h6v8l8 3c1.5.6 2 1.5 2 3v2H3V9zM3 17h18',
    tuta:'M8 3l4 3 4-3 4 3-2 5-2-1v11h-3v-6h-2v6H8V10l-2 1-2-5zM12 6v9',
    smontaggio:'M14.5 6.5a4.5 4.5 0 0 0-6 6L3 18l3 3 5.5-5.5a4.5 4.5 0 0 0 6-6l-3 3-3-3z',
    lattoneria:'M14 4l6 6-3 3-6-6zM12.5 8.5L3 18l3 3 9.5-9.5',
    levabolli:'M4 4h16v7H4zM4 7.5h16M12 11v7M8 21h8',
    carteggiatura:'M3 10h18v5H3zM7 10V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v3M4 19h2M9 19h2M14 19h2M19 19h1',
    incartamento:'M10 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16zM10 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6zM14 19l7 1v-7l-3-1',
    verniciatura:'M4 6h11v6H4zM15 7h3v4h-3M9 12l-2 9h4l2-9M7 6V3h5v3M20 6l2-1M20 9h2M20 12l2 1',
    scarica:'M12 4v11M7 11l5 5 5-5M5 20h14',
    uscita:'M10 4H5v16h5M14 8l5 4-5 4M19 12H9',
    moneta:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM15 9.5a3.5 3.5 0 1 0 0 5M7 11h5M7 13h5',
    utente:'M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8zM4 21c1-4 4-6 8-6s7 2 8 6',
    quiz:'M8 4h8v5a4 4 0 0 1-8 0zM8 6H4c0 3 2 5 4 5M16 6h4c0 3-2 5-4 5M12 13v4M8 21h8M9 17h6v4H9z',
    ok:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM8 12l3 3 5-6',
    err:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM8.5 8.5l7 7M15.5 8.5l-7 7',
    info:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM12 11v6M12 7.2v.4',
    stella:'M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.8 6.4 20l1.3-6.2L3 9.5l6.3-.7z',
    /* attrezzi */
    foto:'M4 8h4l2-3h4l2 3h4v11H4zM12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7z',
    telo:'M3 6h18M5 6v12l3-2 4 3 4-3 3 2V6',
    levaplastica:'M5 19L16 8c1-3 3-4 5-4-1 2-1 4-4 5L7 21z',
    cavalletto:'M3 7h18M7 7L4 20M7 7l3 13M17 7l-3 13M17 7l3 13',
    tampone:'M2 13h20v4H2zM5 13v-3h14v3M5 20h1M10 20h1M15 20h1M19 20h1',
    disco:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4zM12 5.5v1M12 17.5v1M5.5 12h1M17.5 12h1',
    saldatrice:'M4 4h9v5H4zM13 6.5h3M16 4v9M16 16l-3 4M16 16l3 4M16 16v5M7 9v4h3V9',
    levigatrice:'M5 8h11l3 4v3H4v-4zM8 8V5h7v3M3 18h18',
    spruzzino:'M8 10h7v11H8zM9 10V6h5v4M14 6l3-2H9v2M19 4h2M19 7h2M19 10h2',
    cartuccia:'M3 9h13v6H3zM16 11h3l3 1-3 1h-3M6 15l-2 6h4l1-6M6 9V6h4v3',
    martello:'M5 5h10v5H5zM15 7h4v1h-4M9 10v11h3V10',
    lampada:'M4 5h16v9H4zM4 8h16M4 11h16M12 14v5M8 20h8',
    colla:'M4 7h11l4 2-4 2H8l-2 9H3l2-9H4zM19 9h3M10 7V4h3v3',
    tira:'M6 4h12M12 4v9M9 9h6M7 17c0-3 10-3 10 0zM5 20h14',
    pdrleva:'M3 5l3-2 2 3-2 2M7 6l10 11c2 2 2 4 4 3',
    perno:'M4 4h9v4H4zM8 8v7M16 6v10l2 4 2-4V6z',
    panno:'M4 6l12-2 4 12-12 4zM8 10l7-1M9 14l7-1',
    lucidatrice:'M5 13h14l1 4H4zM9 13V8h6v5M7 20c3 2 7 2 10 0',
    ir:'M4 4h16v6H4zM8 13v7M12 13v7M16 13v7',
    nastro:'M11 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM11 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5zM18 12v7h4',
    cordolo:'M3 10c3-6 6 2 9-4s6 2 9-2M3 18c3-6 6 2 9-4s6 2 9-2',
    film:'M4 5h13v4H4zM17 5a2 2 0 0 1 0 4M6 9v11l5-3 6 3V9',
    carta:'M6 5a3 3 0 0 0 0 6h14V5zM6 5a3 3 0 0 1 3 3M9 11v9h11v-9',
    sfuma:'M3 8h12v8H3zM17 9v1M19 12v1M17 15v1M21 9v1M21 15v1',
    aria:'M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h8',
    mano:'M7 21v-5l-3-4 2-2 3 3V5h3v6V4h3v7V6h3v8c0 4-2 7-5 7z',
    bilancia:'M4 20h16l-2-9H6zM8 11V8h8v3M9 5h6M10 15h4',
    spatola:'M5 3h14l-2 9H7zM10 12v9h4v-9',
    pressa:'M12 3v12M7 10l5 5 5-5M4 20h16',
    controllo:'M10 4a6 6 0 1 0 0 12a6 6 0 1 0 0-12zM14.5 14.5L21 21M7.5 10l2 2 3.5-4'
  };
  LAB.iconPath = n => P[n]||'';
  /* attrezzo (data-a del pulsante, senza "tool:") -> icona, stazione per stazione */
  const TOOL_PICS = {
    smontaggio:{foto:'foto', telo:'telo', chiave:'smontaggio', leva:'levaplastica', cav:'cavalletto'},
    lattoneria:{tampone:'tampone', scotch:'disco', spot:'saldatrice', disco:'levigatrice', sgr:'spruzzino', stucco:'cartuccia', martello:'martello'},
    levabolli:{lampada:'lampada', colla:'colla', tira:'tira', leva:'pdrleva', tap:'perno'},
    verniciatura:{sgr:'spruzzino', panno:'panno', pistola:'verniciatura', carta:'levigatrice', luc:'lucidatrice', ir:'ir'},
    carteggiatura:{wet:'spruzzino', dry:'panno', grit:'disco', 'sup:blocco':'tampone', 'sup:mano':'mano', 'sup:levigatrice':'levigatrice',
      mix:'bilancia', sz:'spatola', 'cure:aria':'aria', 'cure:ir':'ir', test:'mano', spia:'spruzzino'},
    incartamento:{nastro:'nastro', cordolo:'cordolo', film:'film', carta:'carta', sfuma:'sfuma', 'clean:wet':'spruzzino', 'clean:dry':'panno', 'clean:air':'aria',
      press:'pressa', check:'controllo', spray:'verniciatura'}
  };
  LAB.toolPic = (station, act) => {
    const m = TOOL_PICS[station]||{}, k = String(act).replace(/^tool:/,'');
    return m[k] || m[k.split(':')[0]] || '';
  };
  LAB.toolPics = (box, station) => box.querySelectorAll('[data-a]').forEach(b=>{
    const n = LAB.toolPic(station, b.dataset.a); if(n) b.insertAdjacentHTML('afterbegin', LAB.icon(n,'toolpic'));
  });
  LAB.icon = (n, cls) => '<svg class="ico-s '+(cls||'')+'" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="'+(P[n]||'')+'"/></svg>';
})();
