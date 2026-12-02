import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// The scroll-driven morning sun: one soft orb that breathes slowly
// and changes shape as the visitor scrolls through how a call
// becomes a booking. Built with Three.js and GSAP ScrollTrigger.
// The scroll film follows SELENE from the Scrolltide library: two
// paper panels part over the first third of the scroll to reveal
// the sun, the camera rises as the sun climbs, and a route draws
// itself across the bottom of the stage in three legs, one per
// chapter, with a rider dot riding the line. The orb is the morning
// sun over the desk, in the desk palette: clinic teal, leaf sage,
// warm light. It never spins in the calm final chapter, where the
// booking is settled.
gsap.registerPlugin(ScrollTrigger)

const ROUTE_LEGS = [
  'M 40 88 C 180 24, 320 24, 460 88',
  'M 460 88 C 580 116, 700 28, 840 72',
  'M 840 72 C 960 32, 1060 48, 1160 72',
]

type Chapter = {
  title: string
  body: string
  flatten: number
  swell: number
  spin: number
  color: string
}

const CHAPTERS: Chapter[] = [
  {
    title: 'The phone rings',
    body: 'The receptionist answers, listens, and checks what the caller needs.',
    flatten: 1,
    swell: 0.08,
    spin: 0.12,
    color: '#0F766E',
  },
  {
    title: 'A time is offered',
    body: 'The first opening that fits is offered, and the caller’s name is taken.',
    flatten: 0.78,
    swell: 0.18,
    spin: 0.05,
    color: '#5F6F4E',
  },
  {
    title: 'Booked in',
    body: 'The booking lands on today’s list, and the caller gets a message to confirm.',
    flatten: 0.42,
    swell: 0.02,
    spin: 0,
    color: '#0F766E',
  },
]

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

