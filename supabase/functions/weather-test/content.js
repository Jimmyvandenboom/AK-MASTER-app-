export const goals = {
  weather: '§1 · Weerelementen herkennen en weer van klimaat onderscheiden',
  temperature: '§2 · Temperatuurverschillen verklaren',
  pressure: '§3 · Luchtdruk en wind verklaren',
  rain: '§4 · Het ontstaan van neerslag verklaren',
  circulation: '§5 · Mondiale luchtcirculatie verklaren',
  charts: '§6 · Klimaatgrafieken lezen en vergelijken',
};

const choice = (id, goal, text, options, correct, feedback, source) =>
  ({ id, goal, text, options, answer: options[correct], points: 1, type: 'choice', feedback, source });
const input = (id, goal, text, accepted, feedback, source) =>
  ({ id, goal, text, accepted, answer: accepted[0], points: 1, type: 'text', feedback, source });
const open = (id, goal, text, criteria, answer, feedback, source) =>
  ({ id, goal, text, criteria, answer, points: criteria.length, type: 'open', feedback, source });
const ce = (question, number, pages, sources) => ({
  ...question,
  ce: { year: 2019, period: 2, number, pages, sources },
  source: 'ce',
});

export const questions = [
  { id: 'w1', goal: 'weather', text: 'Noem vier weerelementen.', type: 'elements', points: 4, accepted: ['temperatuur', 'neerslag', 'wind', 'luchtdruk', 'bewolking'], answer: 'Vier verschillende uit temperatuur, neerslag, wind, luchtdruk en bewolking.', feedback: 'Een weerelement kun je meten of waarnemen. Regen en sneeuw horen allebei bij neerslag. Een dubbel begrip telt één keer.' },
  choice('w2', 'weather', 'Vanmiddag regent het in Den Haag. Gaat dit over het weer of over het klimaat?', ['Het klimaat', 'Het weer'], 1, 'Vanmiddag gaat over de toestand van de lucht op één plaats en een kort moment.'),
  choice('w3-context', 'weather',
    'In januari is het in Vlissingen gemiddeld 5 °C en in Groningen gemiddeld 3 °C, gemeten over dezelfde dertig jaar. Op 12 januari om 14.00 uur is het in Groningen 9 °C en in Vlissingen 6 °C. Welke conclusie kun je trekken?',
    [
      'Groningen heeft warmere januarimaanden, want daar is de temperatuur op 12 januari het hoogst.',
      'Vlissingen heeft warmere januarimaanden, dus in Groningen moet de temperatuurmeting van die middag fout zijn.',
      'Vlissingen heeft gemiddeld warmere januarimaanden, maar op dat meetmoment is Groningen warmer.',
      'Het verschil tussen beide steden is in januari gemiddeld 3 °C, want 9 min 6 is 3.',
    ], 2, 'Vergelijk 5 °C met 3 °C voor het klimaat en 9 °C met 6 °C voor het weer op dat moment. Een afzonderlijke meting kan afwijken van het langjarig gemiddelde.'),
  choice('w4', 'temperature', 'Welke zonnestralen verwarmen hetzelfde stuk aardoppervlak het sterkst?', ['Stralen die schuin invallen', 'Stralen die bijna loodrecht invallen', 'De invalshoek maakt geen verschil'], 1, 'Bij een hoge zonnestand valt dezelfde hoeveelheid energie op een kleiner oppervlak.'),
  input('w5', 'pressure', 'Hoe heet een lijn die plaatsen met gelijke luchtdruk verbindt?', ['isobaar', 'isobaren'], 'Een isobaar verbindt gelijke luchtdruk. Een isotherm verbindt gelijke temperatuur.'),
  input('w6', 'rain', 'Hoe heet de overgang van waterdamp naar vloeibare druppels?', ['condensatie', 'condenseren'], 'Wolkdruppels ontstaan door condensatie. Verdamping is de omgekeerde overgang.'),
  choice('w7', 'temperature', 'Welke plaats krijgt bij gelijke bewolking per vierkante meter het meeste zonlicht?', ['Plaats A', 'Plaats B', 'Evenveel'], 0, 'Vergelijk 68° en 18°. De bundel van plaats A valt op een kleiner oppervlak.', 'sun'),
  open('w8', 'temperature', 'Plaats A en B krijgen evenveel uren zon. Leg met de invalshoeken uit waarom de bodem bij B minder sterk opwarmt.', ['B heeft een kleinere invalshoek / de stralen komen schuiner binnen.', 'Dezelfde energie wordt over meer oppervlak verspreid, dus er is minder energie per m².'], 'Bij B vallen de stralen schuiner in. Hun energie wordt daardoor over een groter oppervlak verspreid en elke m² warmt minder sterk op.', 'Het aantal zonuren is gelijk. Leg het verband tussen invalshoek, verlicht oppervlak en energie per m².', 'sun'),
  choice('w9', 'pressure', 'Waar verwacht je de meeste wind, bij P of Q? Kies ook de reden.', ['P, de isobaren liggen daar dichter bij elkaar.', 'Q, de isobaren liggen daar verder uit elkaar.', 'Q, de luchtdruk is daar lager.'], 0, 'Bij P is het drukverschil over dezelfde afstand groter. De absolute waarde van de luchtdruk bepaalt de windkracht niet.', 'isobars'),
  choice('w10', 'pressure', 'Welke richting zou lucht bij het aardoppervlak op bewegen als je draaiing van de aarde en wrijving wegdenkt?', ['Van L naar H', 'Over een isobaar zonder die te kruisen', 'Van H naar L'], 2, 'Het verschil in luchtdruk drijft lucht van hoge naar lage druk. In werkelijkheid buigt de wind af.', 'isobars'),
  choice('w11-rain-type', 'rain', 'Welk soort neerslag valt aan de helling bij Westdorp?', ['Convectieneerslag (stijgingsregen)', 'Frontale neerslag', 'Stuwingsneerslag'], 2, 'Volg de pijl vanaf zee. De berg dwingt vochtige lucht omhoog. De lucht koelt af en waterdamp condenseert. Omdat het reliëf de lucht omhoog dwingt, is dit stuwingsneerslag.', 'mountain'),
  open('w12', 'rain', 'Leg in twee stappen uit waarom aan de westkant van deze berg wolken ontstaan.', ['Vochtige lucht wordt tegen de westhelling omhoog geduwd en koelt af.', 'De waterdamp condenseert tot waterdruppels.'], 'De vochtige zeelucht stijgt tegen de westhelling en koelt af. Bij voldoende afkoeling condenseert waterdamp tot wolkdruppels.', 'Noem zowel het afkoelen bij het stijgen als de overgang van damp naar druppeltjes.', 'mountain'),
  choice('w13', 'circulation', 'Waar past een zone met veel stijgende lucht en buien het best?', ['Bij 30° N', 'Bij 30° Z', 'Rond de evenaar'], 2, 'Bij 0° wijzen de pijlen omhoog. Daar stijgt sterk verwarmde, vaak vochtige lucht.', 'circulation'),
  choice('w14', 'circulation', 'Waarom liggen rond 30° breedte veel droge gebieden?', ['De lucht daalt, warmt op en wolken vormen moeilijk.', 'De lucht stijgt, koelt af en maakt wolken.', 'De zon staat er het hele jaar laag.'], 0, 'De neerwaartse pijlen bij 30° tonen dalende lucht. Dalende lucht warmt op en vormt moeilijk wolken.', 'circulation'),
  input('w15', 'charts', 'Bereken het verschil tussen de warmste en koudste maand van Duinwijk in °C.', ['15', '15 °c', '15 graden'], 'Gebruik de temperatuurlijn. Augustus is 19 °C en januari 4 °C. Het verschil is 15 °C.', 'climate'),
  choice('w16', 'charts', 'Welke plaats heeft de grootste jaarlijkse temperatuurschommeling? Gebruik de temperatuurlijnen.', ['Duinwijk, daar valt meer neerslag.', 'Landerd, daar is het verschil tussen warmste en koudste maand groter.', 'Beide zijn gelijk.'], 1, 'Landerd gaat van −3 naar 23 °C (26 °C verschil). Duinwijk gaat van 4 naar 19 °C (15 °C verschil).', 'climate'),
  ce({ id: 'w17', goal: 'pressure', text: 'Beoordeel de drie uitspraken bij de satellietfoto in bron 1.', type: 'statements', statements: ['Boven Nederland ligt een depressie.', 'Boven Nederland valt stijgingsneerslag.', 'Lucht stroomt van een hogedrukgebied naar een lagedrukgebied.'], answer: ['Juist', 'Onjuist', 'Juist'], points: 2, criteria: ['3 juist = 2 punten, 2 juist = 1 punt, anders 0.'], feedback: 'Het wolkenpatroon wijst op een depressie met frontale neerslag. Het luchtdrukverschil drijft lucht van hoge naar lage druk.' }, 1, [2], 'Bron 1 · Satellietfoto'),
  ce(open('w18', 'pressure', 'Welke van de twee weerkaarten past bij het weerbericht over zware windstoten? Onderbouw je keuze met de luchtdruklijnen bij Nederland.', ['Kaart 2 én dichter bij elkaar liggende isobaren bij Nederland (groot drukverschil over korte afstand).'], 'Weerkaart 2. Bij Nederland liggen de isobaren dicht bij elkaar, waardoor het er hard waait.', 'Vergelijk de afstand tussen de lijnen bij Nederland. Alleen het kaartnummer noemen levert geen punt op.'), 3, [2, 3], 'Bron 2 en 3 · Weerbericht en weerkaarten'),
  ce(choice('w19', 'charts', 'Koppel elke Spaanse stad aan de juiste klimaatgrafiek. De volgorde in elk antwoord is Córdoba, Murcia, Santander.', ['P, Q, R', 'P, R, Q', 'Q, P, R', 'Q, R, P'], 3, 'Santander ligt aan de noordkust en past bij de nattere grafiek P. Murcia ligt in het drogere zuidoosten en hoort bij R. Córdoba hoort bij Q.'), 5, [4], 'Bron 4 en 5 · Spanje en Portugal en klimaatgrafieken'),
  ce(choice('w20', 'temperature', 'Nome heeft een landklimaat en Barrow een toendraklimaat. Welke van de drie klimaatfactoren verklaart het verschil volgens de bronnen?', ['Geen van de drie', 'Alleen afstand tot zee', 'Hoogteligging en afstand tot zee', 'Alleen breedteligging', 'Breedteligging en afstand tot zee', 'Alle drie'], 3, 'Beide plaatsen liggen laag en aan zee. Barrow ligt verder naar het noorden, waar de zon gemiddeld lager staat.'), 10, [10], 'Bron 11 en 12 · Alaska en klimaatgrafieken'),
  { ...choice('w21', 'pressure', 'Bij welke meetlijn verwacht je meer wind? Bereken eerst het luchtdrukverschil per 100 km.', ['Bij A: 8 hPa per 100 km, tegen 4 bij B.', 'Bij B: 12 hPa per 100 km, tegen 8 bij A.', 'Bij B: het totale drukverschil is daar groter.', 'Evenveel: de laagste druk is in beide gevallen 1000 hPa.'], 0,
    'Bij A is het verschil 8 hPa over 100 km. Bij B is het 12 hPa over 300 km, dus 4 hPa per 100 km. Bij verder gelijke omstandigheden geeft de steilere drukgradiënt bij A meer wind.', 'pressureCase'), challenge: true },
  { ...open('w22', 'rain', 'Voorspel welk dorp op dag 2 de meeste regen krijgt. Leg uit waarom de plaats met de meeste regen wisselt én waarom het aan de andere kant van de berg dan meestal droger is.',
    ['Oostdorp: door de veranderde wind wordt vochtige lucht nu aan de oosthelling omhoog geduwd, koelt af en condenseert.', 'Aan de westkant daalt de lucht en warmt die op, waardoor wolken en neerslag minder makkelijk ontstaan.'],
    'Op dag 2 krijgt Oostdorp de meeste regen. Vochtige oostenwind wordt tegen de oosthelling omhoog geduwd; de lucht koelt af en waterdamp condenseert. Aan de westkant daalt de lucht en warmt die op, waardoor het daar meestal droger blijft.',
    'Begin bij de nieuwe windrichting. Beschrijf daarna wat met de temperatuur en condensatie aan beide kanten gebeurt.', 'mountainSwitch'), challenge: true },
  { ...choice('w23', 'temperature', 'Het hoogtestation is 5,0 °C koeler dan het kuststation. Gebruik de afgesproken afkoeling met hoogte. Welke conclusie is het best onderbouwd?',
    ['Hoogte verklaart 3,6 °C; de overige 1,4 °C moet door de zee komen.', 'Hoogte verklaart 5,0 °C: er is geen andere verklaring nodig.', 'Hoogte verklaart naar schatting 3,6 °C; de bron toont niet waardoor de overige 1,4 °C komt.', 'Hoogte verklaart 4,2 °C, want het bergstation ligt op 700 m.'], 2,
    'Het hoogteverschil is 600 m, niet 700 m. Volgens het model is 6 × 0,6 = 3,6 °C toe te schrijven aan hoogte. Het resterende verschil is 1,4 °C. Uit één vergelijking weet je niet of dat door zee, wind, bewolking of iets anders komt.', 'altitudeCase'), challenge: true },
  { ...open('w24', 'circulation', 'Verklaar waarom station K in juli veel natter is dan in januari. Gebruik de ligging van de tropische regenzone in beide maanden én leg uit hoe daar regen ontstaat.',
    ['In juli ligt de tropische zone met stijgende lucht bij K; in januari ligt deze zone ten zuiden van K.', 'Warme vochtige lucht stijgt, koelt af en condenseert, waardoor regen ontstaat.'],
    'In juli ligt de zone rond 12° N, dicht bij K op 10° N. Dan stijgt daar warme vochtige lucht, die afkoelt en condenseert. In januari ligt de zone rond 8° Z en dus ver van K.',
    'Vergelijk eerst de breedtegraden. Leg daarna uit wat er met de vochtige lucht gebeurt wanneer zij opstijgt.', 'seasonalBelt'), challenge: true },
  { ...choice('w25', 'charts', 'Beide plaatsen hebben jaarlijks evenveel neerslag. Welke plaats heeft het grootste risico op een watertekort in de warmste periode? Gebruik zowel de temperatuur als de verdeling van de neerslag.',
    ['Plaats B: daar valt in alle maanden regen, waardoor in warme maanden meer water verdampt.', 'Plaats A: het grootste deel van de regen valt als het koeler is en in de warme maanden valt weinig regen.', 'Beide plaatsen: het jaartotaal is gelijk, dus het watertekort is ook gelijk.', 'Plaats B: het gemiddelde in de warme periode is daar hoger.'], 1,
    'Plaats A krijgt in de warme helft gemiddeld 10 mm per maand, tegenover 50 mm bij B. Bij A is het dan ook warmer, waardoor er meer kans op verdamping is. Het gelijke jaartotaal verbergt het seizoensverschil.', 'seasonalRain'), challenge: true },
];

