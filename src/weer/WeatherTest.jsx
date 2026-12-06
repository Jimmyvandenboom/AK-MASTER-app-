import React, { useEffect, useRef, useState } from 'react';
import Source from './Source';
import './weather.css';

const base = 'https://lcixyqpuzvpfyrxyctxc.supabase.co';
const publicKey = 'sb_publishable_idWdSnjZWZbV2etfvlXbhw_eJPaJ5mx';
const studentKey = 'ak-weather-token';
const demoKey = 'ak-weather-demo-token';
const assets = import.meta.env.BASE_URL;
const hasAnswer = value => Array.isArray(value) ? value.some(hasAnswer) : Boolean(value?.trim());
const display = value => Array.isArray(value) ? value.map(v => v || '—').join(' · ') : value || 'Geen antwoord';

async function api(action, payload = {}, token) {
  const response = await fetch(`${base}/functions/v1/weather-test`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: publicKey, ...(token && { Authorization: `Bearer ${token}` }) },
    body: JSON.stringify({ action, ...payload }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? 'De toets is tijdelijk niet bereikbaar.');
  return result;
}

function StudentLogin({ onLogin, onEnroll, busy }) {
  return <section className="panel weer-card">
    <h2>Open je klastoets</h2>
    <p>Vul je voornaam in en gebruik de klascode van je docent.</p>
    <form onSubmit={event => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      onEnroll('enroll', { name: fields.get('name'), code: fields.get('code') });
    }}>
      <label>Voornaam<input name="name" required maxLength={40} autoComplete="given-name"/></label>
      <label>Klascode<input name="code" required maxLength={64} autoComplete="off" autoCapitalize="characters" spellCheck={false}/></label>
      <button className="primary" disabled={busy}>Open klastoets</button>
    </form>
    <details className="weer-review">
      <summary>Verdergaan met een persoonlijke toetscode</summary>
      <form onSubmit={event => {
        event.preventDefault();
        onLogin(new FormData(event.currentTarget).get('code').trim().toLowerCase());
      }}>
        <label>Persoonlijke toetscode<input name="code" required autoComplete="off" autoCapitalize="none" spellCheck={false} minLength={48} maxLength={48}/></label>
        <button className="secondary" disabled={busy}>Hervat klastoets</button>
      </form>
    </details>
  </section>;
}

function AnswerInput({ question, value, onChange }) {
  const update = (index, next) => {
    const length = question.type === 'elements' ? 4 : question.statements.length;
    onChange(Array.from({ length }, (_, i) => i === index ? next : value?.[i] ?? ''));
  };
  if (question.type === 'choice') return <fieldset className="weer-options"><legend>Kies één antwoord</legend>
    {question.options.map(option => <label key={option}><input type="radio" name={question.id} checked={value === option} onChange={() => onChange(option)}/>{option}</label>)}
  </fieldset>;
  if (question.type === 'elements') return <div className="weer-elements">
    {Array.from({ length: 4 }, (_, i) => <label key={i}>Weerelement {i + 1}
      <input value={value?.[i] ?? ''} maxLength={60} onChange={event => update(i, event.target.value)}/>
    </label>)}
  </div>;
  if (question.type === 'statements') return <div>
    {question.statements.map((statement, i) => <label key={statement}>{statement}
      <select value={value?.[i] ?? ''} onChange={event => update(i, event.target.value)}>
        <option value="">Maak een keuze</option><option>Juist</option><option>Onjuist</option>
      </select>
    </label>)}
  </div>;
  return <label>Jouw antwoord
    {question.type === 'open' ? <textarea maxLength={2500} rows={5} value={value ?? ''} onChange={event => onChange(event.target.value)}/>
      : <input maxLength={100} value={value ?? ''} onChange={event => onChange(event.target.value)}/>}
  </label>;
}

