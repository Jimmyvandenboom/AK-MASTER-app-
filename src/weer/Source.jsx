import React, { useRef } from 'react';

const exam = 'https://www.examenblad.nl/system/files/2019/ex2019/GT-0131-a-19-2-o.pdf';
const correction = 'https://www.examenblad.nl/2019/vmbo-tl/documenten/cse-2/gt-0131-a-19-2-c';
const titles = {
  sun: 'Invalshoek van het zonlicht', isobars: 'Vereenvoudigde kaart met isobaren',
  mountain: 'Bergdoorsnede bij westenwind', mountainEast: 'Bergdoorsnede bij oostenwind',
  circulation: 'Mondiale luchtcirculatie rond de evenaar', belts: 'Drukgordels en passaten',
  climate: 'Klimaatgrafieken van Duinwijk en Landerd', island: 'Klimaatgrafiek van Eiland V',
  observations: 'Meetkaart van het weerstation', stations: 'Twee stations op dezelfde breedte',
  harbor: 'Meetkaart van de haven',
  pressureCase: 'Luchtdruk langs twee meetlijnen',
  mountainSwitch: 'Dezelfde berg, andere wind',
  altitudeCase: 'Gelijktijdige metingen op twee hoogtes',
  seasonalBelt: 'De tropische regenzone verschuift',
  seasonalRain: 'Neerslag en temperatuur per halfjaar',
};

function Diagram({ title, children }) {
  return <svg viewBox="0 0 480 235" role="img" aria-label={title} className="weer-diagram">
    <rect width="480" height="235" rx="14" fill="#eaf5f3" />
    {children}
  </svg>;
}

function Mountain({ east }) {
  const title = east ? 'Vochtige lucht stroomt vanuit het oosten tegen de oosthelling omhoog. Aan de westkant daalt de lucht.'
    : 'Vochtige lucht stroomt vanuit het westen tegen de westhelling omhoog. Aan de oostkant daalt de lucht.';
  return <Diagram title={title}>
    <g transform={east ? 'translate(480 0) scale(-1 1)' : undefined}>
      <path d="M66 188H100L153 163L239 61L305 127L402 188H480V235H66Z" fill="#adc4a6" stroke="#698a69" strokeWidth="2"/>
      <path d="M0 188H72V235H0Z" fill="#87cbd1"/>
      <path d="M4 197q8-5 16 0t16 0t16 0t16 0" fill="none" stroke="#337e89" strokeWidth="2"/>
      <path d="M25 121H101Q122 121 142 101L211 42M193 46L211 42L205 59" fill="none" stroke="#126570" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M262 48Q306 95 372 136L396 144M382 130L396 144L377 148" fill="none" stroke="#126570" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M106 82a11 11 0 0 1 11-11 17 17 0 0 1 32-1 12 12 0 0 1-1 24h-33a11 11 0 0 1-9-12Z" fill="#fff" stroke="#567e87" strokeWidth="2"/>
      <path d="M117 102l-5 9m18-9l-5 9m18-9l-5 9" stroke="#287ea0" strokeWidth="2.5" strokeLinecap="round"/>
    </g>
    <g textAnchor="middle" fontSize="18" fontWeight="700">
      <text x="240" y="24">{east ? 'Vochtige lucht uit het oosten' : 'Vochtige lucht uit het westen'}</text>
      <text x={east ? 444 : 35} y="222">Zee</text>
      <text x="106" y="177">Westdorp</text><text x="375" y="177">Oostdorp</text>
    </g>
    <text x="14" y="25" fontSize="16">W</text><text x="452" y="25" fontSize="16">O</text>
  </Diagram>;
}

function Isobars() {
  const lines = [75, 101, 123, 145, 167, 229, 307, 387];
  return <Diagram title="Schematische weerkaart. P ligt tussen de isobaren van 1024 en 1020 hPa. Q ligt tussen die van 1008 en 1004 hPa. Op deze kaart is de afstand tussen die twee lijnen bij P kleiner dan bij Q.">
    <path d="M0 153C85 137 112 102 172 82S296 63 480 74V166H0Z" fill="#d2e2cc" stroke="#a2b99a" strokeWidth="1.5"/>
    <path d="M0 166H480V235H0Z" fill="#f3f8f6"/>
    {lines.map(x => <path key={x} d={`M${x} 23 Q${x+52} 94 ${x} 166`} fill="none" stroke="#2f737b" strokeWidth="2.5"/>)}
    {lines.map((x, i) => <g key={x}>
      <path d={`M${x} 166 L${34 + i * 59} 197`} fill="none" stroke="#65939a" strokeWidth="1.4"/>
      <text x={34 + i * 59} y="217" textAnchor="middle" fontSize="19" fontWeight="700">{1032-4*i}</text>
    </g>)}
    <g fontSize="23" textAnchor="middle" fontWeight="700">
      <text x="36" y="104">H</text><text x="451" y="104">L</text>
    </g>
    <g fontSize="17" textAnchor="middle" fontWeight="700" fill="#14364a">
      <circle cx="160" cy="94" r="4.5"/><text x="160" y="80">P</text>
      <circle cx="373" cy="94" r="4.5"/><text x="373" y="80">Q</text>
    </g>
  </Diagram>;
}

