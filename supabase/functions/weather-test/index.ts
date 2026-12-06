import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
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
const read = (student: string, classId: string) => validId(student) && validId(classId)
  ? result(attempts().select('*').eq('student_id', student).eq('class_id', classId).maybeSingle()) : null;

Deno.serve(makeHandler({
  async student(token: unknown) {
    if (typeof token !== 'string' || !/^[0-9a-f]{48}$/.test(token)) return null;
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token)));
    const hash = Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
    const row = await result(db.from('quest_students').select('id,first_name,class_id,quest_classes(label)').eq('token_hash', hash).maybeSingle());
    return row && { id: row.id, classId: row.class_id, firstName: row.first_name, className: row.quest_classes?.label };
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
  async start(student: { id: string; classId: string }) {
    await result(attempts().upsert({ student_id: student.id, class_id: student.classId }, { onConflict: 'student_id', ignoreDuplicates: true }));
    return await read(student.id, student.classId);
  },
  async update(row: { student_id: string; class_id: string; revision: number }, patch: object) {
    const updated = await result(attempts().update({ ...patch, revision: row.revision + 1 })
      .eq('student_id', row.student_id).eq('class_id', row.class_id).eq('revision', row.revision).select().maybeSingle());
    if (!updated) throw Object.assign(new Error('Er is een nieuwere versie. Herlaad om verder te gaan.'), { status: 409 });
    return updated;
  },
  async dashboard(classId: string) {
    const [students, rows] = await Promise.all([
      result(db.from('quest_students').select('id,first_name').eq('class_id', classId).order('first_name')),
      result(attempts().select('*').eq('class_id', classId)),
    ]);
    return { students, rows };
  },
}));