function Exercise({ data, isHomework, call, onExit }) {
  const items = isHomework ? data.homework : data.questions;
  const answers = isHomework ? data.attempt.homework_answers : data.attempt.answers;
  const firstEmpty = items.findIndex(q => !hasAnswer(answers[q.id]));
  const [index, setIndex] = useState(firstEmpty < 0 ? 0 : firstEmpty);
  const [drafts, setDrafts] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [improvement, setImprovement] = useState('');
  const [improvementQuestion, setImprovementQuestion] = useState(data.questions.find(q => data.attempt.marks[q.id] !== null && data.attempt.marks[q.id] < q.points)?.id ?? data.questions[0].id);
  const revision = useRef(data.attempt.revision);
  const pending = useRef({});
  const queue = useRef(Promise.resolve());
  const timer = useRef();
  const heading = useRef(null);
  const q = items[index];
  const count = items.filter(item => hasAnswer(drafts[item.id] ?? answers[item.id])).length;

  useEffect(() => { heading.current?.focus(); }, [index, confirm]);
  useEffect(() => {
    function warn(event) {
      if (Object.keys(pending.current).length) event.preventDefault();
    }
    window.addEventListener('beforeunload', warn);
    return () => { clearTimeout(timer.current); window.removeEventListener('beforeunload', warn); };
  }, []);

  function flush() {
    clearTimeout(timer.current);
    const operation = queue.current.then(async () => {
      const entries = Object.entries(pending.current);
      if (!entries.length) return;
      setSaving(true);
      setError('');
      try {
        for (const [id, value] of entries) {
          const result = await call(isHomework ? 'homeAnswer' : 'answer', { question: id, value, revision: revision.current });
          revision.current = result.attempt.revision;
          if (pending.current[id] === value) delete pending.current[id];
        }
      } catch (problem) {
        setError(problem.message);
        throw problem;
      } finally {
        setSaving(false);
      }
    });
    queue.current = operation.catch(() => {});
    return operation;
  }
  function change(value) {
    pending.current[q.id] = value;
    setDrafts(previous => ({ ...previous, [q.id]: value }));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => flush().catch(() => {}), 250);
  }
  async function move(next) {
    try { await flush(); setIndex(next); } catch { /* The active question shows the error. */ }
  }
  async function submit(event) {
    event.preventDefault();
    try {
      await flush();
      setSaving(true);
      await call(isHomework ? 'homeSubmit' : 'submit', { revision: revision.current, improvement, improvementQuestion });
    } catch (problem) {
      setError(problem.message);
    } finally { setSaving(false); }
  }

  return <section className="panel weer-card">
    <header className="weer-row">
      <strong>{count} van {items.length} beantwoord</strong>
      <span className="weer-muted" role="status">{saving ? 'Opslaan…' : Object.keys(pending.current).length ? 'Wijziging wacht op opslag' : 'Centraal opgeslagen'}</span>
    </header>
    <progress max={items.length} value={count} aria-label="Beantwoorde vragen"/>
    {error && <p role="alert">{error} <button type="button" className="secondary weer-light" onClick={() => flush().catch(() => {})}>Opnieuw opslaan</button></p>}
    {confirm ? <form onSubmit={submit}>
      <h2 ref={heading} tabIndex={-1}>{isHomework ? 'Verbeter één antwoord' : 'Toets inleveren?'}</h2>
      <p>{items.length - count ? `Je laat ${items.length - count} vragen leeg.` : 'Je hebt alle vragen beantwoord.'} Na inleveren ligt deze versie vast.</p>
      {isHomework && <>
        <label>Kies één toetsvraag<select value={improvementQuestion} onChange={event => setImprovementQuestion(event.target.value)}>
          {data.questions.map((question, i) => <option key={question.id} value={question.id}>Vraag {i + 1} · {data.goals[question.goal]}</option>)}
        </select></label>
        {(() => {
          const original = data.questions.find(question => question.id === improvementQuestion);
          return <div className="weer-review">
            <h3>{original.text}</h3>
            <p><strong>Je eerdere antwoord</strong><br/>{display(data.attempt.answers[original.id])}</p>
            <p>{original.feedback}</p>
            <Source question={original}/>
          </div>;
        })()}
        <label>Je verbeterde antwoord en de denkstap die je nu gebruikt
          <textarea required value={improvement} maxLength={2500} rows={5} onChange={event => setImprovement(event.target.value)}/>
        </label>
      </>}
      <div className="weer-row"><button type="button" className="secondary weer-light" onClick={() => setConfirm(false)}>Terug naar de vragen</button>
        <button className="primary" disabled={saving}>{isHomework ? 'Lever huiswerk in' : 'Lever toets in'}</button>
      </div>
    </form> : <>
      <nav className="weer-question-nav" aria-label="Vragen">
        {items.map((item, i) => <button className="secondary" key={item.id} type="button" aria-current={i === index ? 'step' : undefined}
          aria-label={`Vraag ${i+1}, ${hasAnswer(drafts[item.id] ?? answers[item.id]) ? 'beantwoord' : 'open'}`}
          data-answered={hasAnswer(drafts[item.id] ?? answers[item.id])} onClick={() => move(i)}>{i+1}</button>)}
      </nav>
      <div className="weer-question" key={q.id}>
        <Source question={q}/>
        <div>
          <p className="weer-muted">{q.challenge ? 'Verdieping · ' : ''}{data.goals[q.goal]} · {q.points} {q.points === 1 ? 'punt' : 'punten'}</p>
          <h2 ref={heading} tabIndex={-1}>{q.text}</h2>
          <AnswerInput question={q} value={drafts[q.id] ?? answers[q.id]} onChange={change}/>
        </div>
      </div>
      <div className="weer-row weer-actions">
        <button type="button" className="secondary weer-light" disabled={index === 0} onClick={() => move(index-1)}>Vorige</button>
        {isHomework && <button type="button" className="secondary weer-light" onClick={() => flush().then(onExit).catch(() => {})}>Toets terugkijken</button>}
        {index < items.length-1 && <button type="button" className="secondary weer-light" onClick={() => move(index+1)}>Volgende</button>}
        <button className="primary" type="button" onClick={() => flush().then(() => setConfirm(true)).catch(() => {})}>Naar inleveren</button>
      </div>
    </>}
  </section>;
}

