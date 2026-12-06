import type { CSSProperties } from 'react'

// The call line: one row of bars that reads as a voice on a wire.
// Day mode plots the bookings on the line: booked times stand tall in
// walnut, the rest of the day rests as a quiet hairline. Live mode is
// the voice itself: the bars move while the call is on the line, and
// settle back to the quiet line when the call ends. No canvas, no
// library, transform and opacity only.
const BARS = 48
const WAVE = [0.35, 0.6, 0.9, 0.7, 0.45, 0.8, 1, 0.65, 0.4, 0.75, 0.55, 0.85]

function slotIndex(time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return -1
  return Math.min(BARS - 1, Math.max(0, Math.floor((hours * 60 + minutes) / 30)))
}

export default function CallLine({ mode, times = [], next, live = false, label, tall = false }: {
  mode: 'day' | 'live'
  times?: string[]
  next?: string
  live?: boolean
  label: string
  tall?: boolean
}) {
  const booked = new Set(times.map(slotIndex).filter((index) => index >= 0))
  const nextIndex = next ? slotIndex(next) : -1
  const bars = Array.from({ length: BARS }, (_, index) => {
    let height = 0.16
    let tone: 'quiet' | 'live' = 'quiet'
    if (mode === 'day') {
      if (index === nextIndex) { height = 1; tone = 'live' }
      else if (booked.has(index)) { height = 0.8; tone = 'live' }
    } else {
      // Live mode: the bars are the voice while the call is on the
      // line, and rest at the quiet line once it ends. The height
      // change rides the 240ms settle, so the wave visibly lands.
      height = live ? WAVE[index % WAVE.length] : 0.16
      tone = live ? 'live' : 'quiet'
    }
    return (
      <span
        key={index}
        aria-hidden="true"
        className={`call-line-bar call-line-bar-${tone}`}
        style={{ '--h': height } as CSSProperties}
      />
    )
  })
  return (
    <div
      role="img"
      aria-label={label}
      className={`call-line${tall ? ' call-line-tall' : ''}${mode === 'live' && live ? ' call-line-live' : ''}`}
    >
      {bars}
    </div>
  )
}