function Circulation() {
  return <Diagram title="Doorsnede van de luchtcirculatie tussen 30 graden zuiderbreedte en 30 graden noorderbreedte. Bij 0 graden gaat de pijl omhoog. Bovenin wijzen pijlen naar 30 graden, waar ze omlaag buigen. Dicht bij het aardoppervlak wijzen de pijlen terug naar 0 graden.">
    <path d="M0 172H480V235H0Z" fill="#d2e2cc"/>
    <path d="M25 172H455" stroke="#557763" strokeWidth="3"/>
    <g fill="none" stroke="#126570" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M240 151V55M231 66L240 55L249 66"/>
      <path d="M225 47H107Q80 47 80 75V143M71 131L80 143L89 131M158 39L148 47L158 55"/>
      <path d="M255 47H373Q400 47 400 75V143M391 131L400 143L409 131M322 39L332 47L322 55"/>
      <path d="M98 151H216M204 142L216 151L204 160"/>
      <path d="M382 151H264M276 142L264 151L276 160"/>
    </g>
    <g fontSize="18" textAnchor="middle" fontWeight="700">
      <text x="240" y="27">Luchtstroming op hoogte</text>
      <text x="80" y="201">30° Z</text><text x="240" y="201">0° · evenaar</text><text x="400" y="201">30° N</text>
    </g>
    <text x="240" y="226" fontSize="16" textAnchor="middle">Aardoppervlak</text>
  </Diagram>;
}

const climates = {
  Duinwijk: [[4,5,7,9,13,16,18,19,16,12,8,5],[74,60,55,43,52,60,70,78,87,92,85,80]],
  Landerd: [[-3,-1,4,10,15,19,23,22,17,10,4,-1],[38,39,42,49,66,79,84,76,62,54,46,41]],
  'Eiland V': [[6,6,8,10,13,16,18,18,16,13,9,7],[84,71,63,52,56,60,66,77,93,112,96,88]],
};
const months = ['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'];

function Climate({ name }) {
  const [temperature, rain] = climates[name];
  const x = i => 55 + i * 33;
  const y = degrees => 172 - (degrees + 5) * 4.4;
  return <details className="weer-graph" open>
    <summary>{name}</summary>
    <Diagram title={`Klimaatgrafiek ${name}. De tabel onder de grafiek geeft de exacte waarden.`}>
      <text x="15" y="19">°C</text><text x="446" y="19">mm</text>
      {[0, 1, 2, 3].map(i => <g key={i}><line x1="39" x2="433" y1={172-i*44} y2={172-i*44} stroke="#8aacaa"/>
        <text x="29" y={177-i*44} textAnchor="end">{-5+i*10}</text><text x="444" y={177-i*44}>{i*40}</text></g>)}
      {rain.map((mm, i) => <rect key={i} x={x(i)-9} y={172-mm*1.1} width="18" height={mm*1.1} fill="#479aac"/>)}
      <polyline points={temperature.map((c, i) => `${x(i)},${y(c)}`).join(' ')} stroke="#9c3926" strokeWidth="3" fill="none"/>
      {temperature.map((c, i) => <circle key={i} cx={x(i)} cy={y(c)} r="3" fill="#9c3926"/>)}
      {months.map((month, i) => <text key={month} x={x(i)} y="194" textAnchor="middle" className="weer-month">{month}</text>)}
      <text x="45" y="220">Lijn: temperatuur</text><text x="265" y="220">Staven: neerslag</text>
    </Diagram>
    <details><summary>Gegevens als tabel</summary><table><thead><tr><th>Maand</th><th>°C</th><th>mm</th></tr></thead>
      <tbody>{months.map((month, i) => <tr key={month}><th scope="row">{month}</th><td>{temperature[i]}</td><td>{rain[i]}</td></tr>)}</tbody>
    </table></details>
  </details>;
}