function Review({ questions, attempt, homework = false, demo = false }) {
  const answers = homework ? attempt.homework_answers : attempt.answers;
  const marks = homework ? attempt.homework_marks : attempt.marks;
  const reviews = homework ? {} : attempt.ai_reviews ?? {};
  return <section className="panel weer-card">
    <h2>{homework ? 'Huiswerk terugkijken' : 'Toets terugkijken'}</h2>
    {questions.map((q, i) => <details className="weer-review" key={q.id}>
      <summary>Vraag {i+1} · {marks[q.id] === null ? (demo ? 'Vergelijk met het modelantwoord' : 'Wacht op docent') : `${marks[q.id]} / ${q.points} punten`}</summary>
      <div className="weer-question">
        <Source question={q}/>
        <div>
          <h3>{q.text}</h3>
          <p><strong>Jouw antwoord</strong><br/>{display(answers[q.id])}</p>
          <p><strong>{q.type === 'open' ? 'Modelantwoord' : 'Juiste antwoord'}</strong><br/>{display(q.answer)}</p>
          {q.statements && <ol>{q.statements.map((statement, j) => <li key={statement}>{statement} <strong>{q.answer[j]}</strong></li>)}</ol>}
          {reviews[q.id] && <p><strong>Feedback van AI</strong><br/>{reviews[q.id].feedback}<br/>{reviews[q.id].nextStep}</p>}
          {marks[q.id] !== q.points && <p><strong>Zo pak je het aan</strong><br/>{q.feedback}</p>}
        </div>
      </div>
    </details>)}
  </section>;
}

