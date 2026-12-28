import { useEffect, useState } from 'react'

export function Launch({ reduced }) {
  const [show, setShow] = useState(() => !reduced && !location.hash && scrollY < 2)
  useEffect(() => {
    if (!show || reduced) return
    const skip = event => {
      if (event.type !== 'keydown' || ['Escape','Tab','Enter',' '].includes(event.key)) setShow(false)
    }
    const timer = setTimeout(() => setShow(false), 2280)
    window.addEventListener('keydown', skip)
    window.addEventListener('wheel', skip, { passive: true })
    window.addEventListener('touchmove', skip, { passive: true })
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', skip)
      window.removeEventListener('wheel', skip)
      window.removeEventListener('touchmove', skip)
    }
  }, [show, reduced])
  if (!show || reduced) return null
  return (
    <button className="launch label"
      aria-label="Skip introduction" onClick={() => setShow(false)}>
      <i className="eclipse" aria-hidden="true"><i /></i>
      <span>Skip ↗</span>
    </button>
  )
}
