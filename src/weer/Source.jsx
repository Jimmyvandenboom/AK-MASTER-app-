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
};

function Diagram({ title, children }) {
  return <svg viewBox="0 0 480 235" role="img" aria-label={title} className="weer-diagram">
    <rect width="480" height="235" rx="14" fill="#eaf5f3" />
    {children}
  </svg>;
}

function Mountain({ east }) {
  return <Diagram title={titles[east ? 'mountainEast' : 'mountain']}>
    <path d="M0 193H80L155 160L242 51L300 125L398 193H480V235H0Z" fill="#a0baa1"/>
    <path d={east ? 'M410 188H480V235H410Z' : 'M0 188H76V235H0Z'} fill="#87cbd1"/>
    <text x="35" y="215" textAnchor="middle">{east ? 'West' : 'Zee'}</text>
    <text x="435" y="215" textAnchor="middle">{east ? 'Zee' : 'Oost'}</text>
    <text x="100" y="178" textAnchor="middle">Westdorp</text><text x="370" y="178" textAnchor="middle">Oostdorp</text>
    <text x="240" y="31" textAnchor="middle">{east ? '← wind uit het oosten' : 'wind uit het westen →'}</text>
    <path d={east ? 'M456 115H350L265 49L310 58 M265 49L281 81' : 'M24 115H130L215 49L170 58 M215 49L199 81'} fill="none" stroke="#17636c" strokeWidth="4"/>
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
  if (source === 'isobars') return <Diagram title="Schematische weerkaart. P ligt tussen dicht opeengepakte isobaren, Q tussen lijnen die verder uit elkaar liggen.">
    <path d="M0 165C125 140 118 75 225 72S420 72 480 83V235H0Z" fill="#d2e2cc"/>
    {[77,107,117,127,141,203,278,360].map((x,i) => <g key={x}>
      <path d={`M${x} 34 Q${x+62} 112 ${x+6} 205`} fill="none" stroke="#468188" strokeWidth="2"/>
      <text x={x+6} y={i%2 ? 226 : 213} textAnchor="middle" className="weer-month">{1032-4*i}</text>
    </g>)}
    <text x="31" y="103">H</text><text x="444" y="103">L</text>
    <circle cx="158" cy="111" r="5" fill="#14364a"/><text x="149" y="93">P</text>
    <circle cx="330" cy="112" r="5" fill="#14364a"/><text x="322" y="95">Q</text>
    <text x="14" y="226">hPa</text>
  </Diagram>;
  if (source === 'circulation' || source === 'belts') return <Diagram title="Lucht stijgt rond de evenaar, stroomt op hoogte naar beide kanten, daalt rond 30 graden en stroomt aan het oppervlak terug.">
    <path d="M70 165H415" stroke="#59836c" strokeWidth="5"/>
    <g fill="#17636c" fontSize="30" textAnchor="middle"><text x="240" y="132">↑</text><text x="94" y="132">↓</text><text x="386" y="132">↓</text>
    <text x="161" y="87">←</text><text x="313" y="87">→</text><text x="161" y="156">→</text><text x="313" y="156">←</text></g>
    <path d="M94 111V60H386V110M240 60V112" fill="none" stroke="#17636c" strokeWidth="2"/>
    <text x="94" y="196" textAnchor="middle">30° Z</text><text x="240" y="196" textAnchor="middle">0° · evenaar</text><text x="386" y="196" textAnchor="middle">30° N</text>
  </Diagram>;
  const facts = {
    observations: [['Vandaag om 14.00 uur', 'Mist, 8 °C'], ['Normalen over 1991–2020', 'In maart gemiddeld 7 °C']],
    stations: [['Dalstation · 200 m', '18 °C'], ['Bergstation · 2.200 m', '6 °C']],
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
      <iframe title={title} src={`${exam}#page=${ce.pages.at(-1)}&view=FitH`} loading="lazy"/>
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
