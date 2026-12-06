import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chromium, devices } from 'playwright';
import { makeHandler } from '../supabase/functions/weather-test/handler.js';
import { questions } from '../supabase/functions/weather-test/content.js';

const students = [
  { id: 'a', classId: '4tl', firstName: 'Fictieve Noor', className: '4 TL (test)', token: 'a'.repeat(48) },
  { id: 'b', classId: '4tl', firstName: 'Fictieve Sam', className: '4 TL (test)', token: 'b'.repeat(48) },
  { id: 'c', classId: '4tl', firstName: 'Fictieve Alex', className: '4 TL (test)', token: 'c'.repeat(48) },
];
let owner = '';
const rows = new Map();
const demoStudent = { id: 'demo', classId: null, firstName: 'Testleerling', className: 'Proefstand', token: 'd'.repeat(48) };
const handler = makeHandler({
  review: (question, answer) => answer === 'De stralen vallen schuiner.' && ({
    points: 1, feedback: 'Je legt de invalshoek goed uit.', nextStep: 'Noem ook het grotere oppervlak.',
  }),
  enroll: (name, code) => code === null ? demoStudent.token : code === 'KLAS4' && owner && students.find(s => s.firstName === name)?.token,
  student: token => [...students, demoStudent].find(student => student.token === token),
  teacher: jwt => ({ 'teacher-session': 'teacher', 'other-session': 'other' })[jwt],
  classes: () => [{ id: '4tl', label: '4 TL (test)', active: Boolean(owner) }],
  activate: teacher => { owner = teacher; },
  assignment: id => id === '4tl' && owner ? { teacher_id: owner } : null,
  read: (id, classId) => rows.get(id)?.class_id === classId ? rows.get(id) : null,
  start: student => {
    const row = {
      student_id: student.id, class_id: student.classId, revision: 0, answers: {}, marks: {},
      submitted: null, homework_ids: [], homework_started: null, homework_submitted: null,
      homework_answers: {}, homework_marks: {}, improvement: '',
    };
    rows.set(student.id, row);
    return row;
  },
  update: (previous, patch) => {
    const current = rows.get(previous.student_id);
    assert.equal(current.revision, previous.revision);
    const next = { ...current, ...patch, revision: current.revision + 1 };
    rows.set(previous.student_id, next);
    return next;
  },
  dashboard: () => ({ students: students.map(s => ({ id: s.id, first_name: s.firstName })), rows: [...rows.values()].filter(row => row.class_id === '4tl') }),
});

const root = 'http://127.0.0.1:4179/AK-MASTER-app-/';
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4179', '--strictPort'], { stdio: 'ignore' });
let browser;