function OwnSource({ source }) {
  if (source === 'mountain' || source === 'mountainEast') return <Mountain east={source === 'mountainEast'} />;
  if (source === 'climate') return <><Climate name="Duinwijk"/><Climate name="Landerd"/></>;
  if (source === 'island') return <Climate name="Eiland V"/>;
  if (source === 'sun') return <Diagram title="Bij A vallen zonnestralen in onder 68 graden en bij B onder 18 graden.">
    <path d="M28 178H217M263 178H452" stroke="#557763" strokeWidth="5"/>
    <path d="M55 56 105 177M87 56 137 177M119 56 169 177 M269 118 440 174M269 95 450 154M269 72 452 132" fill="none" stroke="#a76328" strokeWidth="4"/>
    <text x="74" y="158">68°</text><text x="377" y="163">18°</text><text x="105" y="210">Plaats A</text><text x="345" y="210">Plaats B</text>
  </Diagram>;
  if (source === 'isobars') return <>
    <Isobars/>
    <p>Luchtdruk in hPa, met 4 hPa verschil tussen twee opeenvolgende isobaren. H = hoge druk, L = lage druk.</p>
  </>;
  if (source === 'circulation' || source === 'belts') return <Circulation/>;
  const facts = {
    observations: [['Vandaag om 14.00 uur', 'Mist, 8 °C'], ['Normalen over 1991–2020', 'In maart gemiddeld 7 °C']],
    stations: [['Dalstation · 200 m', '18 °C'], ['Bergstation · 2.200 m', '6 °C']],
    pressureCase: [['Meetlijn A', '1008 → 1000 hPa over 100 km'], ['Meetlijn B', '1012 → 1000 hPa over 300 km'], ['Vergelijking', 'De overige omstandigheden zijn gelijk.']],
    mountainSwitch: [['Ligging', 'Westdorp en Oostdorp liggen aan weerszijden van dezelfde berg. Aan beide kanten ligt zee.'], ['Dag 1', 'Vochtige wind uit het westen; de meeste regen valt in Westdorp.'], ['Dag 2', 'Even vochtige wind uit het oosten.']],
    altitudeCase: [['Kuststation', '100 m boven zeeniveau · 18,0 °C'], ['Hoogtestation landinwaarts', '700 m boven zeeniveau · 13,0 °C'], ['Rekenregel voor deze opdracht', 'Per 100 m hoger wordt het gemiddeld 0,6 °C kouder.']],
    seasonalBelt: [['Station K', '10° noorderbreedte'], ['Januari', 'Regengordel rond 8° zuiderbreedte · 12 mm regen bij K'], ['Juli', 'Regengordel rond 12° noorderbreedte · 180 mm regen bij K']],
    seasonalRain: [['Plaats A · koel halfjaar', '10 °C · 90 mm per maand'], ['Plaats A · warm halfjaar', '27 °C · 10 mm per maand'], ['Plaats B · koel halfjaar', '12 °C · 50 mm per maand'], ['Plaats B · warm halfjaar', '22 °C · 50 mm per maand']],
    harbor: [['Monding', 'Isobaren dicht bij elkaar'], ['Woonwijk', 'Isobaren verder uit elkaar'], ['H', '1024 hPa'], ['L', '996 hPa']],
  };
  return <dl className="weer-facts">{facts[source]?.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}</dl>;
}

export default function Source({ question }) {
  const dialog = useRef(null);
  if (!question.source) return null;
  const { ce } = question;
  const title = ce?.sources ?? titles[question.source];
  return <aside className="weer-source" aria-label="Bron bij deze vraag">
    <h3>{title}</h3>
    {ce ? <>
      {ce.number === 3 && <p>Het weerbericht (bron 2) meldt windstoten van 100–115 km/u aan de kust en tot 90 km/u verder landinwaarts.</p>}
      <iframe title={title} src={`${exam}#page=${ce.pages.at(-1)}&view=FitH&toolbar=0&navpanes=0`} loading="lazy"/>
      {ce.pages.map(page => <div key={page}>
        <a href={`${exam}#page=${page}`} target="_blank" rel="noreferrer">Open originele bronpagina {page} ↗</a>
      </div>)}
      <p className="weer-muted">Bewerkt naar het CE · {ce.year} · tijdvak {ce.period} · vraag {ce.number}</p>
      {question.feedback && <a href={`${correction}#page=5`} target="_blank" rel="noreferrer">Officieel correctievoorschrift ↗</a>}
    </> : <>
      <OwnSource source={question.source}/>
      <button type="button" className="secondary weer-light" onClick={() => dialog.current.showModal()}>Vergroot bron</button>
      <dialog ref={dialog} aria-label={title}><form method="dialog"><button className="secondary" autoFocus>Sluiten</button></form>
        <h3>{title}</h3><OwnSource source={question.source}/>
      </dialog>
    </>}
  </aside>;
}
