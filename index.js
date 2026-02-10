const readline = require('node:readline');

process.stdout.write('\x1b]0;Analizzatore 1AI\x07');

const asciiTitle = `
     /\               (_)              | |                 /_ ( )   /\   |_   _|
    /  \   _ __   __ _| |_ __________ _| |_ ___  _ __ ___   | |/   /  \    | |  
   / /\ \ | '_ \ / _\` | | |_  /_  / _\` | __/ _ \| '__/ _ \  | |   / /\ \   | |  
  / ____ \| | | | (_| | | |/ / / / (_| | || (_) | | |  __/  | |  / ____ \ _| |_ 
 /_/    \_\_| |_|\__,_|_|_/___/___\__,_|\__\___/|_|  \___|  |_| /_/    \_\_____|
                                                                                
                                                                                `;

const congiunzioniSubordinate = [
  'che',
  'perché',
  'poiché',
  'siccome',
  'quando',
  'mentre',
  'se',
  'affinché',
  'benché',
  'nonostante',
  'dato che',
  'visto che',
  'dopo che',
  'prima che',
  'finché'
];

const congiunzioniCoordinate = [
  'e',
  'ma',
  'oppure',
  'o',
  'quindi',
  'infatti',
  'perciò',
  'tuttavia'
];

const tipiSubordinate = {
  che: 'Subordinata completiva (tipo generico)',
  perché: 'Subordinata causale',
  poiché: 'Subordinata causale',
  siccome: 'Subordinata causale',
  quando: 'Subordinata temporale',
  mentre: 'Subordinata temporale',
  se: 'Subordinata condizionale',
  affinché: 'Subordinata finale',
  benché: 'Subordinata concessiva',
  nonostante: 'Subordinata concessiva',
  'dato che': 'Subordinata causale',
  'visto che': 'Subordinata causale',
  'dopo che': 'Subordinata temporale',
  'prima che': 'Subordinata temporale',
  finché: 'Subordinata temporale'
};

const tipiCoordinate = {
  e: 'Coordinata copulativa',
  ma: 'Coordinata avversativa',
  oppure: 'Coordinata disgiuntiva',
  o: 'Coordinata disgiuntiva',
  quindi: 'Coordinata conclusiva',
  infatti: 'Coordinata esplicativa',
  perciò: 'Coordinata conclusiva',
  tuttavia: 'Coordinata avversativa'
};

function pulisciTesto(testo) {
  return testo
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[“”]/g, '"')
    .replace(/[’]/g, "'");
}

function dividiProposizioni(testo) {
  const connettivi = [...congiunzioniSubordinate, ...congiunzioniCoordinate]
    .sort((a, b) => b.length - a.length)
    .map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

  const pattern = new RegExp(`(,|;|:|\\.|\\?|!|\\b(?:${connettivi.join('|')})\\b)`, 'gi');
  const tokens = testo.split(pattern).filter(Boolean).map((t) => t.trim()).filter(Boolean);

  const proposizioni = [];
  let corrente = '';

  for (const token of tokens) {
    if (/^(,|;|:|\.|\?|!)$/i.test(token)) {
      if (corrente) {
        proposizioni.push(corrente.trim());
        corrente = '';
      }
      continue;
    }

    if (congiunzioniSubordinate.includes(token.toLowerCase()) || congiunzioniCoordinate.includes(token.toLowerCase())) {
      if (corrente) {
        proposizioni.push(corrente.trim());
      }
      corrente = token;
      continue;
    }

    corrente += (corrente ? ' ' : '') + token;
  }

  if (corrente) {
    proposizioni.push(corrente.trim());
  }

  return proposizioni;
}

function classificaProposizione(proposizione) {
  const testo = proposizione.toLowerCase();

  const subordinata = congiunzioniSubordinate.find((c) => testo.startsWith(c + ' '));
  if (subordinata) {
    return `${tipiSubordinate[subordinata]} (introdotta da "${subordinata}")`;
  }

  const coordinata = congiunzioniCoordinate.find((c) => testo.startsWith(c + ' '));
  if (coordinata) {
    return `${tipiCoordinate[coordinata]} (introdotta da "${coordinata}")`;
  }

  const subordinataInterna = congiunzioniSubordinate.find((c) => testo.includes(` ${c} `));
  if (subordinataInterna) {
    return `Principale con ${tipiSubordinate[subordinataInterna].toLowerCase()} (introdotta da "${subordinataInterna}")`;
  }

  const coordinataInterna = congiunzioniCoordinate.find((c) => testo.includes(` ${c} `));
  if (coordinataInterna) {
    return `Principale con ${tipiCoordinate[coordinataInterna].toLowerCase()} (introdotta da "${coordinataInterna}")`;
  }

  return 'Principale (o reggente)';
}

function analizzaPeriodo(frase) {
  const testoPulito = pulisciTesto(frase);

  if (!testoPulito) {
    return {
      errore: 'Inserisci almeno una frase valida.'
    };
  }

  const proposizioni = dividiProposizioni(testoPulito);

  if (proposizioni.length === 0) {
    return {
      errore: 'Non sono riuscito a trovare proposizioni nella frase.'
    };
  }

  const analisi = proposizioni.map((p, i) => ({
    numero: i + 1,
    testo: p,
    tipo: classificaProposizione(p)
  }));

  return {
    fraseOriginale: testoPulito,
    totaleProposizioni: analisi.length,
    proposizioni: analisi
  };
}

function stampaRisultato(risultato) {
  if (risultato.errore) {
    console.log(`\n⚠️ ${risultato.errore}`);
    return;
  }

  console.log('\n--- RISULTATO ANALISI DEL PERIODO ---');
  console.log(`Frase: ${risultato.fraseOriginale}`);
  console.log(`Numero proposizioni trovate: ${risultato.totaleProposizioni}`);

  risultato.proposizioni.forEach((p) => {
    console.log(`\n[${p.numero}] ${p.testo}`);
    console.log(`Tipo: ${p.tipo}`);
  });
}

function avviaCLI() {
  console.clear();
  console.log(asciiTitle);
  console.log('\nAnalizzatore 1AI - Analisi del periodo in italiano');
  console.log('Scrivi una frase complessa e premi INVIO per analizzarla.');
  console.log('Digita "esci" per chiudere il programma.\n');

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  const chiedi = () => {
    rl.question('Inserisci il periodo > ', (input) => {
      if (input.trim().toLowerCase() === 'esci') {
        console.log('\nGrazie per aver usato Analizzatore 1AI!');
        console.log('dev by danuz(fs)');
        rl.close();
        return;
      }

      const risultato = analizzaPeriodo(input);
      stampaRisultato(risultato);
      console.log('\n-------------------------------------\n');
      console.log('dev by danuz(fs)');
      chiedi();
    });
  };

  chiedi();
}

avviaCLI();