// Previously submitted attempts retain the question their score was based on.
const previousQuestionThree = input('w3', 'weather', 'Hoeveel jaar gebruikt men doorgaans voor een klimaatnormaal?', ['30', '30 jaar', 'dertig', 'dertig jaar'], 'Een klimaatnormaal gebruikt een periode van dertig jaar. Een week of seizoen zegt vooral iets over het weer in die periode.');
const previousQuestionEleven = choice('w11', 'rain', 'Welke plaats heeft de grootste kans op stuwingsregen?', ['Oostdorp', 'Westdorp', 'Beide evenveel'], 1, 'Volg de pijl vanaf zee. De lucht moet eerst stijgen bij Westdorp. De andere kant is de lijzijde.', 'mountain');
export function questionsForAttempt(row) {
  if (!row.submitted) return questions;
  const version = Object.hasOwn(row.marks, 'w21') ? questions : questions.slice(0, 20);
  return version.map(q => {
    if (q.id === 'w3-context' && Object.hasOwn(row.marks, 'w3')) return previousQuestionThree;
    if (q.id === 'w11-rain-type' && Object.hasOwn(row.marks, 'w11')) return previousQuestionEleven;
    return q;
  });
}

const variants = {
  weather: [
    ['Een weerstation meldt dat het om 08.00 uur mist. Waar gaat dit over?', ['Weer', 'Klimaat'], 0, 'Eén waarneming op één moment beschrijft het weer.', 'observations'],
    ['Welke regel uit de meetkaart is geschikt om het klimaat te beschrijven?', ['Vandaag om 14.00 uur', 'De normalen over 1991–2020'], 1, 'De normalen zijn gemiddelden over dertig jaar.', 'observations'],
    ['Welk weerelement meet je met een regenmeter?', ['Bewolking', 'Luchtdruk', 'Neerslag'], 2, 'Een regenmeter vangt water op en meet neerslag in millimeters.', 'observations'],
  ],
  temperature: [
    ['De twee stations liggen op dezelfde breedte. Welke factor verklaart dat de bergtop kouder is?', ['Hoogteligging', 'Breedteligging'], 0, 'Vergelijk de hoogtes. De lucht is doorgaans kouder naarmate je hoger komt.', 'stations'],
    ['Op een bergtop is het 6 °C kouder per 1.000 meter stijging. Wat verwacht je bij 2.000 meter stijging?', ['3 °C kouder', '12 °C kouder', '12 °C warmer'], 1, 'Vermenigvuldig 6 °C met twee.', 'stations'],
    ['Wat verklaart het kleinere temperatuurverschil door het jaar op het eiland?', ['De omringende zee warmt langzaam op en koelt langzaam af.', 'Zeewater volgt elke luchttemperatuur onmiddellijk.'], 0, 'De zee dempt de jaarlijkse schommeling.', 'island'],
  ],
  pressure: [
    ['De isobaren staan op het havenkaartje dichter op elkaar bij de monding. Waar is het drukverschil per kilometer het grootst?', ['Bij de woonwijk', 'Bij de monding'], 1, 'Nauwere lijnen betekenen meer drukverschil per kilometer.', 'harbor'],
    ['Bij 1024 hPa ligt H. Iets verder ligt L bij 996 hPa. Welke kant werkt de drukgradiëntkracht op?', ['Van H naar L', 'Van L naar H'], 0, 'Het luchtdrukverschil zet lucht in beweging in de richting van lage druk.', 'harbor'],
    ['Welke beweging past bij het heldere weer onder een hogedrukgebied?', ['Lucht stijgt en koelt af.', 'Lucht daalt en warmt op.'], 1, 'Door daling warmt lucht op. Wolken lossen eerder op.', 'harbor'],
  ],
  rain: [
    ['De wind komt nu uit het oosten. Waar verwacht je meer stuwingsneerslag?', ['Aan de westkant', 'Aan de oostkant'], 1, 'De oosthelling is nu de loefzijde. Daar stijgt de lucht.', 'mountainEast'],
    ['Welke kant van deze berg ligt in de regenschaduw?', ['West', 'Oost'], 0, 'De lucht daalt achter de top aan de westkant en warmt daar op.', 'mountainEast'],
    ['Welk proces vormt de wolkdruppels wanneer de lucht tegen de oosthelling afkoelt?', ['Verdamping', 'Condensatie'], 1, 'Gasvormige waterdamp wordt vloeibaar water.', 'mountainEast'],
  ],
  circulation: [
    ['Waar ligt in dit vereenvoudigde model de zone waar passaten samenkomen?', ['Rond 0°', 'Rond 30° Z'], 0, 'De oppervlaktewinden lopen richting de stijgende lucht bij de evenaar.', 'belts'],
    ['Welk drukgebied past bij dalende lucht rond 30° N?', ['Lagedrukgebied', 'Hogedrukgebied'], 1, 'Dalende lucht past bij de subtropische hogedrukgordel.', 'belts'],
    ['Wat gebeurt er met vochtige lucht die bij 0° opstijgt?', ['Die warmt verder op en blijft helder.', 'Die koelt af en kan buien vormen.'], 1, 'Stijgende lucht koelt af, waardoor waterdamp kan condenseren.', 'belts'],
  ],
  charts: [
    ['Welke maand is het natst op Eiland V?', ['Januari', 'Juli', 'Oktober'], 2, 'Lees de blauwe staven af. Oktober heeft de hoogste staaf op 112 mm.', 'island'],
    ['Hoeveel °C verschil is er tussen januari en juli op Eiland V?', ['10 °C', '12 °C', '18 °C'], 1, 'De lijn geeft 6 °C in januari en 18 °C in juli. Trek 6 af van 18.', 'island'],
    ['Wat kun je uit de staaf van juli aflezen?', ['De totale neerslag van een gemiddelde julimaand.', 'De temperatuur op de natste julidag.'], 0, 'Elke blauwe staaf hoort bij het neerslagtotaal in mm van één gemiddelde maand.', 'island'],
  ],
};
export const homework = Object.entries(variants).flatMap(([goal, items]) =>
  items.map(([text, options, correct, feedback, source], i) => choice(`h-${goal}-${i + 1}`, goal, text, options, correct, feedback, source)));
