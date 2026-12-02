import { useEffect, useRef, useState } from 'react'

// Morning Lines: the generative hero background for the day plate.
// Seeded flow field lines in the desk palette. See
// docs/redesign/wave8/algorithmic-philosophy.md for the philosophy.
// Chosen seed 20261202 is the default, so the hero always opens on
// the same drawing. The lines flow east across the band and arc
// around a morning sun point at the top right. Vanilla canvas, no
// extra art library.
export const MORNING_LINES_SEED = 20261202

type LineColor = 'teal' | 'sage' | 'warm' | 'mixed'

type LinesSettings = {
  seed: number
  speed: number
  lines: number
  color: LineColor
}

const DEFAULT_SETTINGS: LinesSettings = {
  seed: MORNING_LINES_SEED,
  speed: 0.6,
  lines: 96,
  color: 'mixed',
}

const STORAGE_KEY = 'vr-morning-lines'

const PALETTES: Record<LineColor, { light: string[]; dark: string[] }> = {
  teal: { light: ['#0F766E', '#0B5E57', '#149A8E'], dark: ['#2AA79B', '#3DBDB0', '#1E8A80'] },
  sage: { light: ['#5F6F4E', '#7A8A68', '#4C5A3E'], dark: ['#9AA98A', '#B3C0A2', '#7E9070'] },
  warm: { light: ['#B98A2F', '#8A4A3E', '#D9A441'], dark: ['#E3B95C', '#D69A8A', '#F0C96E'] },
  mixed: { light: ['#0F766E', '#5F6F4E', '#B98A2F'], dark: ['#2AA79B', '#9AA98A', '#E3B95C'] },
}

const COLOR_LABELS: Record<LineColor, string> = {
  teal: 'Teal',
  sage: 'Sage',
  warm: 'Warm light',
  mixed: 'Mixed',
}

function loadSettings(): LinesSettings {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return DEFAULT_SETTINGS
    const parsed = JSON.parse(saved) as Partial<LinesSettings>
    return {
      seed: Number.isFinite(parsed.seed) ? Math.trunc(parsed.seed as number) : DEFAULT_SETTINGS.seed,
      speed: Number.isFinite(parsed.speed) ? Math.min(2, Math.max(0.2, parsed.speed as number)) : DEFAULT_SETTINGS.speed,
      lines: Number.isFinite(parsed.lines) ? Math.min(160, Math.max(24, Math.trunc(parsed.lines as number))) : DEFAULT_SETTINGS.lines,
      color: parsed.color && parsed.color in PALETTES ? (parsed.color as LineColor) : DEFAULT_SETTINGS.color,
    }
  } catch {
    return DEFAULT_SETTINGS
  }
}

