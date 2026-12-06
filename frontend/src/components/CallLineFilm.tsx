import { useEffect, useRef, useState } from 'react'

// The scroll film: one line draws itself across the stage as the page
// scrolls, a rider dot rides it, and the three steps of a call light
// up one at a time. Vanilla JavaScript and SVG only: one
// requestAnimationFrame loop reads scroll progress and writes stroke
// dash offset and transforms directly. No Three.js, no GSAP, no
// animation library, and nothing spins: the final step stays still.
// Base styles are the finished state, so with no JavaScript the line
// reads fully drawn. Under reduced motion the film rests fully drawn
// with all three steps shown, and the section never traps the scroll.
const STEPS = [
  { title: 'The phone rings', body: 'The receptionist answers, listens, and checks what the caller needs.' },
  { title: 'A time is offered', body: 'The first opening that fits is offered, and the caller’s name is taken.' },
  { title: 'Booked in', body: 'The booking lands on today’s list, and the caller gets a message to confirm.' },
]

const LINE = 'M 40 60 C 240 20, 420 100, 600 60 S 960 20, 1160 60'

export default function CallLineFilm() {
  const wrapRef = useRef<HTMLElement>(null)
  const lineRef = useRef<SVGPathElement>(null)
  const riderRef = useRef<SVGGElement>(null)
  const [active, setActive] = useState(0)
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    if (reduced) return
    const wrap = wrapRef.current
    const line = lineRef.current
    const rider = riderRef.current
    if (!wrap || !line || !rider) return
    let frame = 0
    let queued = false
    const update = () => {
      queued = false
      const rect = wrap.getBoundingClientRect()
      const total = Math.max(1, rect.height - window.innerHeight)
      const progress = Math.min(1, Math.max(0, -rect.top / total))
      const length = line.getTotalLength()
      line.style.strokeDashoffset = String(1 - progress)
      const point = line.getPointAtLength(length * progress)
      rider.setAttribute('transform', `translate(${point.x} ${point.y})`)
      const step = Math.min(STEPS.length - 1, Math.floor(progress * STEPS.length))
      setActive((current) => (current === step ? current : step))
    }
    const onScroll = () => {
      if (queued) return
      queued = true
      frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [reduced])

  return (
    <section ref={wrapRef} className={`line-film${reduced ? ' line-film-reduced' : ''}`} aria-labelledby="film-heading" data-testid="call-line-film">
      <div className="line-film-sticky">
        <p className="ledger-kicker">How a call becomes a booking</p>
        <h2 id="film-heading">One call, one list, one morning</h2>
        <ol className="line-film-steps">
          {STEPS.map((step, index) => (
            <li key={step.title} className={reduced || active === index ? 'line-film-step-active' : ''} aria-current={active === index ? 'step' : undefined}>
              <span className="line-film-count" aria-hidden="true">{index + 1}</span>
              <h3>{step.title}</h3>
              <p className="muted">{step.body}</p>
            </li>
          ))}
        </ol>
        <svg className="line-film-line" viewBox="0 0 1200 120" preserveAspectRatio="none" role="img" aria-label="The route a call takes, from the phone to the booked slot.">
          <path className="line-ghost" d={LINE} aria-hidden="true" />
          <path ref={lineRef} className="line-drawn" d={LINE} pathLength={1} strokeDasharray="1 1" strokeDashoffset={0} aria-hidden="true" />
          <g ref={riderRef} transform="translate(1160 60)" aria-hidden="true">
            <circle className="line-rider-ring" r="11" />
            <circle className="line-rider" r="4.5" />
          </g>
        </svg>
      </div>
    </section>
  )
}
