/* POSTAZIONE 3 - LEVABOLLI (PDR): scheda tecnica + prova tecnica (motore LAB.mountProcedure) */
(function(){
  const B = LAB.B, R = LAB.R, G = LAB.G;
  const DPI = ['guanti','occhiali','scarpe','tuta'];

  const CFG = {
    id:'levabolli',
    pen:{DPI:5, ORDINE:8, ATTREZZO:6, SCELTA:7},
    dpi:DPI,
    tools:{
      lampada:{l:'LAMPADA A RIGHE', sub:'LEGGE IL RIFLESSO'},
      colla:{l:'COLLA A CALDO + FUNGHETTO', sub:'FUNGHETTO IN PLASTICA SEMIRIGIDA'},
      tira:{l:'TIRAFUNGHETTI', sub:'PICCOLE TRAZIONI'},
      leva:{l:'LEVA PDR', sub:'DAL RETRO, DOPO SMONTAGGIO'},
      tap:{l:'MARTELLETTO + PERNO', sub:'TAP-DOWN SUI PUNTI ALTI'}
    },
    steps:[
      {t:'VALUTA IL DANNO', kind:'choice', q:'QUANDO È APPLICABILE IL PDR?',
       txt:'PRIMA DI INIZIARE VALUTA SE LA TECNICA '+B('PDR')+' È APPLICABILE.', tips:['IL TECNICO DEVE LEGGERE LA LAMIERA'],
       opts:[
         {t:'VERNICE ORIGINALE INTEGRA E SOLO UNA RIENTRANZA, SENZA PIEGA VIVA', ok:true},
         {t:'VERNICE CREPATA E LAMIERA STIRATA', ok:false, msg:'CON VERNICE DANNEGGIATA O LAMIERA STIRATA IL PDR NON FUNZIONA.'},
         {t:'PIEGA VIVA SUL BORDO DEL PANNELLO', ok:false, msg:'UNA PIEGA VIVA NON È RIPARABILE CON PDR.'},
         {t:'SEMPRE, QUALUNQUE SIA IL DANNO', ok:false, msg:'IL PDR HA LIMITI PRECISI: VERNICE INTEGRA E LAMIERA NON STIRATA.'}
       ], okMsg:'DANNO ADATTO AL PDR: LA VERNICE È INTEGRA.'},
      {t:'LEGGI IL RIFLESSO', kind:'zone', zone:'dentArea', ok:['lampada'],
       txt:'POSIZIONA LA '+B('LAMPADA A RIGHE')+' E LEGGI COME SI DEFORMANO LE RIGHE SULLA LAMIERA.',
       tips:['LE RIGHE DEFORMATE MOSTRANO IL CENTRO E LA PROFONDITÀ'],
       wrongDefault:'PER LEGGERE LA DEFORMAZIONE SERVE LA '+B('LAMPADA A RIGHE')+'.',
       okMsg:'RIFLESSO LETTO: IL PUNTO PIÙ PROFONDO È IDENTIFICATO.'},
      {t:'SCEGLI L\'ACCESSO', kind:'choice', q:'COME ARRIVI ALLA LAMIERA?',
       txt:'SCEGLI SE LAVORARE DAL RETRO O DAL FRONTE.', tips:['IN QUESTO CASO IL PUNTO DIETRO NON È ACCESSIBILE'],
       opts:[
         {t:'DAL FRONTE, CON COLLA A CALDO E FUNGHETTI', ok:true},
         {t:'FORANDO IL PANNELLO PER FARE PASSARE UNA LEVA', ok:false, msg:'I FORI SI FANNO SOLO SE IL COSTRUTTORE LO PERMETTE; QUI NON SI FA.'},
         {t:'COLPENDO CON IL MARTELLO DA DAVANTI', ok:false, msg:'COLPIRE DA DAVANTI CREA UN ALTO E ROVINA LA VERNICE.'},
         {t:'SALDANDO PERNI SULLA VERNICE', ok:false, msg:'LA SALDATURA SI USA NEL METODO TRADIZIONALE, NON NEL PDR.'}
       ], okMsg:'ACCESSO DAL FRONTE CON FUNGHETTO INCOLLATO.'},
      {t:'INCOLLA IL FUNGHETTO', kind:'zone', zone:'dentLow', ok:['colla'],
       txt:'INCOLLA IL '+B('FUNGHETTO')+' AL CENTRO DELLA RIENTRANZA CON '+B('COLLA A CALDO')+'. ATTENZIONE ALLE '+R('USTIONI')+'.',
       tips:['POCA COLLA, SOLO IL NECESSARIO'],
       wrongDefault:'IL FUNGHETTO SI FISSA CON LA '+B('COLLA A CALDO')+'.',
       okMsg:'FUNGHETTO INCOLLATO NEL PUNTO PIÙ PROFONDO.'},
      {t:'PICCOLE TRAZIONI', kind:'zone', zone:'dentLow', ok:['tira'],
       txt:'TIRA IL FUNGHETTO CON IL '+B('TIRAFUNGHETTI')+' A '+B('PICCOLE TRAZIONI')+'.',
       tips:['MAI TUTTO IN UN COLPO: SI CREA UN ALTO'],
       wrong:{leva:'LA LEVA SERVE DAL RETRO; QUI SI TIRA DAL FRONTE.'},
       wrongDefault:'PER TIRARE IL FUNGHETTO SERVE IL '+B('TIRAFUNGHETTI')+'.',
       okMsg:'LA RIENTRANZA È MOLTO MENO MARCATA.', fx:{dent:.55}},
      {t:'RITMO DEL LAVORO', kind:'choice', q:'COME AVANZI?',
       txt:'SCEGLI IL RITMO GIUSTO DI LAVORO.', tips:['SPINGERE TROPPO CREA UN ALTO'],
       opts:[
         {t:'TANTE PICCOLE TRAZIONI E CONTROLLI CON LA LAMPADA', ok:true},
         {t:'UNA SOLA TRAZIONE FORTE', ok:false, msg:'SI CREA UN ALTO CHE POI È DIFFICILE DA TOGLIERE.'},
         {t:'TIRARE FINCHÉ LA VERNICE SI CREPA', ok:false, msg:'LA VERNICE NON DEVE MAI CREPARSI: SI PERDEREBBE IL VANTAGGIO DEL PDR.'},
         {t:'SPINGERE DAL RETRO COL PIEDE', ok:false, msg:'NON È UNA TECNICA DI LAVORO.'}
       ], okMsg:'RITMO CORRETTO: GRADUALE E CONTROLLATO.'},
      {t:'TAP-DOWN', kind:'zone', zone:'dentArea', ok:['tap'],
       txt:'ELIMINA GLI EVENTUALI '+B('PUNTI ALTI')+' CON MARTELLETTO E PERNO (TAP-DOWN).',
       tips:['COLPI LEGGERI E CONTROLLATI'],
       wrongDefault:'PER RIFINIRE GLI ALTI SERVE IL '+B('MARTELLETTO E PERNO')+'.',
       okMsg:'PUNTI ALTI LIVELLATI.', fx:{dent:.2}},
      {t:'RICONTROLLA CON LA LAMPADA', kind:'zone', zone:'dentArea', ok:['lampada'],
       txt:'RICONTROLLA LE RIGHE CON LA '+B('LAMPADA')+': DEVONO ESSERE DIRITTE.',
       tips:['SE SERVE, RIPETI LE PICCOLE TRAZIONI'],
       wrongDefault:'IL CONTROLLO FINALE SI FA CON LA '+B('LAMPADA A RIGHE')+'.',
       okMsg:'RIGHE DIRITTE: AMMACCATURA RIMOSSA.', fx:{dent:0}},
      {t:'PULISCI I RESIDUI', kind:'choice', q:'COME TOGLI LA COLLA RIMASTA?',
       txt:'ULTIMA OPERAZIONE: PULIZIA.', tips:['LA VERNICE NON DEVE ESSERE GRAFFIATA'],
       opts:[
         {t:'CON UN PRODOTTO ADATTO E UN PANNO, SENZA GRAFFIARE', ok:true},
         {t:'RASCHIANDO CON UNA LAMA DI METALLO', ok:false, msg:'LA LAMA GRAFFIA LA VERNICE.'},
         {t:'CON PAGLIETTA ABRASIVA', ok:false, msg:'LA PAGLIETTA ROVINA LA FINITURA.'},
         {t:'LASCIANDOLA PERCHÉ NON SI VEDE', ok:false, msg:'LA COLLA RESIDUA SI VEDE E ROVINA LA VERNICE.'}
       ], okMsg:'LAVORO COMPLETATO SENZA STUCCO NÉ VERNICE.'}
    ],
    doneTitle:'PDR COMPLETATO',
    doneText:'AMMACCATURA RIMOSSA SENZA STUCCO E SENZA RIVERNICIARE.'
  };

  const def = {
    id:'levabolli', num:3, name:'LEVABOLLI (PDR)', short:'LEVABOLLI (PDR)', icon:'levabolli', color:'#00897b', ready:true,
    mount:function(root){ const h = LAB.mountProcedure(root, CFG); def.unmount = h.unmount; },
    scheda:{
      obiettivi:[
        'RIPARARE AMMACCATURE <span class="kg">SENZA VERNICIARE</span> (PAINTLESS DENT REPAIR, RIPARAZIONE A FREDDO)',
        'USARE LEVE DAL RETRO OPPURE <span class="kb">COLLA E TIRANTI</span> DAL FRONTE',
        'LEGGERE LA DEFORMAZIONE CON LA <span class="kb">LAMPADA A RIGHE</span> (RIFLESSO)',
        'CAPIRE QUANDO IL PDR <span class="kr">NON È APPLICABILE</span> E SCEGLIERE FRA PDR, METODO TRADIZIONALE O SOSTITUZIONE'
      ],
      sequenza:[
        'VALUTARE: <span class="kb">VERNICE INTEGRA?</span> PIEGA VIVA? BORDO? LAMIERA STIRATA? QUANTI DANNI?',
        'POSIZIONARE LA LAMPADA E LEGGERE IL RIFLESSO',
        'ACCEDERE DAL RETRO (SMONTAGGIO PANNELLI INTERNI) O INCOLLARE I FUNGHETTI',
        'LAVORARE CON <span class="kb">TANTE PICCOLE SPINTE O TRAZIONI</span>, MAI TUTTO IN UN COLPO',
        'RIFINIRE CON IL MARTELLETTO E IL PERNO (<span class="kb">TAP-DOWN</span>)',
        'RICONTROLLARE CON LA LAMPADA (E CON PANNELLO ZEBRATO SOTTO LUCE LED), POI PULIRE'
      ],
      dpi:DPI,
      dpiNote:'ATTENZIONE: LA <span class="kr">COLLA A CALDO</span> PUÒ CAUSARE USTIONI.',
      attrezzi:['LEVE PDR DI VARIE LUNGHEZZE','LAMPADA A RIGHE','KIT COLLA E FUNGHETTI IN PLASTICA SEMIRIGIDA','TIRAFUNGHETTI','MARTELLETTO E PERNI PER TAP-DOWN','PISTOLA PER COLLA A CALDO'],
      errori:['SPINGERE TROPPO: <span class="kr">SI CREA UN ALTO</span>','USARLO SU VERNICE CREPATA O SU PIEGHE VIVE','LEGGERE MALE IL RIFLESSO (LAMPADA MAL POSIZIONATA)','USARE TROPPA COLLA SUL PANNELLO','RASCHIARE LA COLLA CON ATTREZZI DURI: <span class="kr">GRAFFI</span>'],
      extra:[
        {t:'PERCHÉ SI SCEGLIE IL PDR', cls:'green', items:[
          'RIPRISTINA LA FORMA ORIGINALE <span class="kg">SENZA STUCCO E SENZA VERNICE</span>',
          'È PIÙ <span class="kb">RAPIDO</span> DELLA STUCCATURA E VERNICIATURA',
          'PREREQUISITO: LA <span class="kr">VERNICE ORIGINALE NON È INTACCATA</span> E C\'È SOLO UNA RIENTRANZA O UN BOZZO',
          'È MOLTO USATO PER I DANNI DA <span class="kb">GRANDINE</span> E LE PICCOLE AMMACCATURE DA PARCHEGGIO',
          'SE I DANNI SONO TROPPO NUMEROSI, SPESSO CONVIENE <span class="kr">SOSTITUIRE IL PEZZO</span>'
        ]},
        {t:'DUE METODI', cls:'', items:[
          '<span class="kb">DAL RETRO</span>: LEVE PDR INFILATE DAL RETRO DEL PANNELLO (SMONTANDO I PANNELLI INTERNI)',
          '<span class="kb">DAL FRONTE</span>: FUNGHETTI IN PLASTICA SEMIRIGIDA INCOLLATI CON COLLA A CALDO E TIRATI CON IL TIRAFUNGHETTI',
          'I COSTRUTTORI POSSONO PERMETTERE FORI DI ACCESSO SOLO IN CERTE ZONE: SEGUIRE LE LINEE GUIDA'
        ]},
        {t:'LA LUCE', cls:'', items:[
          'LA <span class="kb">LAMPADA A RIGHE</span> RIFLETTE RIGHE SULLA LAMIERA: DOVE SI CURVANO C\'È LA DEFORMAZIONE',
          'IL CONTROLLO FINALE SI PUÒ FARE ANCHE CON UN <span class="kb">PANNELLO ZEBRATO</span> SOTTO LUCE LED'
        ]}
      ],
      dati:[
        'ORIGINI DELLA TECNICA: <b>ANNI \'30</b> (PDR, PAINTLESS DENT REPAIR)',
        'CORSO BASE PER TECNICO LEVABOLLI (ESEMPIO WÜRTH ACADEMY): <b>40 ORE</b> IN AULA; TEMI: LUCI, COFANO, INCOLLAGGIO, SMONTAGGIO',
        'FUNGHETTI: <b>PLASTICA SEMIRIGIDA</b>, FISSATI CON <b>COLLA A CALDO</b>'
      ],
      fonti:'<a href="https://motori.quotidiano.net/comefare/levabolli-grandine-carglass.htm" target="_blank" rel="noopener">QUOTIDIANO MOTORI · IL LEVABOLLI</a> · '+
        '<a href="https://www.wuerth.it/academy/wp-content/uploads/2025/01/Scheda_LEVABOLLI.pdf" target="_blank" rel="noopener">WÜRTH ACADEMY · CORSO LEVABOLLI</a> · '+
        '<a href="https://www.partsweb.it/media/CORSO-BALLSYSTEM_art.pdf" target="_blank" rel="noopener">BALLSYSTEM · IL METODO PDR</a> · VEICOLO 3D: CAR CONCEPT © DARMSTADT GRAPHICS GROUP / ERIC CHADWICK, CC BY 4.0 (MODIFICATO) · FOTO DI RISERVA FORNITA DAL DOCENTE'
    }
  };
  LAB.defineStation(def);
})();