// Deterministic seeded generator, so one seed always draws one artwork.
function mulberry32(seed: number) {
  let value = seed >>> 0
  return () => {
    value = (value + 0x6d2b79f5) >>> 0
    let t = value
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export default function MorningLines() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawRef = useRef<() => void>(() => {})
  const settingsRef = useRef<LinesSettings>(loadSettings())
  const pointerRef = useRef({ x: -9999, y: -9999 })
  const [settings, setSettings] = useState<LinesSettings>(settingsRef.current)

  useEffect(() => {
    settingsRef.current = settings
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    } catch {
      // Storage is optional; the chosen seed still applies this visit.
    }
  }, [settings])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) return
    const parent = canvas.parentElement
    if (!parent) return
    const host = parent
    const surface = canvas

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let visible = true
    let phase = 0
    let last = performance.now()
    let dark = document.documentElement.classList.contains('dark')

    const themeObserver = new MutationObserver(() => {
      dark = document.documentElement.classList.contains('dark')
      draw()
    })
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    const resize = () => {
      const width = host.clientWidth
      const height = host.clientHeight
      if (!width || !height) return
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 640 ? 1.5 : 2)
      surface.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      draw()
    }
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(host)
    resize()

    const visibility = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible && !reduced.matches) loop()
      },
      { threshold: 0 },
    )
    visibility.observe(surface)

    const onPointer = (event: PointerEvent) => {
      const rect = surface.getBoundingClientRect()
      pointerRef.current = { x: event.clientX - rect.left, y: event.clientY - rect.top }
    }
    const onLeave = () => {
      pointerRef.current = { x: -9999, y: -9999 }
    }
    host.addEventListener('pointermove', onPointer)
    host.addEventListener('pointerleave', onLeave)

    function draw() {
      if (!context) return
      const { seed, lines, color } = settingsRef.current
      const width = host.clientWidth
      const height = host.clientHeight
      if (!width || !height) return
      const scale = surface.width / width
      context.setTransform(scale, 0, 0, scale, 0, 0)
      context.clearRect(0, 0, width, height)
      const random = mulberry32(seed)
      const palette = PALETTES[color][dark ? 'dark' : 'light']
      const small = width < 640
      const count = small ? Math.ceil(lines / 2) : lines
      const pointer = pointerRef.current
      for (let i = 0; i < count; i++) {
        let x = random() < 0.6 ? 0 : random() * width
        let y = random() * height
        const stroke = palette[Math.floor(random() * palette.length)]
        context.strokeStyle = stroke
        context.globalAlpha = 0.16 + random() * 0.14
        context.lineWidth = 1
        context.beginPath()
        context.moveTo(x, y)
        const steps = 46 + Math.floor(random() * 44)
        for (let step = 0; step < steps; step++) {
          const wander =
            Math.sin(y * 0.008 + seed * 0.001 + phase * 0.3) * 0.45 +
            Math.sin((x + y) * 0.002 - phase * 0.15) * 0.25
          let angle = wander
          // The morning sun sits at the top right of the band. Lines
          // near it bend around it, so the field reads as light
          // circling the sun; lines further away keep flowing east.
          const sunX = width * 0.82
          const sunY = height * 0.1
          const sunDx = x - sunX
          const sunDy = y - sunY
          const sunDist = Math.hypot(sunDx, sunDy)
          const sunReach = Math.max(width, height) * 0.55
          if (sunDist < sunReach) {
            const pull = (1 - sunDist / sunReach) * 0.6
            const tangent = Math.atan2(sunDy, sunDx) + Math.PI / 2
            const blendX = Math.cos(angle) * (1 - pull) + Math.cos(tangent) * pull
            const blendY = Math.sin(angle) * (1 - pull) + Math.sin(tangent) * pull
            angle = Math.atan2(blendY, blendX)
          }
          const dx = x - pointer.x
          const dy = y - pointer.y
          const dist = Math.hypot(dx, dy)
          if (dist < 120 && dist > 0.1) {
            angle += (Math.atan2(dy, dx) - angle) * 0.35 * (1 - dist / 120)
          }
          x += Math.cos(angle) * 6
          y += Math.sin(angle) * 6
          if (x < -8 || x > width + 8 || y < -8 || y > height + 8) break
          context.lineTo(x, y)
        }
        context.stroke()
      }
      context.globalAlpha = 1
    }

    drawRef.current = draw

    function loop() {      cancelAnimationFrame(frame)
      const tick = (now: number) => {
        if (!visible || reduced.matches) return
        const delta = Math.min(64, now - last)
        last = now
        phase += (delta / 1000) * settingsRef.current.speed
        draw()
        frame = requestAnimationFrame(tick)
      }
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }

    if (!reduced.matches) loop()
    const onReduced = () => {
      if (reduced.matches) cancelAnimationFrame(frame)
      else loop()
    }
    reduced.addEventListener('change', onReduced)
    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      visibility.disconnect()
      themeObserver.disconnect()
      reduced.removeEventListener('change', onReduced)
      host.removeEventListener('pointermove', onPointer)
      host.removeEventListener('pointerleave', onLeave)
    }
    // Draw once per settings change through the ref; the loop reads it live.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    // Redraw the settled frame when a control changes while the loop
    // is paused, so the panel always shows the setting it names.
    drawRef.current()
  }, [settings])

  const randomSeed = () => setSettings({ ...settings, seed: Math.floor(Math.random() * 900000) + 100000 })

  return (
    <>
      <canvas ref={canvasRef} className="morning-lines-canvas" aria-hidden="true" />
      <details className="morning-lines">
        <summary>Morning lines</summary>
        <div className="morning-lines-panel" role="group" aria-label="Morning lines settings">
          <label>
            Seed
            <span className="morning-lines-seed">
              <button type="button" className="desk-button" onClick={() => setSettings({ ...settings, seed: settings.seed - 1 })} aria-label="Previous seed">Previous</button>
              <input
                type="number"
                value={settings.seed}
                onChange={(event) => {
                  const value = Math.trunc(Number(event.target.value))
                  if (Number.isFinite(value)) setSettings({ ...settings, seed: value })
                }}
                aria-label="Seed"
              />
              <button type="button" className="desk-button" onClick={() => setSettings({ ...settings, seed: settings.seed + 1 })} aria-label="Next seed">Next</button>
              <button type="button" className="desk-button" onClick={randomSeed}>Random</button>
            </span>
          </label>
          <label>
            Speed <span className="data-text">{settings.speed.toFixed(1)}</span>
            <input type="range" min="0.2" max="2" step="0.1" value={settings.speed} onChange={(event) => setSettings({ ...settings, speed: Number(event.target.value) })} aria-label="Speed" />
          </label>
          <label>
            Lines <span className="data-text">{settings.lines}</span>
            <input type="range" min="24" max="160" step="4" value={settings.lines} onChange={(event) => setSettings({ ...settings, lines: Number(event.target.value) })} aria-label="Line count" />
          </label>
          <label>
            Colour
            <select value={settings.color} onChange={(event) => setSettings({ ...settings, color: event.target.value as LineColor })} aria-label="Line colour">
              {(Object.keys(COLOR_LABELS) as LineColor[]).map((key) => (
                <option key={key} value={key}>{COLOR_LABELS[key]}</option>
              ))}
            </select>
          </label>
          <button type="button" className="desk-button" onClick={() => setSettings(DEFAULT_SETTINGS)}>Reset lines</button>
        </div>
      </details>
    </>
  )
}
