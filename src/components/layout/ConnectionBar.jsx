import { useEffect, useRef, useState } from 'react'
import { useNet } from '../../lib/net'
import { StatusPill } from '../ui/Skeleton'

/** Small pill at the bottom of the screen when you go offline or come back online */
export function ConnectionBar() {
  const { online } = useNet()
  const [back, setBack] = useState(false)
  const was = useRef(online)

  useEffect(() => {
    if (online && !was.current) {
      setBack(true)
      const t = setTimeout(() => setBack(false), 2600)
      was.current = online
      return () => clearTimeout(t)
    }
    was.current = online
  }, [online])

  let pill = null
  if (!online) pill = <StatusPill tone="red">You’re offline. Showing what already loaded</StatusPill>
  else if (back) pill = <StatusPill tone="green">Back online</StatusPill>

  return <div className={`net-bar ${pill ? 'is-on' : ''}`}>{pill}</div>
}
