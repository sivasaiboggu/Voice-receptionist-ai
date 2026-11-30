import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

test('Overview omits the count for messages the desk cannot mark handled', () => {
  const overview = readFileSync(new URL('../src/pages/Overview.tsx', import.meta.url), 'utf8')
  assert.doesNotMatch(overview, /unhandled_messages|Messages to return/)
})