export default function DeskOrb() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const leftPartRef = useRef<HTMLDivElement>(null)
  const rightPartRef = useRef<HTMLDivElement>(null)
  const legRefs = useRef<(SVGPathElement | null)[]>([])
  const riderRef = useRef<SVGGElement>(null)
  const [active, setActive] = useState(0)
  const [failed, setFailed] = useState(false)
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // Without WebGL the route still draws itself: fully drawn, rider at the end.
  useEffect(() => {
    if (!failed) return
    legRefs.current.forEach((leg) => { if (leg) leg.style.strokeDashoffset = '0' })
    const last = legRefs.current[CHAPTERS.length - 1]
    if (last && riderRef.current) {
      const point = last.getPointAtLength(last.getTotalLength())
      riderRef.current.setAttribute('transform', `translate(${point.x} ${point.y})`)
    }
  }, [failed])

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return

    let renderer: THREE.WebGLRenderer | null = null
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    } catch {
      setFailed(true)
    }
    if (!renderer) {
      setFailed(true)
      // No WebGL: the still disc and the fully drawn route show
      // instead, but the steps still follow the scroll.
      const trigger = ScrollTrigger.create({
        trigger: wrap,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.6,
        onUpdate: (self) => {
          const step = Math.min(CHAPTERS.length - 1, Math.floor(self.progress * CHAPTERS.length))
          setActive((current) => (current === step ? current : step))
        },
      })
      return () => { trigger.kill() }
    }

    const small = window.innerWidth < 640
    const detail = small ? 10 : 16
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2))
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100)
    camera.position.set(0, 0, 7)

    scene.add(new THREE.AmbientLight(0xffffff, 1.25))
    scene.add(new THREE.HemisphereLight(0xfff6e0, 0x0f766e, 0.5))
    const key = new THREE.DirectionalLight(0xffeec4, 1.6)
    key.position.set(2.5, 3, 3)
    scene.add(key)
    const fill = new THREE.DirectionalLight(0xe3f0ee, 0.6)
    fill.position.set(-3, -1, 2)
    scene.add(fill)

    const geometry = new THREE.IcosahedronGeometry(1, detail)
    const base = (geometry.attributes.position.array as Float32Array).slice()
    const material = new THREE.MeshStandardMaterial({
      color: new THREE.Color(CHAPTERS[0].color),
      roughness: 0.5,
      metalness: 0.05,
    })
    const orb = new THREE.Mesh(geometry, material)
    orb.scale.setScalar(0.9)
    scene.add(orb)

    const ringGeometry = new THREE.TorusGeometry(1.35, 0.05, 12, 96)
    const ringMaterial = new THREE.MeshBasicMaterial({ color: 0x0f766e, transparent: true, opacity: 0 })
    const ring = new THREE.Mesh(ringGeometry, ringMaterial)
    ring.rotation.x = Math.PI / 3
    scene.add(ring)

    const progress = { target: 0, smooth: 0 }
    let visible = true
    let frame = 0
    let last = performance.now()
    let disposed = false

    const resize = () => {
      const width = canvas.clientWidth || 1
      const height = canvas.clientHeight || 1
      renderer?.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    }
    const resizeObserver = new ResizeObserver(() => {
      resize()
      if (reduced) renderAt(0, 0)
    })
    resizeObserver.observe(canvas)

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !reduced) loop()
    })
    observer.observe(wrap)

    const positions = geometry.attributes.position as THREE.BufferAttribute
    const colorA = new THREE.Color()
    const colorB = new THREE.Color()

    function renderAt(p: number, time: number) {
      const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
      const smooth = (t: number) => { const x = clamp01(t); return x * x * (3 - 2 * x) }
      const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp01(t), 3)
      // The paper parts over the first third of the scroll, revealing
      // the sun. Under reduced motion the panels are hidden by CSS,
      // and the route below is fully drawn.
      const part = smooth(p / 0.3)
      if (leftPartRef.current) leftPartRef.current.style.transform = `translateX(${-part * 105}%)`
      if (rightPartRef.current) rightPartRef.current.style.transform = `translateX(${part * 105}%)`
      // The route draws itself over the rest of the scroll, one leg
      // per chapter, with the rider dot riding the active leg.
      const routeP = reduced ? 1 : p
      const u = clamp01((routeP - 0.3) / 0.62) * CHAPTERS.length
      const activeLeg = Math.min(CHAPTERS.length - 1, Math.floor(u))
      legRefs.current.forEach((leg, i) => {
        if (!leg) return
        const k = easeOutCubic(u - i)
        leg.style.strokeDashoffset = String(1 - k)
        if (i === activeLeg && riderRef.current) {
          const point = leg.getPointAtLength(leg.getTotalLength() * k)
          riderRef.current.setAttribute('transform', `translate(${point.x} ${point.y})`)
        }
      })
      // The camera rises and draws in as the sun climbs.
      camera.position.y = lerp(-0.7, 0.8, routeP)
      camera.position.z = lerp(8, 6.5, routeP)
      camera.lookAt(0, 0.1, 0)
      orb.position.y = lerp(-0.5, 0.45, routeP)
      const scaled = Math.min(1, Math.max(0, p)) * (CHAPTERS.length - 1)
      const index = Math.min(CHAPTERS.length - 2, Math.floor(scaled))
      const t = scaled - index
      const a = CHAPTERS[index]
      const b = CHAPTERS[index + 1]
      const flatten = lerp(a.flatten, b.flatten, t)
      const swell = lerp(a.swell, b.swell, t)
      const spin = lerp(a.spin, b.spin, t)
      colorA.set(a.color)
      colorB.set(b.color)
      material.color.copy(colorA).lerp(colorB, t)
      orb.scale.set(0.9, 0.9 * flatten, 0.9)
      orb.rotation.y += spin * 0.016
      const breathe = 1 + Math.sin(time * 0.0006) * 0.02
      orb.scale.multiplyScalar(breathe)
      ringMaterial.opacity = THREE.MathUtils.clamp((scaled - 1.4) / 0.6, 0, 0.9)
      ring.rotation.z = time * 0.00004
      for (let i = 0; i < positions.count; i++) {
        const bx = base[i * 3]
        const by = base[i * 3 + 1]
        const bz = base[i * 3 + 2]
        const wave =
          Math.sin(bx * 2.1 + time * 0.0009) * Math.cos(by * 1.7 - time * 0.0006) +
          Math.sin(bz * 2.4 + by * 1.3 + time * 0.0004)
        const push = 1 + swell * wave * 0.5
        positions.setXYZ(i, bx * push, by * push, bz * push)
      }
      positions.needsUpdate = true
      geometry.computeVertexNormals()
      renderer?.render(scene, camera)
    }

    function loop() {
      cancelAnimationFrame(frame)
      const tick = (now: number) => {
        if (disposed || !visible || reduced || document.hidden) return
        const dt = Math.min(250, now - last)
        last = now
        // Time based easing, so the morph lands at the same speed on a
        // slow software renderer as on a fast GPU. A fixed per frame
        // factor left the ring hidden on slow frames.
        progress.smooth += (progress.target - progress.smooth) * (1 - Math.exp(-dt * 0.008))
        if (Math.abs(progress.target - progress.smooth) < 0.0005) progress.smooth = progress.target
        renderAt(progress.smooth, now)
        frame = requestAnimationFrame(tick)
      }
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }

    let trigger: ScrollTrigger | null = null
    if (reduced) {
      resize()
      renderAt(0, 0)
    } else {
      resize()
      renderAt(0, 0)
      trigger = ScrollTrigger.create({
        trigger: wrap,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.6,
        onUpdate: (self) => {
          progress.target = self.progress
          const step = Math.min(CHAPTERS.length - 1, Math.floor(self.progress * CHAPTERS.length))
          setActive((current) => (current === step ? current : step))
        },
      })
      loop()
      const refresh = () => ScrollTrigger.refresh()
      window.addEventListener('load', refresh)
      const onVisibility = () => {
        if (!document.hidden && visible) loop()
      }
      document.addEventListener('visibilitychange', onVisibility)
      return () => {
        disposed = true
        cancelAnimationFrame(frame)
        window.removeEventListener('load', refresh)
        document.removeEventListener('visibilitychange', onVisibility)
        trigger?.kill()
        resizeObserver.disconnect()
        observer.disconnect()
        geometry.dispose()
        material.dispose()
        ringGeometry.dispose()
        ringMaterial.dispose()
        renderer?.dispose()
      }
    }

    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      observer.disconnect()
      geometry.dispose()
      material.dispose()
      ringGeometry.dispose()
      ringMaterial.dispose()
      renderer?.dispose()
    }
    // Mount once: the scroll rig owns its own progress after that.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div ref={wrapRef} className={`orb-scroll${reduced ? ' orb-reduced' : ''}`} data-testid="desk-orb">
      <div className="orb-sticky">
        {!failed && (
          <>
            <div ref={leftPartRef} className="orb-part orb-part-left" aria-hidden="true" />
            <div ref={rightPartRef} className="orb-part orb-part-right" aria-hidden="true" />
          </>
        )}
        <div className="orb-stage">
          <div className="orb-copy">
            <p className="ledger-kicker">How a call becomes a booking</p>
            <h2>One call, one list, one morning</h2>
            <ol className="orb-steps">
              {CHAPTERS.map((chapter, index) => (
                <li key={chapter.title} className={reduced || active === index ? 'orb-step-active' : ''} aria-current={active === index ? 'step' : undefined}>
                  <h3>{chapter.title}</h3>
                  <p className="muted">{chapter.body}</p>
                </li>
              ))}
            </ol>
          </div>
          {failed ? (
            <div className="orb-fallback" aria-hidden="true" />
          ) : (
            <canvas ref={canvasRef} className="orb-canvas" aria-hidden="true" />
          )}
        </div>
        <svg className="orb-route" viewBox="0 0 1200 120" preserveAspectRatio="none" role="img" aria-label="The route a call takes, from the phone to the booked slot.">
          <g aria-hidden="true">
            {ROUTE_LEGS.map((d) => <path key={d} className="route-ghost" d={d} />)}
          </g>
          <g aria-hidden="true">
            {ROUTE_LEGS.map((d, i) => (
              <path key={d} ref={(el) => { legRefs.current[i] = el }} className="route-leg" d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} />
            ))}
          </g>
          <g ref={riderRef} transform="translate(40 88)" aria-hidden="true">
            <circle className="route-rider-ring" r="11" />
            <circle className="route-rider" r="4.5" />
          </g>
        </svg>
      </div>
    </div>
  )
}
