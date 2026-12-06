import { goals, questions, questionsForAttempt } from './content.js';
import { answered, cleanAnswer, homeworkQuestions, outcomes, present, score, selectHomework, summarize } from './logic.js';

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST,OPTIONS',
  'Cache-Control': 'no-store',
};
const send = (data, status = 200) => Response.json(data, { headers, status });
const fail = (status, message) => Object.assign(new Error(message), { status });
const now = () => new Date().toISOString();
const grade = (items, answers) => Object.fromEntries(items.map(q => [q.id, score(q, answers[q.id])]));
const find = (items, id) => {
  const question = items.find(q => q.id === id);
  if (!question) throw fail(400, 'Onbekende vraag.');
  return question;
};

function learnerView(student, assignment, row) {
  return {
    className: student.className, firstName: student.firstName, available: Boolean(assignment), demo: student.classId === null, goals,
    attempt: row ? { ...row, ...summarize(row) } : null,
    questions: row ? present(questionsForAttempt(row), row.submitted) : [],
    homework: row?.submitted ? present(homeworkQuestions(row.homework_ids), row.homework_submitted) : [],
  };
}

async function reviewOpenAnswers(store, row) {
  if (!store.review) return row;
  const items = questionsForAttempt(row).filter(q => row.marks[q.id] === null);
  const reviews = (await Promise.all(items.map(async q => {
    try {
      const review = await store.review(q, row.answers[q.id]);
      return review ? [q.id, review] : null;
    } catch (error) {
      console.error('Weather test AI review failed.', error.message);
      return null;
    }
  }))).filter(Boolean);
  if (!reviews.length) return row;

  for (let retry = 0; retry < 2; retry++) {
    const current = await store.read(row.student_id, row.class_id);
    const pending = reviews.filter(([id]) => current?.marks[id] === null);
    if (!pending.length) return current ?? row;
    const marks = { ...current.marks };
    for (const [id, review] of pending) marks[id] = review.points;
    try {
      return await store.update(current, { marks, ai_reviews: { ...current.ai_reviews, ...Object.fromEntries(pending) } });
    } catch (error) {
      if (error.status !== 409) throw error;
    }
  }
  return await store.read(row.student_id, row.class_id) ?? row;
}

