// Membuat supabase/seed.sql dari katalog di src/data. Jalankan: npm run seed:generate
import { build } from 'esbuild'
import { writeFileSync } from 'node:fs'

const { outputFiles } = await build({
  entryPoints: ['src/data/mockTryouts.ts'], bundle: true, format: 'esm', write: false,
})
const { catalog } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`)

const text = (v) => (v == null ? 'null' : `'${String(v).replaceAll("'", "''")}'`)
const json = (v) => (v == null ? 'null' : `${text(JSON.stringify(v))}::jsonb`)
const array = (v) => `array[${v.map(text).join(', ')}]::text[]`

function upsert(table, columns, rows) {
  const updates = columns.slice(1).map((c) => `${c} = excluded.${c}`).join(', ')
  return `insert into public.${table} (${columns.join(', ')}) values\n${rows.map((r) => `  (${r.join(', ')})`).join(',\n')}\non conflict (id) do update set ${updates};\n`
}

const { questions, tryouts, packages } = catalog
const sql = [
  '-- Dibuat oleh scripts/generate-seed.mjs. Jangan diubah langsung; ubah src/data lalu buat ulang.',
  '-- Aman dijalankan berulang: katalog diperbarui, progres pengguna tidak disentuh.',
  'begin;\n',
  upsert('questions',
    ['id', 'subtest', 'topic', 'stem', 'options', 'answer', 'weights', 'explanation', 'figure', 'option_figures', 'position'],
    questions.map((q, i) => [
      text(q.id), text(q.subtest), text(q.topic), text(q.stem), json(q.options), text(q.answer), json(q.weights),
      text(q.explanation), json(q.figure), json(q.optionFigures), i,
    ])),
  upsert('tryouts', ['id', 'title', 'duration_min', 'position'],
    tryouts.map((t, i) => [text(t.id), text(t.title), t.durationMin, i])),
  `delete from public.tryout_questions where tryout_id in (${tryouts.map((t) => text(t.id)).join(', ')});`,
  'insert into public.tryout_questions (tryout_id, question_id, position)',
  'select v.tryout_id, q.question_id, q.position - 1 from (values',
  tryouts.map((t) => `  (${text(t.id)}, ${array(t.questionIds)})`).join(',\n'),
  ') v (tryout_id, question_ids), unnest(v.question_ids) with ordinality q (question_id, position);\n',
  upsert('packages', ['id', 'title', 'description', 'subtests', 'updated_on', 'position'],
    packages.map((p, i) => [text(p.id), text(p.title), text(p.description), array(p.subtests), text(p.updatedAt), i])),
  `delete from public.package_tryouts where package_id in (${packages.map((p) => text(p.id)).join(', ')});`,
  'insert into public.package_tryouts (package_id, tryout_id, position) values',
  packages.flatMap((p) => p.tryoutIds.map((id, i) => `  (${text(p.id)}, ${text(id)}, ${i})`)).join(',\n') + ';\n',
  'commit;',
].join('\n')

writeFileSync('supabase/seed.sql', sql + '\n')
console.log(`supabase/seed.sql: ${questions.length} soal, ${tryouts.length} try out, ${packages.length} paket`)
