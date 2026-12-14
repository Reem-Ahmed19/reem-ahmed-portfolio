import { useCallback, useEffect, useRef, useState } from 'react'

/*
 * Data hook used by every page:
 *   const { data, loading, error, refreshing, slow, reload } = useData(() => getProjects(f), [f])
 *
 * - When the inputs change (search, filters) the old results stay on screen
 *   while the new ones load: `refreshing` is true during that time.
 * - `slow` turns true if the answer takes longer than a few seconds.
 * - After a failure it tries again by itself when the connection comes back,
 *   and `reload()` lets a Retry button do the same.
 * (Caching and automatic retries live in lib/api.js.)
 */
const SLOW_MS = 3500

export function useData(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null, slow: false })
  const [nonce, setNonce] = useState(0)
  const fnRef = useRef(fn)
  fnRef.current = fn
  const reload = useCallback(() => setNonce((n) => n + 1), [])

  useEffect(() => {
    let alive = true
    setState((s) => ({ ...s, loading: true, error: null, slow: false }))
    const slowTimer = setTimeout(() => alive && setState((s) => (s.loading ? { ...s, slow: true } : s)), SLOW_MS)
    fnRef
      .current()
      .then((data) => alive && setState({ data, loading: false, error: null, slow: false }))
      .catch((error) => {
        console.error(error)
        if (alive) setState({ data: null, loading: false, error, slow: false })
      })
    return () => {
      alive = false
      clearTimeout(slowTimer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce])

  // came back online after a failure: try again by itself
  useEffect(() => {
    if (!state.error) return
    const on = () => reload()
    window.addEventListener('online', on)
    return () => window.removeEventListener('online', on)
  }, [state.error, reload])

  return { ...state, refreshing: state.loading && state.data != null, reload }
}
