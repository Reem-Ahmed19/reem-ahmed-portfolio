import { supabase } from './supabase'
import * as seed from '../data/seed'
import { track } from './net'

/*
 * Every read goes through cached(): the same request is only sent once
 * (pages ask for the profile several times), answers are kept for a minute,
 * slow requests are reported to the loading indicators, and failed requests
 * are retried twice before giving up.
 */
const memo = new Map()
const TTL = 60_000
const pause = (ms) => new Promise((r) => setTimeout(r, ms))
async function withRetry(fn, tries = 3) {
  let last
  for (let i = 0; i < tries; i++) {
    try {
      return await fn()
    } catch (e) {
      last = e
      if (i < tries - 1) await pause(800 * (i + 1) ** 2)
    }
  }
  throw last
}
function cached(name, fn) {
  return (...args) => {
    const key = name + JSON.stringify(args)
    let hit = memo.get(key)
    if (!hit || Date.now() - hit.t >= TTL) {
      hit = { p: track(withRetry(() => fn(...args))), t: Date.now() }
      memo.set(key, hit)
      hit.p.catch(() => memo.delete(key))
    }
    const p = hit.p
    // hand every caller its own copy so one page can't change another page's data
    return p.then((d) => (d == null ? d : structuredClone(d)))
  }
}

// Every function returns plain data. With Supabase connected it queries the
// database; otherwise it answers from the local seed so the site still works.

// (in development you can test loading screens: ?delay=6000 or ?fail=1 in the address)
const devParams = import.meta.env.DEV ? new URLSearchParams(location.search) : null
const DELAY = Number(devParams?.get('delay')) || 120
const FAIL = devParams?.has('fail')
const local = (data) =>
  new Promise((r, j) => setTimeout(() => (FAIL ? j(new Error('Failed to fetch')) : r(structuredClone(data))), DELAY))

async function run(query) {
  const { data, error } = await query
  if (error) throw error
  return data
}

async function getProfileRaw() {
  if (!supabase) return local(seed.profile)
  return run(supabase.from('profile').select('*').eq('id', 1).single())
}

async function getPageRaw(key) {
  if (!supabase) return local(seed.pages.find((p) => p.key === key) || null)
  return run(supabase.from('pages').select('*').eq('key', key).maybeSingle())
}

async function getCategoriesRaw() {
  if (!supabase) {
    const cats = seed.categories
      .map((c) => ({ ...c, project_count: seed.projects.filter((p) => p.category_slug === c.slug).length }))
      .sort((a, b) => a.sort - b.sort)
    return local(cats)
  }
  const rows = await run(supabase.from('categories').select('*, projects(count)').order('sort'))
  return rows.map(({ projects, ...c }) => ({ ...c, project_count: projects?.[0]?.count ?? 0 }))
}

async function getCategoryBySlugRaw(slug) {
  if (!supabase) return local(seed.categories.find((c) => c.slug === slug) || null)
  return run(supabase.from('categories').select('*').eq('slug', slug).maybeSingle())
}

/**
 * @param {{ search?: string, category?: string, tool?: string, featured?: boolean, sort?: 'new'|'old'|'az' }} f
 */
async function getProjectsRaw(f = {}) {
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

async function getProjectBySlugRaw(slug) {
  if (!supabase) return local(seed.projects.find((p) => p.slug === slug) || null)
  return run(supabase.from('projects').select('*').eq('slug', slug).maybeSingle())
}

/** all tools used across projects, for the filter chips */
async function getToolsRaw() {
  const list = await getProjects()
  return [...new Set(list.flatMap((p) => p.tools || []))].sort()
}

const table = (name, localData, order = 'sort') => async () => {
  if (!supabase) return local(localData)
  return run(supabase.from(name).select('*').order(order))
}
export const getServices = cached('services', table('services', seed.services))
export const getSkills = cached('skills', table('skills', seed.skills))
export const getExperience = cached('experience', table('experience', seed.experience))
export const getEducation = cached('education', table('education', seed.education))
export const getProcess = cached('process', table('process_steps', seed.processSteps, 'step'))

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

export const getProfile = cached('getProfile', getProfileRaw)
export const getPage = cached('getPage', getPageRaw)
export const getCategories = cached('getCategories', getCategoriesRaw)
export const getCategoryBySlug = cached('getCategoryBySlug', getCategoryBySlugRaw)
export const getProjects = cached('getProjects', getProjectsRaw)
export const getProjectBySlug = cached('getProjectBySlug', getProjectBySlugRaw)
export const getTools = cached('getTools', getToolsRaw)
