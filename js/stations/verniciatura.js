/* POSTAZIONE 6 - VERNICIATURA (FONDO / BASE / TRASPARENTE): scheda tecnica + prova tecnica (motore LAB.mountProcedure) */
(function(){
  const B = LAB.B, R = LAB.R, G = LAB.G;
  const SAND = ['guanti','occhiali','ffp','scarpe','tuta'];
  const SPRAY = ['guanti','occhiali','carboni','scarpe','tuta'];

  const CFG = {
    id:'verniciatura',
    pen:{DPI:5, ORDINE:8, ATTREZZO:6, SCELTA:7},
    dpi:SPRAY,
    tools:{
      sgr:{l:'SGRASSANTE + PANNO', sub:'PRODOTTO DEL PRODUTTORE VERNICE'},
      panno:{l:'PANNO ANTIPOLVERE', sub:'DOPO LO SGRASSAGGIO'},
      pistola:{l:'PISTOLA A SPRUZZO', sub:'FONDO / BASE / TRASPARENTE'},
      carta:{l:'CARTEGGIATURA FONDO', sub:'ORBITALE + GRANA FINE'},
      luc:{l:'PASTA LUCIDANTE', sub:'FAST CUT PLUS + ULTRAFINA'},
      ir:{l:'LAMPADE IR / FORNO', sub:'ESSICCAZIONE FORZATA'}
    },
    steps:[
      {t:'SGRASSA LA PORTIERA', kind:'zone', zone:'door', ok:['sgr'], dpi:SPRAY,
       txt:'SGRASSA LA PORTIERA CON UN '+B('PRODOTTO CONSIGLIATO DAL PRODUTTORE DELLA VERNICE')+'.',
       tips:['POI ASCIUTTA CON PANNO PULITO','NIENTE MANI NUDE SUL PANNELLO'],
       wrongDefault:'PRIMA DI TUTTO SERVE LO '+B('SGRASSANTE')+' E UN PANNO.',
       okMsg:'PORTIERA SGRASSATA.'},
      {t:'PANNO ANTIPOLVERE', kind:'zone', zone:'door', ok:['panno'], dpi:SAND,
       txt:'PASSA IL '+B('PANNO ANTIPOLVERE')+' PRIMA DI APPLICARE IL FONDO.',
       tips:['DOPO LO SGRASSAGGIO, NON PRIMA'],
       wrongDefault:'IL PASSAGGIO CORRETTO ORA È IL '+B('PANNO ANTIPOLVERE')+'.',
       okMsg:'ULTIME PARTICELLE TOLTE.'},
      {t:'ARIA E CABINA', kind:'choice', q:'COSA CONTROLLI PRIMA DI ENTRARE IN CABINA PER SPRUZZARE?', dpi:SPRAY,
       txt:'PRIMA DI SPRUZZARE CONTROLLI L\'AMBIENTE: SCEGLI LA RISPOSTA GIUSTA.', tips:['AREA, ATTREZZI, ARIA, CABINA E INDUMENTI PULITI'],
       opts:[
         {t:'ARIA COMPRESSA PULITA E FILTRATA, CABINA PULITA CON DIRT TRAP, TUTA PULITA', ok:true},
         {t:'ARIA DEL COMPRESSORE DIRETTA, SENZA FILTRI', ok:false, msg:'ACQUA E OLIO NELL\'ARIA CAUSANO BOLLE E OCCHI DI PESCE.'},
         {t:'CABINA SPORCA, TANTO LA VERNICE COPRE', ok:false, msg:'LA POLVERE SI DEPOSITA SULLA VERNICE FRESCA E SI VEDE.'},
         {t:'MAGLIONE DI LANA E MANI NUDE', ok:false, msg:'LE FIBRE E IL GRASSO CONTAMINANO LA VERNICE.'}
       ], okMsg:'AMBIENTE PRONTO: ARIA PULITA E CABINA IN ORDINE.'},
      {t:'FONDO', kind:'zone', zone:'door', ok:['pistola'], dpi:SPRAY,
       txt:'APPLICA IL '+B('FONDO')+' CON LA PISTOLA: SERVE A UNIFORMARE LA SUPERFICIE E RIEMPIRE LE PICCOLE IMPERFEZIONI.',
       tips:['PISTOLA PERPENDICOLARE, DISTANZA COSTANTE'],
       wrongDefault:'IL FONDO SI APPLICA CON LA '+B('PISTOLA A SPRUZZO')+', NON CON ALTRI ATTREZZI.',
       okMsg:'FONDO APPLICATO.'},
      {t:'CARTEGGIA IL FONDO', kind:'zone', zone:'door', ok:['carta'], dpi:SAND,
       txt:'QUANDO IL FONDO È ASCIUTTO, '+B('CARTEGGIALO')+' PER AVERE UNA SUPERFICIE LISCIA.',
       tips:['CARTEGGIA A MANO O CON ORBITALE'],
       wrongDefault:'PER LISCIARE IL FONDO SERVE LA '+B('CARTEGGIATURA')+'.',
       okMsg:'FONDO CARTEGGIATO.'},
      {t:'SGRASSA E PANNO DI NUOVO', kind:'zone', zone:'door', ok:['panno'], dpi:SAND,
       txt:'PULISCI DI NUOVO CON IL '+B('PANNO ANTIPOLVERE')+' PRIMA DELLA BASE.',
       tips:['LA POLVERE DI CARTEGGIATURA ROVINA LA BASE'],
       wrongDefault:'PRIMA DELLA BASE SERVE IL '+B('PANNO ANTIPOLVERE')+'.',
       okMsg:'SUPERFICIE PULITA PER LA BASE.'},
      {t:'TECNICA DELLA PISTOLA', kind:'choice', q:'COME TIENI LA PISTOLA PER LA BASE?', dpi:SPRAY,
       txt:'SCEGLI LA TECNICA CORRETTA DI SPRUZZATURA.', tips:['VALE ANCHE SULLE CURVE'],
       opts:[
         {t:'PERPENDICOLARE, DISTANZA COSTANTE E PASSATE SOVRAPPOSTE', ok:true},
         {t:'INCLINATA E AVVICINANDOSI NELLE CURVE', ok:false, msg:'DISTANZA E ANGOLO VARIABILI DANNO SPESSORI E COLORE DIVERSI.'},
         {t:'MOLTO VICINA PER FARE PRIMA', ok:false, msg:'TROPPO VICINA: COLATURE E BUCCIA D\'ARANCIA.'},
         {t:'MOLTO LONTANA, DA UNA SOLA PASSATA', ok:false, msg:'TROPPO LONTANA: SPRUZZO ASCIUTTO E SUPERFICIE OPACA.'}
       ], okMsg:'TECNICA CORRETTA.'},
      {t:'BASE (COLORE)', kind:'zone', zone:'door', ok:['pistola'], dpi:SPRAY,
       txt:'APPLICA LA '+B('BASE ROSSA')+' A MANI SOVRAPPOSTE CON LA PISTOLA.',
       tips:['MANI SOTTILI E REGOLARI'],
       wrongDefault:'LA BASE SI APPLICA CON LA '+B('PISTOLA A SPRUZZO')+'.',
       okMsg:'BASE APPLICATA.', fx:{coat:'base'}},
      {t:'EVAPORAZIONE TRA LE MANI', kind:'choice', q:'TRA UNA MANO DI BASE E L\'ALTRA, COSA FAI?', dpi:SPRAY,
       txt:'GESTISCI IL TEMPO TRA LE MANI.', tips:['SCHEDA TECNICA DEL PRODUTTORE'],
       opts:[
         {t:'RISPETTO IL TEMPO DI EVAPORAZIONE (FLASH-OFF) DELLA SCHEDA TECNICA', ok:true},
         {t:'DO LA MANO SUCCESSIVA SUBITO', ok:false, msg:'SOLVENTI INTRAPPOLATI: BOLLE E OPACITÀ.'},
         {t:'ASPETTO UN GIORNO INTERO', ok:false, msg:'TROPPO TEMPO: PROBLEMI DI ADESIONE TRA GLI STRATI.'},
         {t:'LUCIDO LA BASE', ok:false, msg:'LA BASE NON SI LUCIDA TRA UNA MANO E L\'ALTRA.'}
       ], okMsg:'EVAPORAZIONE RISPETTATA.'},
      {t:'TRASPARENTE', kind:'zone', zone:'door', ok:['pistola'], dpi:SPRAY,
       txt:'APPLICA IL '+B('TRASPARENTE')+'. PREPARA SOLO LA QUANTITÀ NECESSARIA: INIZIA SUBITO A REAGIRE.',
       tips:['SCEGLI LA TAZZA DEL FORMATO ADATTO'],
       wrongDefault:'IL TRASPARENTE SI APPLICA CON LA '+B('PISTOLA A SPRUZZO')+'.',
       okMsg:'TRASPARENTE APPLICATO.', fx:{coat:'clear'}},
      {t:'ESSICCAZIONE', kind:'zone', zone:'door', ok:['ir'], dpi:SPRAY,
       txt:'ESSICCA CON '+B('LAMPADE IR / FORNO')+' RISPETTANDO TEMPERATURA E TEMPO DEL PRODUTTORE.',
       tips:['UN\'ESSICCAZIONE UNIFORME FACILITA LA FINITURA'],
       wrongDefault:'PER ESSICCARE SERVONO '+B('LAMPADE IR / FORNO')+', SECONDO LA SCHEDA.',
       okMsg:'VERNICE INDURITA.'},
      {t:'FINITURA E LUCIDATURA', kind:'zone', zone:'door', ok:['luc'], dpi:SAND,
       txt:'SE SERVE, LUCIDA CON PASTA ABRASIVA (FAST CUT PLUS EXTREME, POI ULTRAFINA SE).',
       tips:['SOLO A TRASPARENTE INDURITO'],
       wrongDefault:'LA FINITURA SI FA CON '+B('PASTA LUCIDANTE')+', SOLO DOPO L\'INDURIMENTO.',
       okMsg:'LAVORO COMPLETATO CON FINITURA LUCIDA.'}
    ],
    doneTitle:'VERNICIATURA COMPLETATA',
    doneText:'PORTIERA VERNICIATA: SGRASSATURA, FONDO, BASE, TRASPARENTE, ESSICCAZIONE E LUCIDATURA.'
  };

  const def = {
    id:'verniciatura', num:6, name:'VERNICIATURA (FONDO / BASE / TRASPARENTE)', short:'VERNICIATURA', icon:'verniciatura', color:'#c62828', ready:true,
    mount:function(root){ const h = LAB.mountProcedure(root, CFG); def.unmount = h.unmount; },
    scheda:{
      obiettivi:[
        '<span class="kb">FONDO</span>: UNIFORMARE LA SUPERFICIE E RIEMPIRE LE PICCOLE IMPERFEZIONI (CARTEGGIABILE)',
        '<span class="kb">BASE</span>: DARE COLORE ED EFFETTO (METALLIZZATO, PERLATO) CON MANI REGOLARI',
        '<span class="kb">TRASPARENTE</span>: PROTEGGERE E DARE BRILLANTEZZA',
        'RISPETTARE I <span class="kr">TEMPI DI EVAPORAZIONE</span> (FLASH-OFF) E LE SCHEDE TECNICHE',
        'LAVORARE IN UN AMBIENTE PULITO: <span class="kb">AREA, ATTREZZI, CABINA, ARIA E INDUMENTI</span>'
      ],
      sequenza:[
        'PROTEGGERSI (DPI) E PREPARARE LA CABINA: FILM <span class="kb">DIRT TRAP</span> E ARIA COMPRESSA PULITA',
        '<span class="kb">SGRASSARE</span> CON PRODOTTO DEL PRODUTTORE E PASSARE IL <span class="kb">PANNO ANTIPOLVERE</span>',
        'APPLICARE IL FONDO, LASCIARLO ESSICCARE E <span class="kb">CARTEGGIARLO</span>; PULIRE DI NUOVO',
        'SCEGLIERE IL COLORE (CODICE O SPETTROFOTOMETRO) E FARE UNA PROVA CON CARTA <span class="kb">SPRAYOUT</span>',
        'APPLICARE LA <span class="kb">BASE</span> A MANI SOVRAPPOSTE, RISPETTANDO IL <span class="kr">FLASH-OFF</span>',
        'APPLICARE IL <span class="kb">TRASPARENTE</span> (SOLO LA QUANTITÀ NECESSARIA)',
        'ESSICCARE SECONDO LA SCHEDA E, SE SERVE, <span class="kg">LUCIDARE</span>'
      ],
      dpi:SPRAY,
      dpiNote:'IN CABINA SI USA IL <span class="kr">RESPIRATORE CON FILTRI A CARBONI ATTIVI</span> (O PROTEZIONE INTEGRALE): LA FFP NON PROTEGGE DAI VAPORI DEI SOLVENTI. TUTA E GUANTI IN <span class="kb">NITRILE</span>.',
      attrezzi:['PISTOLA A SPRUZZO (UGELLI 0,9-2,0 MM)','SISTEMA PPS: TAZZA, LINER E COPERCHIO CON FILTRO','CABINA DI VERNICIATURA E FILM DIRT TRAP','PANNO ANTIPOLVERE E SGRASSANTE','CARTA SPRAYOUT E LUCE PER CONFRONTO COLORE','LAMPADE IR / FORNO','PASTE LUCIDANTI (FAST CUT PLUS EXTREME, ULTRAFINA SE)'],
      errori:[
        'TEMPI DI EVAPORAZIONE NON RISPETTATI: <span class="kr">BOLLE E OPACITÀ</span>',
        'DISTANZA O ANGOLO DELLA PISTOLA SBAGLIATI: <span class="kr">COLATURE O BUCCIA D\'ARANCIA</span>',
        'IMPUREZZE NELL\'ARIA O SULLA SUPERFICIE: <span class="kr">GRANELLI</span>',
        'GRASSO O SILICONE: <span class="kr">OCCHI DI PESCE</span>',
        'TRASPARENTE PREPARATO IN ECCESSO: SPRECO (REAGISCE SUBITO)',
        'USARE LA FFP IN CABINA AL POSTO DEI CARBONI ATTIVI'
      ],
      extra:[
        {t:'PROCESSO DI APPLICAZIONE DELLA VERNICE (3M)', cls:'green', items:[
          '<span class="kb">SICUREZZA</span>: RESPIRATORE RIUTILIZZABILE CON PROTEZIONE DEL VISO, TUTA, GUANTI IN NITRILE',
          '<span class="kb">CABINA</span>: FILM DIRT TRAP, ARIA PULITA (AIRCARE ACU-03), TUTE PROTETTIVE',
          '<span class="kb">COLORE</span>: FAST CUT PLUS EXTREME PER ESPORRE LA SUPERFICIE E CONFRONTARE; ULTRAFINA SE (TAPPO BLU); COLOUR CHECK LIGHT II',
          '<span class="kb">SGRASSA</span> CON PRODOTTO DEL PRODUTTORE E PULISCI CON PANNO ANTIPOLVERE',
          '<span class="kb">BASE</span>: TAZZA PPS SERIE 2.0 (850 / 650 / 400 / 200 ML); IL FILTRO È NEL COPERCHIO',
          'FINE BASE: SCOLLEGA L\'ARIA, CAPOVOLGI LA PISTOLA E LASCIA RIFLUIRE LA VERNICE NEL LINER',
          '<span class="kb">TRASPARENTE</span>: FORMATO GIUSTO (REAZIONE RAPIDA, NON SPRECARE)',
          '<span class="kb">ESSICCAZIONE FORZATA</span> SECONDO IL PRODUTTORE; POI FINITURA E LUCIDATURA'
        ]},
        {t:'TECNICA DELLA PISTOLA', cls:'', items:[
          'PISTOLA <span class="kb">PERPENDICOLARE</span> ALLA SUPERFICIE',
          'DISTANZA E VELOCITÀ <span class="kb">COSTANTI</span>',
          '<span class="kb">SOVRAPPORRE</span> UNA PARTE DI OGNI PASSATA',
          'REGOLARE IL <span class="kb">VENTAGLIO</span> IN BASE ALL\'AREA',
          'SULLE CURVE, SEGUIRE LA FORMA SENZA CAMBIARE DISTANZA'
        ]},
        {t:'DIFETTI COMUNI', cls:'', items:[
          '<span class="kr">COLATURE</span>: TROPPO MATERIALE O PASSATE LENTE',
          '<span class="kr">BUCCIA D\'ARANCIA</span>: DISTANZA, PRESSIONE O VISCOSITÀ SBAGLIATE',
          '<span class="kr">OCCHI DI PESCE</span>: SILICONE O GRASSO SULLA SUPERFICIE',
          '<span class="kr">OPACITÀ / BOLLE</span>: MANI SENZA FLASH-OFF',
          '<span class="kr">NUVOLATURA</span> SUI METALLIZZATI: PASSATE IRREGOLARI'
        ]}
      ],
      dati:[
        'UGELLI PSG 2 (COLORE → MM): <b>BIANCO 0,9 · GIALLO 1,1 · BLU 1,2 · VERDE 1,3 · ARANCIONE 1,4 · VIOLA 1,6 · TRASPARENTE 1,8 · ROSSO 2,0</b>',
        'TAZZE PPS SERIE 2.0: <b>850 ML (GRANDE) · 650 ML (STANDARD) · 400 ML (MIDI) · 200 ML (MINI)</b>',
        'FILM <b>DIRT TRAP</b>: INSTALLA DAL BASSO VERSO L\'ALTO; NON ALLUNGARE, NON SOVRAPPORRE',
        'TUTA 3M ESEMPIO: <b>4540+</b> · ARIA: <b>AIRCARE ACU-03</b>',
        'LUCIDATURA: <b>PERFECT-IT FAST CUT PLUS EXTREME</b>, POI <b>ULTRAFINA SE</b> (TAPPO BLU)'
      ],
      fonti:'<a href="https://multimedia.3m.com/mws/media/1860590O/cpc-3m-painting-italian.pdf" target="_blank" rel="noopener">3M · PROCESSO DI APPLICAZIONE DELLA VERNICE</a> · '+
        '<a href="https://multimedia.3m.com/mws/media/1877628O/3m-dirt-trap-protection-system-italian-tds.pdf" target="_blank" rel="noopener">3M · DIRT TRAP</a> · '+
        '<a href="https://multimedia.3m.com/mws/media/2232782O/coatings-and-nozzle-size-quick-reference-guide-for-3m-performance-spray-gun-it.pdf" target="_blank" rel="noopener">3M · GUIDA UGELLI PSG</a> · '+
        '<a href="https://www.orientation.ch/fr/it/professioni/carrozziere-a-verniciatore-trice-afc" target="_blank" rel="noopener">ORIENTATION.CH · CARROZZIERE VERNICIATORE AFC</a> · VEICOLO 3D: CAR CONCEPT © DARMSTADT GRAPHICS GROUP / ERIC CHADWICK, CC BY 4.0 (MODIFICATO) · FOTO DI RISERVA FORNITA DAL DOCENTE'
    }
  };
  LAB.defineStation(def);
})();
