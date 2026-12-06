import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import { gradeOpenAnswer } from '../exam-quest/open-review.js';
import { makeHandler } from './handler.js';

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false },
});

async function result(request: PromiseLike<{ data: any; error: any }>) {
  const { data, error } = await request;
  if (error) throw error;
  return data;
}

const validId = (id: unknown) => typeof id === 'string' && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);
const assignments = () => db.from('weather_assignments');
const attempts = () => db.from('weather_attempts');
const students = () => db.from('weather_students');

async function tokenHash(token: string) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token)));
  return Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
}

async function classLabel(classId: string | null) {
  if (!classId) return 'Proefstand';
  const row = await result(db.from('quest_classes').select('label').eq('id', classId).single());
  return row.label;
}

function read(student: string, classId: string | null) {
  if (!validId(student)) return null;
  const query = attempts().select('*').eq('student_id', student);
  if (classId === null) return result(query.is('class_id', null).maybeSingle());
  return validId(classId) ? result(query.eq('class_id', classId).maybeSingle()) : null;
}

Deno.serve(makeHandler({
  async review(question: any, answer: string) {
    const key = Deno.env.get('OPENAI_API_KEY');
    if (!key) return null;
    return await gradeOpenAnswer({
      key, question: question.text, answer, maxPoints: question.points,
      rubric: [question.answer, ...question.criteria].join('\n'),
    });
  },
  async enroll(name: string, classCode: string | null) {
    let classId = null;
    if (classCode !== null) {
      const cls = await result(db.from('quest_classes').select('id').eq('join_code', classCode).maybeSingle());
      if (!cls) return null;
      const active = await result(assignments().select('class_id').eq('class_id', cls.id).maybeSingle());
      if (!active) return null;
      classId = cls.id;
    }
    const token = Array.from(crypto.getRandomValues(new Uint8Array(24)), byte => byte.toString(16).padStart(2, '0')).join('');
    await result(students().insert({ class_id: classId, first_name: name, token_hash: await tokenHash(token) }));
    return token;
  },
  async student(token: unknown) {
    if (typeof token !== 'string' || !/^[0-9a-f]{48}$/.test(token)) return null;
    const row = await result(students().select('id,first_name,class_id').eq('token_hash', await tokenHash(token)).maybeSingle());
    return row && { id: row.id, classId: row.class_id, firstName: row.first_name, className: await classLabel(row.class_id) };
  },
  async teacher(token: string | undefined) {
    if (!token) return null;
    const { data } = await db.auth.getUser(token);
    if (!data.user) return null;
    const teacher = await result(db.from('energy_teachers').select('user_id').eq('user_id', data.user.id).maybeSingle());
    return teacher?.user_id;
  },
  async classes(teacher: string) {
    const [classes, records] = await Promise.all([
      result(db.from('quest_classes').select('id,label').order('label')),
      result(assignments().select('class_id,teacher_id')),
    ]);
    const owners = new Map(records.map((row: any) => [row.class_id, row.teacher_id]));
    return classes.filter((row: any) => !owners.has(row.id) || owners.get(row.id) === teacher)
      .map((row: any) => ({ ...row, active: owners.has(row.id) }));
  },
  assignment(classId: string) {
    return validId(classId) ? result(assignments().select('teacher_id').eq('class_id', classId).maybeSingle()) : null;
  },
  async activate(teacher: string, classId: string) {
    const conflict = (message: string) => Object.assign(new Error(message), { status: 409 });
    if (!validId(classId)) throw conflict('Kies een bestaande klas.');
    const { error } = await assignments().upsert({ class_id: classId, teacher_id: teacher }, { onConflict: 'class_id', ignoreDuplicates: true });
    if (error?.code === '23503') throw conflict('Kies een bestaande klas.');
    if (error) throw error;
    const row = await result(assignments().select('teacher_id').eq('class_id', classId).single());
    if (row.teacher_id !== teacher) throw conflict('Deze klastoets is al actief bij een andere docent.');
  },
  read,
  async start(student: { id: string; classId: string | null }) {
    await result(attempts().upsert({ student_id: student.id, class_id: student.classId }, { onConflict: 'student_id', ignoreDuplicates: true }));
    return await read(student.id, student.classId);
  },
  async update(row: { student_id: string; revision: number }, patch: object) {
    const updated = await result(attempts().update({ ...patch, revision: row.revision + 1 })
      .eq('student_id', row.student_id).eq('revision', row.revision).select().maybeSingle());
    if (!updated) throw Object.assign(new Error('Er is een nieuwere versie. Herlaad om verder te gaan.'), { status: 409 });
    return updated;
  },
  async dashboard(classId: string) {
    const [roster, rows] = await Promise.all([
      result(students().select('id,first_name').eq('class_id', classId).order('first_name')),
      result(attempts().select('*').eq('class_id', classId)),
    ]);
    return { students: roster, rows };
  },
}));
