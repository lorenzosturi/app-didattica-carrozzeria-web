/* POSTAZIONE 1 - SMONTAGGIO: scheda tecnica + prova tecnica sulla portiera (motore LAB.mountProcedure) */
(function(){
  const B = LAB.B, R = LAB.R, G = LAB.G;
  const DPI = ['guanti','occhiali','scarpe','tuta'];

  const CFG = {
    id:'smontaggio',
    pen:{DPI:5, ORDINE:8, ATTREZZO:6, SCELTA:7},
    dpi:DPI,
    zones:['handle','trim','mirror','fender'],
    tools:{
      foto:{l:'FOTOCAMERA / TELEFONO', sub:'DOCUMENTA PRIMA DI SMONTARE'},
      telo:{l:'TELO + NASTRO', sub:'PROTEGGE LA VERNICE VICINA'},
      chiave:{l:'CHIAVI, BUSSOLE, CACCIAVITI', sub:'VITI E FISSAGGI'},
      leva:{l:'LEVA IN PLASTICA', sub:'PER CLIP E MODANATURE'},
      cav:{l:'CAVALLETTO PULITO', sub:'SUPPORTO PER LA PORTIERA'}
    },
    steps:[
      {t:'BATTERIA E SCHEDA', kind:'choice', q:'PRIMA DI TOCCARE ALZACRISTALLI, ALTOPARLANTI E AIRBAG...',
       txt:'LEGGI LA '+B('SCHEDA DEL COSTRUTTORE')+' E DECIDI COME PROTEGGERE L\'IMPIANTO ELETTRICO.', tips:['L\'AIRBAG LATERALE SI TROVA NELLA PORTIERA'],
       opts:[
         {t:'LEGGO LA SCHEDA E SCOLLEGO I MORSETTI DELLA BATTERIA', ok:true},
         {t:'SMONTO SUBITO: AL MASSIMO RISCOLLEGO DOPO', ok:false, msg:'RISCHI DI CORTOCIRCUITO O ATTIVAZIONE DI SISTEMI DI SICUREZZA.'},
         {t:'TOLGO SOLO IL FUSIBILE DELL\'AUTORADIO', ok:false, msg:'NON BASTA: IL RISCHIO RIGUARDA TUTTI I CIRCUITI DELLA PORTIERA.'},
         {t:'LASCIO IL MOTORE ACCESO', ok:false, msg:'ASSURDO E PERICOLOSO: SERVE L\'IMPIANTO SPENTO.'}
       ], okMsg:'BATTERIA SCOLLEGATA E SCHEDA LETTA.'},
      {t:'FOTOGRAFA IL PEZZO', kind:'zone', zone:'door', ok:['foto'],
       txt:'FOTOGRAFA LA PORTIERA E I COLLEGAMENTI '+B('PRIMA')+' DI SMONTARE.',
       tips:['TI AIUTA A RIMONTARE NELLO STESSO ORDINE'],
       wrongDefault:'PRIMA DI SMONTARE SERVE DOCUMENTARE: USA LA '+B('FOTOCAMERA')+'.',
       okMsg:'FOTO SCATTATE: ORDINE DEI PEZZI DOCUMENTATO.'},
      {t:'PROTEGGI LA VERNICE VICINA', kind:'zone', zone:'fender', ok:['telo'],
       txt:'COPRI IL '+B('PARAFANGO')+' VICINO CON TELO E NASTRO PER NON GRAFFIARLO.',
       tips:['LA VERNICE SANA NON DEVE SUBIRE DANNI'],
       wrongDefault:'PER PROTEGGERE LA VERNICE SERVE '+B('TELO E NASTRO')+'.',
       okMsg:'PARAFANGO PROTETTO.'},
      {t:'SPECCHIETTO', kind:'zone', zone:'mirror', ok:['chiave'],
       txt:'SMONTA LO '+B('SPECCHIETTO')+': SVITA I FISSAGGI E SCOLLEGA IL CONNETTORE ELETTRICO.',
       tips:['NON TIRARE I CAVI'],
       wrongDefault:'VITI E FISSAGGI SI TOLGONO CON '+B('CHIAVI E CACCIAVITI')+', NON CON UNA LEVA.',
       okMsg:'SPECCHIETTO SMONTATO E CONNETTORE SCOLLEGATO.'},
      {t:'MANIGLIA ESTERNA', kind:'zone', zone:'handle', ok:['chiave'],
       txt:'SMONTA LA '+B('MANIGLIA')+' SVITANDO LE VITI DI FISSAGGIO.',
       tips:['LE VITI SONO SPESSO NASCOSTE DIETRO COPERTURE'],
       wrongDefault:'LA MANIGLIA SI SMONTA CON '+B('CHIAVI E CACCIAVITI')+'.',
       okMsg:'MANIGLIA SMONTATA.'},
      {t:'MODANATURA E CLIP', kind:'zone', zone:'trim', ok:['leva'],
       txt:'SGANCIA LA '+B('MODANATURA')+' CON UNA '+B('LEVA IN PLASTICA')+'.',
       tips:['IL CACCIAVITE IN METALLO GRAFFIA E ROMPE LE CLIP'],
       wrong:{chiave:'IL CACCIAVITE IN METALLO GRAFFIA LA VERNICE E ROMPE LE CLIP: SERVE UNA '+B('LEVA IN PLASTICA')+'.'},
       wrongDefault:'LE CLIP SI SGANCIANO CON UNA '+B('LEVA IN PLASTICA')+'.',
       okMsg:'MODANATURA SGANCIATA SENZA DANNI.'},
      {t:'CONNETTORI E CAVI', kind:'choice', q:'COME SCOLLEGHI I CABLAGGI?',
       txt:'PRIMA DI STACCARE I PEZZI COLLEGATI, SCEGLI COME TRATTARE I '+B('CONNETTORI')+'.', tips:['NIENTE STRAPPI'],
       opts:[
         {t:'SGANCIO I CONNETTORI E NON TIRO MAI I CAVI', ok:true},
         {t:'TIRO I CAVI FINCHÉ SI STACCANO', ok:false, msg:'I CAVI SI STRAPPANO E SI ROVINANO I CONTATTI.'},
         {t:'TAGLIO I CAVI E LI RISALDO DOPO', ok:false, msg:'NON È UNA PRATICA CORRETTA: SI ROVINA L\'IMPIANTO.'},
         {t:'LASCIO I CAVI TESI SENZA SOSTEGNO', ok:false, msg:'I CAVI VANNO SOSTENUTI E NON TIRATI.'}
       ], okMsg:'CONNETTORI SGANCIATI CORRETTAMENTE.'},
      {t:'VITI E CLIP', kind:'choice', q:'DOVE METTI VITI E CLIP SMONTATE?',
       txt:'ORDINE PER IL RIMONTAGGIO.', tips:['NESSUNA VITE AVANZATA'],
       opts:[
         {t:'IN CONTENITORI ETICHETTATI, PER PEZZO', ok:true},
         {t:'TUTTE INSIEME IN UNA SCATOLA', ok:false, msg:'MISCHIARE LE VITI DI PEZZI DIVERSI È UN ERRORE FREQUENTE.'},
         {t:'IN TASCA', ok:false, msg:'SI PERDONO O SI MISCHIANO.'},
         {t:'SUL PAVIMENTO DELL\'OFFICINA', ok:false, msg:'VITI E CLIP SI PERDONO E SI SPORCANO.'}
       ], okMsg:'VITERIA ORDINATA.'},
      {t:'APPOGGIA LA PORTIERA', kind:'zone', zone:'door', ok:['cav'],
       txt:'APPOGGIA LA PORTIERA SU UN '+B('CAVALLETTO PULITO')+', MAI SUL PAVIMENTO.',
       tips:['LA VERNICE E LE GUARNIZIONI SI SPORCANO E SI ROVINANO'],
       wrongDefault:'LA PORTIERA VA APPOGGIATA SU UN '+B('CAVALLETTO')+'.',
       okMsg:'PORTIERA SU CAVALLETTO: PRONTA PER LA LAVORAZIONE.'}
    ],
    doneTitle:'SMONTAGGIO COMPLETATO',
    doneText:'PEZZI SMONTATI IN ORDINE, VITERIA CATALOGATA E PORTIERA PRONTA PER LA RIPARAZIONE.'
  };

  const def = {
    id:'smontaggio', num:1, name:'SMONTAGGIO', short:'SMONTAGGIO', icon:'smontaggio', color:'#455a64', ready:true,
    mount:function(root){ const h = LAB.mountProcedure(root, CFG); def.unmount = h.unmount; },
    scheda:{
      obiettivi:[
        'ACCEDERE ALLA ZONA DANNEGGIATA <span class="kb">SMONTANDO I COMPONENTI</span> (PARAURTI, FANALI, MANIGLIE, MODANATURE, PANNELLI)',
        'EVITARE MASCHERATURE COMPLESSE E <span class="kg">VERNICIARE ANCHE I BORDI</span> DEL PANNELLO',
        'NON DANNEGGIARE CLIP, CABLAGGI, SENSORI E VERNICE SANA',
        'RIMONTARE TUTTO NELLO STESSO ORDINE, SENZA VITI AVANZATE'
      ],
      sequenza:[
        'LEGGERE LA SCHEDA DEL COSTRUTTORE E <span class="kr">SCOLLEGARE LA BATTERIA</span> SE SI TOCCANO ELETTRONICA O AIRBAG',
        '<span class="kb">FOTOGRAFARE</span> IL PEZZO PRIMA DI SMONTARLO',
        'PROTEGGERE LA VERNICE VICINA CON TELI E NASTRO',
        'SVITARE LE VITI (SPESSO NASCOSTE DIETRO COPERTURE) E SGANCIARE LE CLIP CON <span class="kb">LEVE IN PLASTICA</span>',
        'SCOLLEGARE I <span class="kr">CONNETTORI</span> (SENZA TIRARE I CAVI) E IL CAVO DI APERTURA',
        'RIPORRE VITI E CLIP IN <span class="kb">CONTENITORI ETICHETTATI</span>',
        'APPOGGIARE I PEZZI SU CAVALLETTI O SUPPORTI PULITI; RIMONTARE <span class="kg">A RITROSO</span>'
      ],
      dpi:DPI,
      dpiNote:'GUANTI E SCARPE ANTINFORTUNISTICHE: BORDI TAGLIENTI E PEZZI PESANTI (PORTIERE).',
      attrezzi:['SET DI CHIAVI E BUSSOLE','CACCIAVITI','LEVE E ESTRATTORI PER CLIP IN PLASTICA','CONTENITORI ETICHETTATI PER LA VITERIA','CAVALLETTI PER PORTE E PARAURTI','FOTOCAMERA O TELEFONO'],
      errori:['FORZARE LE CLIP: <span class="kr">SI ROMPONO</span>','MISCHIARE LE VITI DI PEZZI DIVERSI','TIRARE I CABLAGGI SENZA SCOLLEGARE I CONNETTORI','APPOGGIARE I PEZZI VERNICIATI SUL PAVIMENTO','NON SCOLLEGARE LA BATTERIA PRIMA DI TOCCARE AIRBAG E CIRCUITI'],
      extra:[
        {t:'SMONTAGGIO DEL PANNELLO INTERNO DI UNA PORTIERA', cls:'green', items:[
          '<span class="kb">1</span> SCOLLEGA I MORSETTI DELLA BATTERIA',
          '<span class="kb">2</span> RIMUOVI LE COPERTURE IN PLASTICA CON UNA LEVA E SVITA TUTTE LE VITI',
          '<span class="kb">3</span> SOLLEVA IL PANNELLO VERSO L\'ALTO PER SGANCIARLO DAL BORDO VICINO AL VETRO',
          '<span class="kb">4</span> SCOLLEGA I CONNETTORI DEI COMANDI ALZACRISTALLI, DEGLI ALTOPARLANTI E IL CAVO DI APERTURA',
          '<span class="kb">5</span> RIMONTA RIPETENDO LE FASI IN ORDINE INVERSO E RICOLLEGANDO I CONNETTORI'
        ]},
        {t:'COSA PROTEGGERE', cls:'', items:[
          'VERNICE VICINA: TELI E NASTRO',
          'CLIP E FERMI: SOLO LEVE IN PLASTICA',
          'CONNETTORI: SI SGANCIANO, NON SI TIRANO',
          'PEZZI VERNICIATI: SU CAVALLETTI PULITI'
        ]}
      ],
      fonti:'<a href="https://www.scegliauto.com/video/chevrolet/tutorial/157248/" target="_blank" rel="noopener">SCEGLIAUTO · PANNELLO INTERNO PORTIERA</a> · '+
        '<a href="https://club.auto-doc.it/pdf-manuals/club/vw/passat-3b2/door-lock/pdf/IT-come-cambiare-serratura-porta-della-parte-anteriore-su-vw-passat-3b2-guida-alla-sostituzione.pdf" target="_blank" rel="noopener">AUTO-DOC · SOSTITUZIONE SERRATURA PORTIERA</a> · VEICOLO 3D: CAR CONCEPT © DARMSTADT GRAPHICS GROUP / ERIC CHADWICK, CC BY 4.0 (MODIFICATO) · FOTO DI RISERVA FORNITA DAL DOCENTE'
    }
  };
  LAB.defineStation(def);
})();
