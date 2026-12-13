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
    stella:'M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.8 6.4 20l1.3-6.2L3 9.5l6.3-.7z'
  };
  LAB.iconPath = n => P[n]||'';
  LAB.icon = (n, cls) => '<svg class="ico-s '+(cls||'')+'" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="'+(P[n]||'')+'"/></svg>';
})();