export function makeHandler(store) {
  return async request => {
    if (request.method === 'OPTIONS') return new Response(null, { headers });
    if (request.method !== 'POST') return send({ error: 'Gebruik POST.' }, 405);
    try {
      const body = await request.json().catch(() => { throw fail(400, 'Ongeldige aanvraag.'); });
      const { action } = body;
      if (['classes', 'activate', 'dashboard', 'grade'].includes(action)) {
        const bearer = request.headers.get('authorization')?.replace(/^Bearer /i, '');
        const teacher = await store.teacher(bearer);
        if (!teacher) throw fail(403, 'Geen docenttoegang.');
        if (action === 'classes') return send({ classes: await store.classes(teacher) });
        if (action === 'activate') {
          await store.activate(teacher, body.classId);
          return send({ classes: await store.classes(teacher) });
        }
        const assignment = await store.assignment(body.classId);
        if (assignment?.teacher_id !== teacher) throw fail(403, 'Geen toegang tot deze klastoets.');
        if (action === 'grade') {
          const question = find(questions, body.question);
          const row = await store.read(body.studentId, body.classId);
          if (!row?.submitted || question.type !== 'open' || !answered(row.answers[question.id])) {
            throw fail(400, 'Dit antwoord staat niet open voor beoordeling.');
          }
          if (!Number.isInteger(body.points) || body.points < 0 || body.points > question.points) {
            throw fail(400, 'Het aantal punten valt buiten het correctiemodel.');
          }
          if (body.revision !== row.revision) throw fail(409, 'Er is een nieuwere versie. Vernieuw het overzicht.');
          const aiReviews = { ...row.ai_reviews };
          delete aiReviews[question.id];
          await store.update(row, { marks: { ...row.marks, [question.id]: body.points }, ai_reviews: aiReviews });
          return send({ saved: true });
        }
        const { students, rows } = await store.dashboard(body.classId);
        const byStudent = new Map(rows.map(row => [row.student_id, row]));
        return send({
          students: students.map(student => {
            const row = byStudent.get(student.id);
            return { ...student, attempt: row ? { ...row, ...summarize(row) } : null };
          }),
          outcomes: outcomes(rows),
          open: present(questions.filter(q => q.type === 'open'), true),
        });
      }
      if (action === 'enroll' || action === 'demo') {
        const name = action === 'demo' ? 'Testleerling' : String(body.name ?? '').trim().slice(0, 40);
        const code = action === 'demo' ? null : String(body.code ?? '').trim().toUpperCase().slice(0, 64);
        if (!name || code === '') throw fail(400, 'Vul je voornaam en klascode in.');
        const token = await store.enroll(name, code);
        if (!token) throw fail(403, 'Deze klascode is onbekend of de toets staat nog niet open.');
        const student = await store.student(token);
        const row = action === 'demo' ? await store.start(student) : null;
        return send({ ...learnerView(student, true, row), token });
      }
      const student = await store.student(body.token);
      if (!student) throw fail(401, 'Sessie onbekend. Gebruik je persoonlijke toetscode.');
      const assignment = student.classId === null || await store.assignment(student.classId);
      if (!assignment) return send(learnerView(student, null, null));
      let row = await store.read(student.id, student.classId);
      if (action === 'start' && !row) row = await store.start(student);
      if (['view', 'start'].includes(action)) return send(learnerView(student, assignment, row));
      if (!row) throw fail(409, 'Start eerst de klastoets.');
      if ((action === 'submit' && row.submitted) || (action === 'homeSubmit' && row.homework_submitted)
        || (action === 'homeStart' && row.homework_started)) return send(learnerView(student, assignment, row));
      if (body.revision !== row.revision) throw fail(409, 'Er is een nieuwere versie. Herlaad om daarmee verder te gaan.');
      let patch;
      switch (action) {
        case 'answer': {
          if (row.submitted) throw fail(409, 'De toets is al ingeleverd.');
          const q = find(questions, body.question);
          patch = { answers: { ...row.answers, [q.id]: cleanAnswer(q, body.value) } };
          break;
        }
        case 'submit': {
          const marks = grade(questions, row.answers);
          patch = { marks, submitted: now(), homework_ids: selectHomework(marks) };
          break;
        }
        case 'homeStart':
          if (!row.submitted) throw fail(409, 'Lever eerst de toets in.');
          patch = { homework_started: now() };
          break;
        case 'homeAnswer':
        case 'homeSubmit': {
          if (!row.homework_started || row.homework_submitted) throw fail(409, 'Je kunt dit huiswerk nu niet wijzigen.');
          const items = homeworkQuestions(row.homework_ids);
          if (action === 'homeAnswer') {
            const q = find(items, body.question);
            patch = { homework_answers: { ...row.homework_answers, [q.id]: cleanAnswer(q, body.value) } };
          } else {
            const improvement = typeof body.improvement === 'string' ? body.improvement.trim().slice(0, 2500) : '';
            const question = find(questionsForAttempt(row), body.improvementQuestion);
            if (!improvement) throw fail(400, 'Schrijf eerst op hoe je één antwoord verbetert.');
            patch = { homework_submitted: now(), homework_marks: grade(items, row.homework_answers), improvement, improvement_question: question.id };
          }
          break;
        }
        default:
          throw fail(400, 'Onbekende actie.');
      }
      row = await store.update(row, patch);
      if (action === 'submit') {
        try {
          row = await reviewOpenAnswers(store, row);
        } catch {
          console.error('Weather test could not save the AI reviews.');
        }
      }
      return send(learnerView(student, assignment, row));
    } catch (error) {
      if (!error.status) console.error('Weather test database request failed.');
      return send({ error: error.status ? error.message : 'De opslag is tijdelijk niet bereikbaar.' }, error.status ?? 500);
    }
  };
}
