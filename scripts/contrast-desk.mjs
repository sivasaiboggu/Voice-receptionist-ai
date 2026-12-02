// Print the WCAG 2.2 contrast matrix for the dashboard color tokens.
import { readFile } from 'node:fs/promises'

const tokens = JSON.parse(await readFile(new URL('../frontend/src/tokens.json', import.meta.url), 'utf8'))
const pairs = [
  ['Body text on canvas', 'foreground', 'background', 4.5],
  ['Body text on panel', 'foreground', 'surface', 4.5],
  ['Body text on selected panel', 'foreground', 'primary-soft', 4.5],
  ['Secondary text on canvas', 'secondary', 'background', 4.5],
  ['Secondary text on panel', 'secondary', 'surface', 4.5],
  ['Secondary text on muted fill', 'secondary', 'muted', 4.5],
  ['Secondary text on selected panel', 'secondary', 'primary-soft', 4.5],
  ['Primary link on panel', 'primary', 'surface', 4.5],
  ['Primary link on selected panel', 'primary', 'primary-soft', 4.5],
  ['Primary button label', 'primary-ink', 'primary', 4.5],
  ['Hovered primary button label', 'primary-ink', 'primary-hover', 4.5],
  ['Control boundary on canvas', 'control', 'background', 3],
  ['Control boundary on panel', 'control', 'surface', 3],
  ['Focus ring on canvas', 'primary', 'background', 3],
  ['Schedule timezone accent', 'accent', 'background', 4.5],
  ['Positive status', 'success', 'success-bg', 4.5],
  ['Caution status', 'warning', 'warning-bg', 4.5],
  ['Urgent status', 'danger', 'danger-bg', 4.5],
  ['Inline error on panel', 'danger', 'surface', 4.5],
  ['Destructive button label', 'danger-ink', 'danger-action', 4.5],
  ['Chart bar on track', 'chart', 'muted', 3],
  ['Rail label', 'foreground', 'surface', 4.5],
  ['Rail secondary label', 'secondary', 'surface', 4.5],
  ['Selected rail icon', 'primary', 'primary-soft', 3],
  ['Call console and counter text', 'desk-ink', 'plate', 4.5],
  ['Call console secondary text', 'desk-secondary', 'plate', 4.5],
  ['Call console signal', 'desk-accent', 'plate', 3],
]

function luminance(hex) {
  const [r, g, b] = hex.slice(1).match(/.{2}/g).map((pair) => {
    const channel = parseInt(pair, 16) / 255
    return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4
  })
  return .2126 * r + .7152 * g + .0722 * b
}

function contrast(theme, foreground, background) {
  const a = luminance(tokens[theme][foreground].hex)
  const b = luminance(tokens[theme][background].hex)
  return (Math.max(a, b) + .05) / (Math.min(a, b) + .05)
}

console.log('| Use | Light | Dark | AA minimum |\n| --- | ---: | ---: | ---: |')
for (const [use, ink, surface, minimum] of pairs) {
  const light = contrast('light', ink, surface)
  const dark = contrast('dark', ink, surface)
  console.log(`| ${use} | ${light.toFixed(2)}:1 | ${dark.toFixed(2)}:1 | ${minimum}:1 |`)
  if (Math.min(light, dark) < minimum) process.exitCode = 1
}
