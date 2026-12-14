// Turns src/data/seed.js into supabase/seed.sql   →   npm run seed
import { writeFileSync } from 'node:fs'
import * as seed from '../src/data/seed.js'

const lit = (v) => {
  if (v === null || v === undefined) return 'null'
  if (typeof v === 'number' || typeof v === 'boolean') return String(v)
  if (Array.isArray(v)) {
    if (v.length && typeof v[0] === 'object') return `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`
    return `array[${v.map(lit).join(',')}]::text[]`
  }
  if (typeof v === 'object') return `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`
  return `'${String(v).replace(/'/g, "''")}'`
}
const insert = (table, rows) => {
  if (!rows.length) return ''
  const cols = Object.keys(rows[0])
  return `insert into ${table} (${cols.join(', ')}) values\n${rows
    .map((r) => `  (${cols.map((c) => lit(r[c])).join(', ')})`)
    .join(',\n')};\n\n`
}

let sql = `-- Generated from src/data/seed.js — do not edit by hand, run \`npm run seed\`\n\n`
sql += `truncate profile, pages, projects, categories, services, skills, experience, education, process_steps restart identity cascade;\n\n`
sql += insert('profile', [{ id: 1, ...seed.profile }])
sql += insert('pages', seed.pages)
sql += insert('categories', seed.categories)
sql += insert('projects', seed.projects)
sql += insert('services', seed.services)
sql += insert('skills', seed.skills)
sql += insert('experience', seed.experience)
sql += insert('education', seed.education)
sql += insert('process_steps', seed.processSteps)
writeFileSync(new URL('../supabase/seed.sql', import.meta.url), sql)
console.log('✓ supabase/seed.sql written')
