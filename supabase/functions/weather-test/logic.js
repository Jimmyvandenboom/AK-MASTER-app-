import { extension, goals, homework, questions, questionsForAttempt } from './content.js';

const normalize = value => String(value ?? '').trim().toLowerCase().replace(/\s+/gu, ' ');
export const answered = value => Array.isArray(value) ? value.some(answered) : Boolean(normalize(value));
export const maxPoints = items => items.reduce((sum, item) => sum + item.points, 0);

export function score(question, value) {
  if (question.type === 'open') return answered(value) ? null : 0;
  if (question.type === 'elements') {
    const unique = new Set((value ?? []).map(normalize));
    return question.accepted.filter(element => unique.has(element)).length;
  }
  if (question.type === 'statements') {
    const correct = question.answer.filter((answer, i) => value?.[i] === answer).length;
    return Math.max(0, correct - 1);
  }
  return (question.accepted ?? [question.answer]).some(answer => normalize(answer) === normalize(value)) ? question.points : 0;
}

export function cleanAnswer(question, value) {
  if (question.type === 'elements' || question.type === 'statements') {
    const entries = Array.isArray(value) ? value : [];
    const size = question.type === 'elements' ? 4 : question.statements.length;
    return Array.from({ length: size }, (_, i) => typeof entries[i] === 'string' ? entries[i].trim().slice(0, 60) : '');
  }
  return typeof value === 'string' ? value.trim().slice(0, 2500) : '';
}

export function selectHomework(marks) {
  const performance = Object.keys(goals).map(goal => {
    const items = questions.filter(q => q.goal === goal && q.type !== 'open');
    return { goal, loss: items.reduce((sum, q) => sum + q.points - marks[q.id], 0) / maxPoints(items) };
  }).sort((a, b) => b.loss - a.loss);
  const weak = performance.filter(item => item.loss > 0);
  if (!weak.length) return extension.map(q => q.id);
  const priority = weak.slice(0, 3).map(item => item.goal);
  const focused = priority.flatMap(goal => homework.filter(q => q.goal === goal));
  return [...focused, ...extension.filter(q => !priority.includes(q.goal)), ...extension.filter(q => priority.includes(q.goal))]
    .slice(0, 8).map(q => q.id);
}

export function homeworkQuestions(ids) {
  const bank = new Map([...homework, ...extension].map(q => [q.id, q]));
  return ids.map(id => bank.get(id));
}

export function present(items, marks) {
  return items.map(({ answer, accepted, criteria, feedback, ...q }) => marks
    ? { ...q, answer, feedback, criteria: criteria ?? [q.type === 'elements'
      ? 'Eén punt per verschillend geldig begrip, maximaal vier.'
      : 'Eén punt voor een juist antwoord.'] }
    : q);
}

export function summarize(row) {
  const items = questionsForAttempt(row);
  const marks = Object.values(row.marks);
  return {
    questionCount: items.length,
    answered: items.filter(q => answered(row.answers[q.id])).length,
    pending: marks.filter(mark => mark === null).length,
    points: marks.reduce((sum, mark) => sum + (mark ?? 0), 0),
    maximum: maxPoints(items),
    automaticPoints: items.filter(q => q.type !== 'open').reduce((sum, q) => sum + (row.marks[q.id] ?? 0), 0),
    automaticMaximum: maxPoints(items.filter(q => q.type !== 'open')),
  };
}

export function outcomes(rows) {
  return Object.entries(goals).map(([id, label]) => {
    let practiced = 0;
    let struggled = 0;
    for (const row of rows.filter(row => row.homework_submitted)) {
      const tasks = homeworkQuestions(row.homework_ids).filter(q => q.goal === id && answered(row.homework_answers[q.id]));
      if (tasks.length) {
        practiced++;
        if (tasks.some(q => row.homework_marks[q.id] < q.points)) struggled++;
      }
    }
    return { id, label, practiced, struggled };
  });
}