function Student({ demo }) {
  const key = demo ? demoKey : studentKey;
  const [token, setToken] = useState(() => localStorage.getItem(key) ?? '');
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(Boolean(token));
  const [error, setError] = useState('');
  const [mode, setMode] = useState('test');

  async function login(next) {
    setBusy(true);
    setError('');
    try {
      const result = await api('view', { token: next });
      if (result.demo !== demo) throw new Error('Gebruik deze code bij de juiste toetsroute.');
      localStorage.setItem(key, next);
      setToken(next);
      setData(result);
    } catch (problem) { setError(problem.message); }
    finally { setBusy(false); }
  }
  useEffect(() => { if (token) login(token); }, []);
  async function enroll(action, payload) {
    setBusy(true);
    setError('');
    try {
      const result = await api(action, payload);
      localStorage.setItem(key, result.token);
      setToken(result.token);
      setData(result);
      setMode('test');
    } catch (problem) { setError(problem.message); }
    finally { setBusy(false); }
  }
  async function call(action, payload) {
    const result = await api(action, { ...payload, token });
    setData(result);
    return result;
  }
  async function run(action) {
    setError('');
    setBusy(true);
    try { await call(action, { revision: data.attempt?.revision }); }
    catch (problem) { setError(problem.message); }
    finally { setBusy(false); }
  }
  const attempt = data?.attempt;

  return <>
    {error && <p className="panel weer-card" role="alert">{error}</p>}
    {!data && (demo ? <section className="panel weer-card">
      <h2>Test de toets als leerling</h2>
      <p>Maak alle 25 vragen, bekijk je automatische score en probeer het persoonlijke huiswerk. Deze proefronde komt niet in een klasoverzicht.</p>
      <button className="primary" disabled={busy} onClick={() => enroll('demo')}>Start proefronde</button>
    </section> : <StudentLogin onLogin={login} onEnroll={enroll} busy={busy}/>)}
    {data && <p className="weer-identity">{data.firstName} · {data.className}</p>}
    {data && !data.available && <section className="panel weer-card"><h2>De toets is nog niet geopend voor jouw klas</h2><button className="primary" onClick={() => login(token)}>Controleer opnieuw</button></section>}
    {data?.available && !attempt && <section className="panel weer-card"><h2>Start jouw klastoets</h2><p>Je kunt vragen overslaan en later aanvullen. Je antwoorden worden tussentijds opgeslagen.</p><button className="primary" disabled={busy} onClick={() => run('start')}>Start toets</button></section>}
    {attempt && !attempt.submitted && <Exercise data={data} call={call}/>}
    {attempt?.submitted && mode === 'test' && <>
      <section className="panel weer-card">
        <h2>{demo ? 'Resultaat proefronde' : attempt.pending ? 'Voorlopig resultaat' : 'Definitief resultaat'}</h2>
        <p>Automatisch nagekeken <strong>{attempt.automaticPoints} / {attempt.automaticMaximum} punten</strong></p>
        {demo ? <p>Bekijk de feedback en modelantwoorden onderaan.</p> : <p>Totaal <strong>{attempt.points} / {attempt.maximum} punten</strong>{attempt.pending > 0 && ` · ${attempt.pending} open ${attempt.pending === 1 ? 'antwoord wacht' : 'antwoorden wachten'} op beoordeling`}</p>}
        {demo ? <button className="secondary weer-light" disabled={busy} onClick={() => enroll('demo')}>Start nieuwe proefronde</button>
          : <button className="secondary weer-light" disabled={busy} onClick={() => run('view')}>Vernieuw score</button>}
      </section>
      <section className="panel weer-card">
        <h2>Persoonlijk huiswerk · ongeveer 30 minuten</h2>
        <ol><li>Kijk je toets 5 minuten terug.</li><li>Maak 8 nieuwe vragen in ongeveer 20 minuten.</li><li>Verbeter in 5 minuten één lastig antwoord.</li></ol>
        <button className="primary" onClick={() => setMode('home')}>{attempt.homework_submitted ? 'Bekijk huiswerkresultaat' : attempt.homework_started ? 'Ga verder met huiswerk' : 'Open persoonlijk huiswerk'}</button>
      </section>
      <Review questions={data.questions} attempt={attempt} demo={demo}/>
    </>}
    {attempt?.submitted && mode === 'home' && (!attempt.homework_started ? <section className="panel weer-card">
      <h2>Persoonlijk huiswerk</h2><p>Je versie is opgeslagen. Kijk zo nodig eerst nog eens terug naar je toets.</p>
      <div className="weer-row"><button className="secondary weer-light" onClick={() => setMode('test')}>Toets terugkijken</button>
        <button className="primary" disabled={busy} onClick={() => run('homeStart')}>Start huiswerk</button></div>
    </section> : attempt.homework_submitted ? <>
      <section className="panel weer-card"><h2>Huiswerk ingeleverd</h2><p>{Object.values(attempt.homework_marks).reduce((a,b) => a+b,0)} / {data.homework.length} punten</p>
        <p><strong>Jouw verbeterde antwoord</strong><br/>{attempt.improvement}</p>
        <button className="secondary weer-light" onClick={() => setMode('test')}>Toets terugkijken</button>
      </section><Review questions={data.homework} attempt={attempt} homework/>
    </> : <Exercise key="homework" data={data} isHomework call={call} onExit={() => setMode('test')}/>)}
    {data && !demo && <details className="panel weer-card">
      <summary>Jouw persoonlijke toetscode</summary>
      <p>Bewaar deze code privé. Je kunt er op een ander apparaat je toets mee hervatten.</p>
      <input readOnly aria-label="Jouw persoonlijke toetscode" value={token} onFocus={event => event.currentTarget.select()}/>
    </details>}
    {data && !attempt && !demo && <button className="secondary weer-light" onClick={() => { setData(null); setToken(''); localStorage.removeItem(key); }}>Andere klasaccount openen</button>}
  </>;
}