async function session(device = {}) {
  const context = await browser.newContext(device);
  await context.route('https://*.supabase.co/**', async route => {
    const request = route.request();
    if (new URL(request.url()).pathname === '/auth/v1/token') {
      return route.fulfill({ json: { access_token: 'teacher-session' } });
    }
    const response = await handler(new Request(request.url(), {
      method: request.method(), headers: await request.allHeaders(), body: request.postData() ?? undefined,
    }));
    return route.fulfill({ status: response.status, headers: Object.fromEntries(response.headers), body: await response.text() });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  return page;
}

const button = (page, name) => page.getByRole('button', { name, exact: true });
const question = (page, n) => page.getByRole('button', { name: new RegExp(`^Vraag ${n},`) }).click();

async function loginStudent(page, student) {
  await page.goto(root + '#weer');
  await page.getByLabel('Voornaam').fill(student.firstName);
  await page.getByLabel('Klascode').fill('klas4');
  await button(page, 'Open klastoets').click();
  await button(page, 'Start toets').click();
  await page.getByText('0 van 25 beantwoord', { exact: true }).waitFor();
}

async function invoke(action, payload, bearer = '') {
  return handler(new Request('https://test.local/weather-test', {
    method: 'POST',
    headers: bearer ? { authorization: `Bearer ${bearer}` } : {},
    body: JSON.stringify({ action, ...payload }),
  }));
}

try {
  for (let i = 0; i < 50; i++) {
    if (await fetch(root).then(r => r.ok).catch(() => false)) break;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const teacher = await session();
  const learner = await session();
  const mobile = await session(devices['iPhone 13']);

  await teacher.goto(root + '#weer/docent');
  await teacher.getByLabel('E-mailadres').fill('docent@example.test');
  await teacher.getByLabel('Wachtwoord').fill('fictief');
  await button(teacher, 'Inloggen').click();
  await teacher.getByRole('heading', { name: 'Klasoverzicht' }).waitFor().catch(async error => {
    console.error(await teacher.locator('main').innerText());
    throw error;
  });
  await teacher.getByLabel('Klas', { exact: true }).selectOption('4tl');
  await button(teacher, 'Open toets voor deze klas').click();
  await teacher.getByText('Fictieve Noor · Nog niet gestart').waitFor();
  await loginStudent(learner, students[0]);
  for (const [i, value] of ['wind', 'Wind', 'neerslag', 'regen'].entries()) await learner.getByLabel(`Weerelement ${i+1}`).fill(value);
  await button(learner, 'Volgende').click();
  await learner.getByRole('radio', { name: 'Het weer', exact: true }).check();
  await learner.getByText('Centraal opgeslagen', { exact: true }).waitFor();
  await teacher.getByText('Fictieve Noor · Bezig · 2/25 beantwoord').waitFor();
  await learner.reload();
  await learner.getByText('2 van 25 beantwoord', { exact: true }).waitFor();
  await question(learner, 1);
  assert.equal(await learner.getByLabel('Weerelement 3').inputValue(), 'neerslag');
  await question(learner, 9);
  const isobars = learner.getByRole('img', { name: /Schematische weerkaart/ });
  await isobars.waitFor();
  for (const pressure of [1032, 1028, 1024, 1020, 1016, 1012, 1008, 1004]) {
    assert.equal(await isobars.getByText(String(pressure), { exact: true }).count(), 1);
  }
  await question(learner, 13);
  await learner.getByRole('img', { name: /Doorsnede van de luchtcirculatie/ }).waitFor();
  await question(learner, 8);
  await learner.getByLabel('Jouw antwoord').fill('De stralen vallen schuiner in en dezelfde energie is over meer vierkante meters verdeeld.');
  await button(learner, 'Vergroot bron').focus();
  await learner.keyboard.press('Enter');
  await learner.getByRole('dialog').waitFor();
  await learner.keyboard.press('Escape');
  await learner.getByRole('dialog').waitFor({ state: 'hidden' });
  await button(learner, 'Naar inleveren').click();
  await button(learner, 'Lever toets in').click();
  await learner.getByRole('heading', { name: 'Voorlopig resultaat' }).waitFor();
  assert.equal(rows.get('a').marks.w1, 2);
  assert.equal(rows.get('a').marks.w8, null);
  const old = rows.get('a').submitted;
  const duplicate = await invoke('submit', { token: students[0].token, revision: 0 });
  assert.equal((await duplicate.json()).attempt.submitted, old);
  await learner.locator('summary').filter({ hasText: 'Vraag 1 · 2 / 4 punten' }).click();
  await learner.getByText('Een dubbel begrip telt één keer.', { exact: false }).waitFor();

  await teacher.locator('summary').filter({ hasText: 'Fictieve Noor · Ingeleverd' }).click();
  await teacher.getByLabel('Punten voor dit antwoord').selectOption('2');
  await button(teacher, 'Sla beoordeling op').click();
  await teacher.getByText('Fictieve Noor · Ingeleverd · 3/25 beantwoord · 5/33 pt · 0 te beoordelen').waitFor();
  await button(learner, 'Vernieuw score').click();
  await learner.getByRole('heading', { name: 'Definitief resultaat' }).waitFor();
  await button(learner, 'Open persoonlijk huiswerk').click();
  await button(learner, 'Start huiswerk').click();
  await learner.getByText('0 van 8 beantwoord').waitFor();
  const savedIds = rows.get('a').homework_ids;
  await learner.getByRole('radio').first().check();
  await button(learner, 'Volgende').click();
  await learner.reload();
  await button(learner, 'Ga verder met huiswerk').click();
  await learner.getByText('1 van 8 beantwoord').waitFor();
  assert.deepEqual(rows.get('a').homework_ids, savedIds);
  await button(learner, 'Naar inleveren').click();
  await learner.getByLabel('Je verbeterde antwoord en de denkstap die je nu gebruikt').fill('Temperatuur, bewolking, neerslag en wind zijn vier verschillende weerelementen.');
  await button(learner, 'Lever huiswerk in').click();
  await learner.getByRole('heading', { name: 'Huiswerk ingeleverd' }).waitFor();
  await teacher.getByText('Huiswerk ingeleverd', { exact: true }).waitFor();
  await teacher.getByRole('heading', { name: 'Leerdoelen na het huiswerk' }).waitFor();

  await loginStudent(mobile, students[1]);
  await question(mobile, 11);
  const source = mobile.getByRole('complementary', { name: 'Bron bij deze vraag' });
  assert.ok((await source.boundingBox()).y < (await mobile.getByRole('heading', { name: questions[10].text }).boundingBox()).y);
  assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await button(mobile, 'Vergroot bron').click();
  await mobile.getByRole('dialog').waitFor();
  await button(mobile, 'Sluiten').click();
  await mobile.getByRole('radio', { name: 'Frontale neerslag', exact: true }).check();
  await button(mobile, 'Volgende').click();

  for (const student of students.slice(1)) {
    if (!rows.has(student.id)) await invoke('start', { token: student.token });
    for (const q of questions.filter(q => student.id === 'c' || q.goal !== 'rain')) {
      const value = q.type === 'elements' ? q.accepted.slice(0, 4) : q.answer;
      const response = await invoke('answer', { token: student.token, revision: rows.get(student.id).revision, question: q.id, value });
      assert.equal(response.status, 200);
    }
    assert.equal((await invoke('submit', { token: student.token, revision: rows.get(student.id).revision })).status, 200);
  }
  assert.notDeepEqual(rows.get('b').homework_ids, savedIds);
  assert.ok(rows.get('b').homework_ids.includes('h-rain-1'));
  assert.ok(rows.get('c').homework_ids.every(id => id.startsWith('d')));
  assert.equal((await invoke('dashboard', { classId: '4tl', token: students[1].token })).status, 403);
  assert.equal((await invoke('dashboard', { classId: '4tl' }, 'other-session')).status, 403);
  const illicit = await invoke('view', { token: students[1].token, studentId: 'a' });
  assert.equal((await illicit.json()).attempt.student_id, 'b');
  await mobile.goto(root + '#weer/docent');
  await mobile.getByRole('heading', { name: 'Docentlogin' }).waitFor();
  assert.equal(await mobile.getByRole('heading', { name: 'Klasoverzicht' }).count(), 0);
  const demo = await session();
  await demo.goto(root + '#weer/proefstand');
  await button(demo, 'Start proefronde').click();
  await demo.getByLabel('Weerelement 1').fill('wind');
  await button(demo, 'Volgende').click();
  await demo.reload();
  await demo.getByText('1 van 25 beantwoord', { exact: true }).waitFor();
  await question(demo, 8);
  await demo.getByLabel('Jouw antwoord').fill('De stralen vallen schuiner.');
  await question(demo, 25);
  await demo.getByRole('heading', { name: 'Neerslag en temperatuur per halfjaar' }).waitFor();
  await demo.getByRole('radio', { name: questions[24].answer, exact: true }).check();
  await button(demo, 'Naar inleveren').click();
  await button(demo, 'Lever toets in').click();
  await demo.getByRole('heading', { name: 'Resultaat proefronde' }).waitFor();
  assert.equal(rows.get(demoStudent.id).marks.w8, 1);
  assert.equal(rows.get(demoStudent.id).marks.w25, 1);
  await demo.locator('summary').filter({ hasText: 'Vraag 8 · 1 / 2 punten' }).click();
  await demo.getByText('Feedback van AI', { exact: true }).waitFor();
  const classView = await invoke('dashboard', { classId: '4tl' }, 'teacher-session');
  assert.ok((await classView.json()).students.every(student => student.id !== demoStudent.id));
  await demo.getByRole('link', { name: 'Naar de klastoets' }).click();
  await demo.getByLabel('Klascode').waitFor();
  assert.equal((await invoke('enroll', {name:'Test', code:'onbekend'})).status, 403);
  console.log('Weer: routes, voortgang, reload, nakijken, huiswerkvarianten, rollen, toetsenbord en iPhone-viewport gecontroleerd met fictieve sessies.');
} finally {
  await browser?.close();
  server.kill();
}
