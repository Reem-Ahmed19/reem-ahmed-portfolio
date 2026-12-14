import { useEffect, useState } from 'react'

/*
 * Tiny network-status store shared by the whole site:
 * - online: false while the browser reports no connection
 * - slow: true while any data request has been waiting longer than SLOW_MS
 */
const SLOW_MS = 3500
const pending = new Map() // id -> start time
const listeners = new Set()
let state = { online: typeof navigator === 'undefined' ? true : navigator.onLine, slow: false }
let timer = null
let nextId = 0

function emit(patch) {
  const next = { ...state, ...patch }
  if (next.online === state.online && next.slow === state.slow) return
  state = next
  listeners.forEach((l) => l(state))
}

function checkSlow() {
  clearTimeout(timer)
  if (!pending.size) return emit({ slow: false })
  const oldest = Math.min(...pending.values())
  const wait = SLOW_MS - (Date.now() - oldest)
  if (wait <= 0) emit({ slow: true })
  else timer = setTimeout(checkSlow, wait + 20)
}

/** Wrap a data promise so the site knows when the network is slow */
export function track(promise) {
  const id = ++nextId
  pending.set(id, Date.now())
  checkSlow()
  const done = () => {
    pending.delete(id)
    checkSlow()
  }
  promise.then(done, done)
  return promise
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => emit({ online: true }))
  window.addEventListener('offline', () => emit({ online: false }))
}

export function useNet() {
  const [s, set] = useState(state)
  useEffect(() => {
    listeners.add(set)
    set(state)
    return () => listeners.delete(set)
  }, [])
  return s
}

/** Network errors (no connection, timeout) vs. real database errors */
export function isNetworkError(err) {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return true
  const msg = String(err?.message || err || '').toLowerCase()
  return /failed to fetch|network|load failed|timeout|timed out|offline|fetch/.test(msg)
}