function Teacher() {
  const [token, setToken] = useState('');
  const [classes, setClasses] = useState([]);
  const [selected, setSelected] = useState('');
  const [dashboard, setDashboard] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const active = classes.find(item => item.id === selected)?.active;

  async function login(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`${base}/auth/v1/token?grant_type=password`, {
        method: 'POST', headers: { apikey: publicKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.get('email'), password: form.get('password') }),
      });
      const auth = await response.json();
      if (!response.ok) throw new Error('Controleer je docentlogin.');
      const next = await api('classes', {}, auth.access_token);
      setClasses(next.classes);
      setToken(auth.access_token);
    } catch (problem) { setError(problem.message); }
    finally { setBusy(false); }
  }

  useEffect(() => {
    if (!selected || !active) return;
    let alive = true;
    async function refresh() {
      try {
        const next = await api('dashboard', { classId: selected }, token);
        if (alive) setDashboard(next);
      } catch (problem) { if (alive) setError(problem.message); }
    }
    refresh();
    const interval = setInterval(refresh, 3000);
    return () => { alive = false; clearInterval(interval); };
  }, [selected, active, token]);

  async function change(action, details) {
    setBusy(true);
    setError('');
    try {
      const result = await api(action, { classId: selected, ...details }, token);
      if (action === 'activate') setClasses(result.classes);
      else setDashboard(await api('dashboard', { classId: selected }, token));
    } catch (problem) { setError(problem.message); }
    finally { setBusy(false); }
  }

  return <>
    {error && <p className="panel weer-card" role="alert">{error}</p>}
    {!token ? <section className="panel weer-card"><h2>Docentlogin</h2><form onSubmit={login}>
      <label>E-mailadres<input type="email" name="email" autoComplete="username" required/></label>
      <label>Wachtwoord<input type="password" name="password" autoComplete="current-password" required/></label>
      <button className="primary" disabled={busy}>Inloggen</button>
    </form></section> : <>
      <section className="panel weer-card">
        <div className="weer-row"><h2>Klasoverzicht</h2><button className="secondary weer-light" onClick={() => { setToken(''); setSelected(''); setClasses([]); setDashboard(null); }}>Uitloggen</button></div>
        <label>Klas<select aria-label="Klas" value={selected} disabled={busy} onChange={event => { setDashboard(null); setSelected(event.target.value); setError(''); }}>
          <option value="">Kies een klas</option>
          {classes.map(item => <option key={item.id} value={item.id}>{item.label} · {item.active ? 'geopend' : 'nog gesloten'}</option>)}
        </select></label>
        {selected && !active && <button className="primary" disabled={busy} onClick={() => change('activate')}>Open toets voor deze klas</button>}
        {selected && active && !dashboard && <p role="status">Klasoverzicht laden…</p>}
        {dashboard && <>
          <p className="weer-muted">Het overzicht ververst elke 3 seconden.</p>
          {dashboard.students.map(({id, first_name, attempt}) => <details className="weer-review" key={id}>
            <summary>{first_name} · {attempt ? `${attempt.submitted ? 'Ingeleverd' : 'Bezig'} · ${attempt.answered}/${attempt.questionCount ?? 20} beantwoord` : 'Nog niet gestart'}
              {attempt?.submitted && ` · ${attempt.points}/${attempt.maximum} pt · ${attempt.pending} te beoordelen`}</summary>
            {attempt && <p>Huiswerk {attempt.homework_submitted ? 'ingeleverd' : attempt.homework_started ? 'gestart' : attempt.submitted ? 'staat klaar' : 'volgt na inleveren'}</p>}
            {attempt?.homework_submitted && <p><strong>Verbeterd antwoord</strong><br/>{attempt.improvement}</p>}
            {attempt?.submitted && dashboard.open.filter(q => hasAnswer(attempt.answers[q.id])).map(q => <form key={q.id} className="weer-mark" onSubmit={event => {
              event.preventDefault();
              change('grade', { studentId: id, question: q.id, points: Number(new FormData(event.currentTarget).get('points')), revision: attempt.revision });
            }}>
              <h3>{q.text}</h3><p><strong>Leerlingantwoord</strong><br/>{display(attempt.answers[q.id])}</p>
              <p><strong>Modelantwoord</strong><br/>{q.answer}</p>
              {attempt.ai_reviews?.[q.id] && <p><strong>AI-beoordeling · {attempt.ai_reviews[q.id].points}/{q.points} punten</strong><br/>{attempt.ai_reviews[q.id].feedback}</p>}
              <ul>{q.criteria.map(rule => <li key={rule}>{rule}</li>)}</ul>
              <label>Punten voor dit antwoord<select key={attempt.marks[q.id]} name="points" defaultValue={attempt.marks[q.id] ?? ''} required>
                <option value="">Kies punten</option>{Array.from({length:q.points+1}, (_, n) => <option key={n}>{n}</option>)}
              </select></label><button className="primary" disabled={busy}>Sla beoordeling op</button>
            </form>)}
          </details>)}
        </>}
      </section>
      {dashboard && <section className="panel weer-card">
        <h2>Leerdoelen na het huiswerk</h2><p>Een leerling heeft nog moeite met een doel als er punten ontbreken op een beantwoorde huiswerkvraag. De noemer telt leerlingen die minimaal één vraag voor dat doel hebben beantwoord en ingeleverd.</p>
        <table><thead><tr><th>Leerdoel</th><th>Moeite</th><th>Geoefend</th></tr></thead><tbody>
          {[...dashboard.outcomes].sort((a,b) => b.struggled-a.struggled).map(row => <tr key={row.id}><th scope="row">{row.label}</th><td>{row.struggled}</td><td>{row.practiced}</td></tr>)}
        </tbody></table>
      </section>}
    </>}
  </>;
}

export default function WeatherTest({ teacher, demo }) {
  return <div className="weer-app">
    <div className="weer-shell">
      <section className="panel weer-hero">
        <div><span className="eyebrow">4 TL · Aardrijkskunde · De Geo H1</span><h1>{teacher ? 'Docentomgeving Weer en klimaat' : demo ? 'Proefstand Weer en klimaat' : 'Oefentoets Weer en klimaat'}</h1>
          {!teacher && <p>25 vragen · richttijd 50–55 minuten</p>}
          <div className="weer-route-links">
            <a href={teacher || demo ? '#weer' : '#weer/docent'}>{teacher || demo ? 'Naar de klastoets' : 'Docentomgeving'}</a>
            {!demo && <a href="#weer/proefstand">Test als leerling</a>}
          </div></div>
        {!teacher && <img src={`${assets}weer/kuststad.webp`} alt="Isometrische kuststad met duinen en een weerstation"/>}
      </section>
      {teacher ? <Teacher/> : <Student key={demo ? 'demo' : 'class'} demo={demo}/>}
    </div>
  </div>;
}