export const extension = [
  choice('d1','weather','Welke conclusie over wat morgen gebeurt kun je uit de klimaatnormalen alleen trekken?', ['Geen concrete voorspelling voor morgen','De middagtemperatuur staat vast'],0,'Een klimaatnormaal beschrijft wat gebruikelijk is. Voor morgen zijn actuele gegevens nodig.','observations'),
  choice('d2','temperature','Welke extra informatie heb je nodig om te onderzoeken of alleen hoogte het temperatuurverschil veroorzaakt?', ['De namen van de waarnemers','Of de stations onder vergelijkbare omstandigheden meten'],1,'Isoleer het hoogteverschil. Andere factoren, zoals bewolking en meettijd, moeten vergelijkbaar zijn.','stations'),
  choice('d3','pressure','L verplaatst zich. De isobaren bij de monding komen verder uit elkaar. Wat verwacht je als andere factoren gelijk blijven?', ['Minder wind','Meer wind'],0,'De druk verandert nu minder per kilometer.','harbor'),
  choice('d4','rain','Waarom kan op een dag met erg droge oostenwind aan de oosthelling toch weinig neerslag vallen?', ['Zonder voldoende vocht bereikt de lucht mogelijk geen verzadiging.', 'Lucht kan aan de loefzijde nooit stijgen.'],0,'Afkoeling door stijging moet groot genoeg zijn om de vochtige lucht te laten condenseren.','mountainEast'),
  choice('d5','circulation','Een schip vaart van 30° N naar de evenaar. In welke volgorde kruist het de drukgordels in het model?', ['Laag, daarna hoog','Hoog, daarna laag'],1,'Volg het schema van de dalende naar de stijgende lucht.','belts'),
  choice('d6','charts','Welke bewering is te controleren met de eilandgrafiek?', ['De herfstmaanden samen zijn natter dan de lentemaanden samen.','Op 12 oktober viel de meeste regen.'],0,'Je kunt maandtotalen optellen, maar de grafiek heeft geen dagwaarden.','island'),
  choice('d7','pressure','De lijnen zijn bij de monding even dicht, maar de druk op elke lijn stijgt met 4 hPa. Wat verandert er aan het drukverschil tussen de lijnen?', ['Het wordt 4 hPa groter','Het blijft gelijk'],1,'Als elke waarde evenveel stijgt, blijft het onderlinge verschil gelijk.','harbor'),
  choice('d8','charts','De opsteller verdubbelt alleen de schaalhoogte van de neerslagas. Wat verandert er aan het jaartotaal?', ['Het verdubbelt','Het blijft gelijk'],1,'Staven zien er anders uit, maar de gemeten neerslag verandert niet.','island'),
];
