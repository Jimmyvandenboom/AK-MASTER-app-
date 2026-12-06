import test from 'node:test';
import assert from 'node:assert/strict';
import { extension, goals, homework, questions } from '../supabase/functions/weather-test/content.js';
import { cleanAnswer, outcomes, score, selectHomework } from '../supabase/functions/weather-test/logic.js';

test('25 vragen, 19 bronvragen, vier CE-bewerkingen en elk leerdoel automatisch toetsbaar', () => {
  assert.equal(questions.length, 25);
  assert.equal(questions.filter(q => q.ce).length, 4);
  assert.equal(questions.filter(q => q.source).length, 19);
  assert.equal(new Set(questions.map(q => q.id)).size, 25);
  assert.deepEqual(new Set(questions.filter(q => q.type !== 'open').map(q => q.goal)), new Set(Object.keys(goals)));
});

test('deelpunten, blanco en open antwoorden', () => {
  assert.equal(score(questions[0], [' WIND ', 'Bewolking', 'neerslag', 'luchtdruk']), 4);
  assert.equal(score(questions[0], ['wind', 'Wind', 'neerslag', '']), 2);
  assert.equal(score(questions[0], cleanAnswer(questions[0], ['wind', 'grote regenbui', 0, 'bewolking', 'luchtdruk'])), 2);
  assert.equal(score(questions[0], undefined), 0);
  assert.equal(score(questions[16], ['Juist', 'Onjuist', 'Juist']), 2);
  assert.equal(score(questions[16], ['Juist', '', 'Juist']), 1);
  assert.equal(score(questions[16], ['Juist', '', '']), 0);
  assert.equal(score(questions[7], '   '), 0);
  assert.equal(score(questions[7], 'Een verklaring'), null);
});

test('het huiswerk kiest 8 unieke opdrachten op basis van gemiste doelen of verdieping', () => {
  const full = Object.fromEntries(questions.map(q => [q.id, q.points]));
  const low = Object.fromEntries(questions.map(q => [q.id, 0]));
  const rain = { ...full, w6: 0, 'w11-rain-type': 0 };
  const pressure = { ...full, w9: 0, w17: 0 };
  assert.deepEqual(selectHomework(full), extension.map(q => q.id));
  assert.equal(new Set(selectHomework(low)).size, 8);
  assert.ok(homework.filter(q => q.goal === 'rain').every(q => selectHomework(rain).includes(q.id)));
  assert.notDeepEqual(selectHomework(rain), selectHomework(pressure));
});

test('de noemer telt leerlingen die minimaal één doelvraag beantwoordden', () => {
  const rows = [
    { homework_submitted: true, homework_ids: ['h-rain-1','h-rain-2'], homework_answers: {'h-rain-1': 'Oost'}, homework_marks: {'h-rain-1': 1, 'h-rain-2': 0} },
    { homework_submitted: true, homework_ids: ['h-rain-1'], homework_answers: {'h-rain-1': 'West'}, homework_marks: {'h-rain-1': 0} },
    { homework_submitted: true, homework_ids: ['h-rain-1'], homework_answers: {}, homework_marks: {'h-rain-1': 0} },
  ];
  assert.deepEqual(outcomes(rows).find(row => row.id === 'rain'), { id: 'rain', label: goals.rain, practiced: 2, struggled: 1 });
});

test('vraag 3 vraagt om toepassing en oude antwoorden gelden alleen voor afgeronde pogingen', async () => {
  const { questionsForAttempt } = await import('../supabase/functions/weather-test/content.js');
  const { summarize } = await import('../supabase/functions/weather-test/logic.js');
  const row = { submitted: null, answers: { w3: '30' }, marks: {} };
  const question = questionsForAttempt(row)[2];
  assert.equal(question.id, 'w3-context');
  assert.equal(summarize(row).answered, 0);
  assert.equal(score(question, '30'), 0);
  assert.equal(score(question, question.options[2]), 1);

  const submitted = { ...row, submitted: '2026-12-06', marks: { w3: 1 } };
  assert.equal(questionsForAttempt(submitted)[2].id, 'w3');
  assert.equal(summarize(submitted).answered, 1);
  assert.equal(summarize(submitted).automaticPoints, 1);
});

test('vijf nieuwe bronvragen en oude ingeleverde resultaten behouden hun maximum', async () => {
  const { questionsForAttempt } = await import('../supabase/functions/weather-test/content.js');
  const { summarize } = await import('../supabase/functions/weather-test/logic.js');
  const challenge = questions.slice(20);
  assert.equal(challenge.length, 5);
  assert.ok(challenge.every(q => q.challenge && q.source && q.feedback));
  for (const q of challenge) {
    assert.equal(score(q, q.answer), q.type === 'open' ? null : 1);
    assert.equal(score(q, ''), 0);
  }
  const attempt = { submitted: true, marks: { w20: 1 }, answers: {} };
  assert.equal(questionsForAttempt(attempt).length, 20);
  assert.equal(summarize(attempt).maximum, 26);
  assert.equal(summarize(attempt).questionCount, 20);
  const updated = { ...attempt, marks: { ...attempt.marks, w21: 0 } };
  assert.equal(summarize(updated).maximum, 33);
  assert.equal(summarize(updated).questionCount, 25);
});
