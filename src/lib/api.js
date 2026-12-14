import { supabase } from './supabase'
import * as seed from '../data/seed'

// Every function returns plain data. With Supabase connected it queries the
// database; otherwise it answers from the local seed so the site still works.

const local = (data) => new Promise((r) => setTimeout(() => r(structuredClone(data)), 120))

async function run(query) {
  const { data, error } = await query
  if (error) throw error
  return data
}

export async function getProfile() {
  if (!supabase) return local(seed.profile)
  return run(supabase.from('profile').select('*').eq('id', 1).single())
}

export async function getPage(key) {
  if (!supabase) return local(seed.pages.find((p) => p.key === key) || null)
  return run(supabase.from('pages').select('*').eq('key', key).maybeSingle())
}

export async function getCategories() {
  if (!supabase) {
    const cats = seed.categories
      .map((c) => ({ ...c, project_count: seed.projects.filter((p) => p.category_slug === c.slug).length }))
      .sort((a, b) => a.sort - b.sort)
    return local(cats)
  }
  const rows = await run(supabase.from('categories').select('*, projects(count)').order('sort'))
  return rows.map(({ projects, ...c }) => ({ ...c, project_count: projects?.[0]?.count ?? 0 }))
}

export async function getCategoryBySlug(slug) {
  if (!supabase) return local(seed.categories.find((c) => c.slug === slug) || null)
  return run(supabase.from('categories').select('*').eq('slug', slug).maybeSingle())
}

/**
 * @param {{ search?: string, category?: string, tool?: string, featured?: boolean, sort?: 'new'|'old'|'az' }} f
 */
export async function getProjects(f = {}) {
  const search = (f.search || '').trim()
  if (!supabase) {
    let list = seed.projects.slice()
    if (f.category && f.category !== 'all') list = list.filter((p) => p.category_slug === f.category)
    if (f.tool && f.tool !== 'all') list = list.filter((p) => p.tools.includes(f.tool))
    if (f.featured) list = list.filter((p) => p.featured)
    if (search) {
      const q = search.toLowerCase()
      list = list.filter((p) =>
        [p.title, p.summary, p.role, ...p.tools].join(' ').toLowerCase().includes(q),
      )
    }
    list.sort(sorter(f.sort))
    return local(list)
  }
  let q = supabase.from('projects').select('*')
  if (f.category && f.category !== 'all') q = q.eq('category_slug', f.category)
  if (f.tool && f.tool !== 'all') q = q.contains('tools', [f.tool])
  if (f.featured) q = q.eq('featured', true)
  if (search) {
    const s = search.replace(/[%,()]/g, ' ')
    q = q.or(`title.ilike.%${s}%,summary.ilike.%${s}%,role.ilike.%${s}%`)
  }
  if (f.sort === 'az') q = q.order('title')
  else if (f.sort === 'old') q = q.order('year', { ascending: true })
  else if (f.sort === 'new') q = q.order('year', { ascending: false })
  else q = q.order('sort')
  return run(q)
}

function sorter(sort) {
  if (sort === 'az') return (a, b) => a.title.localeCompare(b.title)
  if (sort === 'old') return (a, b) => a.year - b.year
  if (sort === 'new') return (a, b) => b.year - a.year
  return (a, b) => a.sort - b.sort
}

export async function getProjectBySlug(slug) {
  if (!supabase) return local(seed.projects.find((p) => p.slug === slug) || null)
  return run(supabase.from('projects').select('*').eq('slug', slug).maybeSingle())
}

/** all tools used across projects, for the filter chips */
export async function getTools() {
  const list = await getProjects()
  return [...new Set(list.flatMap((p) => p.tools || []))].sort()
}

const table = (name, localData, order = 'sort') => async () => {
  if (!supabase) return local(localData)
  return run(supabase.from(name).select('*').order(order))
}
export const getServices = table('services', seed.services)
export const getSkills = table('skills', seed.skills)
export const getExperience = table('experience', seed.experience)
export const getEducation = table('education', seed.education)
export const getProcess = table('process_steps', seed.processSteps, 'step')

/** Contact form → contact_messages table */
export async function sendMessage(msg) {
  if (!supabase) {
    // no database connected: pretend it worked so you can test the UI
    console.info('[contact] (local mode) message:', msg)
    await new Promise((r) => setTimeout(r, 700))
    return { ok: true, local: true }
  }
  const { error } = await supabase.from('contact_messages').insert(msg)
  if (error) throw error
  return { ok: true }
}
