import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const src = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src')
const read = (rel) => readFileSync(path.join(src, rel), 'utf8')
const files = (dir) => readdirSync(path.join(src, dir), { recursive: true })
  .filter((name) => /\.(tsx|ts|css)$/.test(name))
  .map((name) => path.join(src, dir, String(name)))

test('Wave 11: no Three.js, GSAP, orb or seeded generative hero in the UI', () => {
  assert.equal(existsSync(path.join(src, 'components', 'DeskOrb.tsx')), false)
  assert.equal(existsSync(path.join(src, 'components', 'MorningLines.tsx')), false)
  for (const file of [...files('components'), ...files('pages')]) {
    const text = readFileSync(file, 'utf8')
    assert.doesNotMatch(text, /from ['"]three['"]|from ['"]gsap['"]|ScrollTrigger|MorningLines|DeskOrb|morning-light|desk-sprig/, file)
  }
  const pkg = JSON.parse(readFileSync(path.resolve(src, '..', 'package.json'), 'utf8'))
  for (const dep of ['three', 'gsap', '@types/three', '@fontsource-variable/sora', '@fontsource-variable/newsreader', '@fontsource/pinyon-script']) {
    assert.equal(dep in (pkg.dependencies ?? {}), false, `${dep} still a dependency`)
    assert.equal(dep in (pkg.devDependencies ?? {}), false, `${dep} still a devDependency`)
  }
})

test('Wave 11: the front desk is the call line over the day plate and ledger', () => {
  const overview = read('pages/Overview.tsx')
  assert.match(overview, /CallLine/)
  assert.match(overview, /CallLineFilm/)
  assert.match(overview, /className="line-strip"/)
  assert.match(overview, /className="day-plate"/)
  assert.doesNotMatch(overview, /desk-sprig|MorningLines|DeskOrb/)
  const line = read('components/CallLine.tsx')
  assert.match(line, /role="img"/)
  assert.match(line, /aria-label/)
  assert.doesNotMatch(line, /three|gsap|<canvas/)
  const film = read('components/CallLineFilm.tsx')
  assert.match(film, /requestAnimationFrame/)
  assert.match(film, /strokeDashoffset/)
  assert.match(film, /prefers-reduced-motion/)
  assert.match(film, /The phone rings/)
  assert.match(film, /A time is offered/)
  assert.match(film, /Booked in/)
  assert.doesNotMatch(film, /from ['"]three['"]|from ['"]gsap['"]|ScrollTrigger/)
})

test('Wave 11: the live call header carries the wave, and it settles when the call ends', () => {
  const live = read('pages/LiveCall.tsx')
  assert.match(live, /CallLine mode="live"/)
  assert.match(live, /live=\{phase === 'running' \|\| typing\}/)
  const css = read('index.css')
  assert.match(css, /\.call-line-live \.call-line-bar/)
  assert.match(css, /@keyframes line-wave-a/)
  assert.doesNotMatch(css, /animation-delay/)
})

test('Wave 11: the new tokens are walnut and Fraunces with Archivo, panels 18px, controls 10px', () => {
  const tokens = JSON.parse(read('tokens.json'))
  assert.equal(tokens.light.primary.hex, '#6e4a2f')
  assert.equal(tokens.walnut['700'], '#6e4a2f')
  assert.equal(tokens.radius.panel, '18px')
  assert.equal(tokens.radius.control, '10px')
  assert.match(tokens.typography.display, /Fraunces/)
  assert.match(tokens.typography.body, /Archivo/)
  assert.doesNotMatch(JSON.stringify(tokens), /0f766e|5eead4|a84a5e|8a4a3e/)
})

test('Wave 11: no em dash in the new or rewritten pages', () => {
  for (const rel of ['components/CallLine.tsx', 'components/CallLineFilm.tsx', 'pages/Overview.tsx', 'pages/LiveCall.tsx']) {
    assert.doesNotMatch(read(rel), /\u2014/, rel)
  }
})

test('Wave 11: reduced motion rests the film and the wave, and nothing stays hidden', () => {
  const css = read('index.css')
  assert.match(css, /\.line-film-reduced \{ height: auto; \}/)
  assert.match(css, /\.line-film-steps li\.line-film-step-active \.line-film-count \{ background: var\(--primary\);/)
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/)
})
