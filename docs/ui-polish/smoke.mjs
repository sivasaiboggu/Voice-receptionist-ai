import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'

const root = 'http://127.0.0.1:4175'
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  await page.route('**/reception-api/**', async route => {
    const path = new URL(route.request().url())
    const response = await route.fetch({ url: 'http://127.0.0.1:8017' + path.pathname.replace('/reception-api', '') + path.search })
    await route.fulfill({ response })
  })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(root)
  for (const element of [
    page.getByRole('heading', { name: 'Front desk', exact: true }),
    page.getByText('Review today’s appointments and recent calls.'),
    page.getByRole('link', { name: 'Run a practice call' }),
  ]) {
    const rect = await element.boundingBox()
    assert.ok(rect && rect.y >= 0 && rect.y + rect.height <= 800)
  }
  await page.getByRole('link', { name: 'Run a practice call' }).click()
  await page.getByLabel('Price question', { exact: true }).check()
  await page.getByRole('button', { name: 'Run scenario' }).click()
  await page.locator('.citation').getByText(/pricing\.md/).waitFor()
  await page.getByRole('link', { name: 'Open in call log' }).click()
  await page.locator('.citation').getByText(/pricing\.md/).waitFor()
  await page.getByRole('link', { name: 'Live call', exact: true }).click()
  await page.getByLabel('Emergency', { exact: true }).check()
  await page.getByRole('button', { name: 'Run scenario' }).click()
  await page.getByText('The receptionist handed this call off to the clinic.').waitFor()
  await page.getByRole('link', { name: 'Appointments', exact: true }).click()
  await page.getByRole('button', { name: 'Book appointment' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('combobox').first().selectOption('Teeth cleaning')
  await dialog.getByRole('radio').first().check()
  await dialog.getByLabel('Patient name').fill('UI Smoke Patient')
  await dialog.getByLabel('Phone number').fill('2025550101')
  await dialog.getByRole('button', { name: 'Confirm booking' }).click()
  await page.getByText('Appointment booked', { exact: true }).waitFor()
  await page.getByText('UI Smoke Patient', { exact: true }).waitFor()
  await page.getByRole('link', { name: 'Settings', exact: true }).click()
  await page.locator('.settings-detail').getByText('API connected').waitFor()
  assert.deepEqual(errors, [])
  console.log('FastAPI demo smoke passed: 1280 × 800 heading and action, cited FAQ in both views, escalation, booking, settings.')
} finally {
  await browser.close()
}
