import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'

const stage = process.argv[2]
assert.ok(['before', 'after'].includes(stage), 'Pass before or after as the first argument.')
const dir = new URL('./proof/' + stage + '/', import.meta.url).pathname
await mkdir(dir, { recursive: true })
const url = process.env.RECEPTION_URL || 'http://127.0.0.1:4175'
const day = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeZone: 'Asia/Kolkata' }).format(new Date())
const caller = 'Demo caller'
const line = 'Root canal Rs 6,000. Extraction Rs 1,200. Braces from Rs 25,000. (Source: pricing.md, services.md) Is there anything else I can help with?'
const calls = [
  { id: 1, caller, summary: 'Asked about the price of a root canal.', sentiment: 'neutral', urgency: 'low', outcome: 'faq-answered', escalated: 0, started_at: day + 'T05:00:00Z', transcript: 'Caller: How much does a root canal cost?\nAgent: ' + line },
  { id: 2, caller: 'Practice caller', summary: 'Reported severe pain and bleeding.', sentiment: 'negative', urgency: 'high', outcome: 'escalated-emergency', escalated: 1, started_at: day + 'T04:00:00Z', transcript: 'Caller: I am in terrible pain and bleeding.\nAgent: I’ll connect you with the clinic.' },
]
const booked = [{ id: 1, patient_name: 'Demo Patient', service: 'Teeth cleaning', slot: day + ' 14:00', status: 'booked' }]
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
try {
  for (const width of [1440, 768, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    let state = 'ready'
    let bookings = 0
    let escalated = false
    let slotsState = 'ready'
    let healthFailed = false
    const stats = { calls_today: 2, calls_answered: 2, appointments_booked: 1, escalations: 1, unhandled_messages: 0 }
    await page.route('**/reception-api/**', async route => {
      const path = new URL(route.request().url()).pathname.replace('/reception-api', '')
      const request = route.request()
      if (path === '/slots' && slotsState === 'error') return route.fulfill({ status: 503, json: { detail: 'Could not load available times.' } })
      if (path === '/health' && healthFailed) return route.fulfill({ status: 503, json: { detail: 'Could not connect to the API.' } })
      if (path === '/calls' && state === 'error') return route.fulfill({ status: 503, json: { detail: 'The call log is unavailable.' } })
      if (path === '/calls' && state === 'loading') await new Promise(resolve => setTimeout(resolve, 1000))
      let data = {
        '/health': { ok: true, database: 'ok', timezone: 'Asia/Kolkata', demo_mode: true, version: '0.3.7' },
        '/calls': state === 'empty' || state === 'loading' ? [] : calls,
        '/analytics': stats,
        '/appointments': booked,
        '/services': [{ name: 'Teeth cleaning', minutes: 45, price: 1500 }],
        '/slots': { available: slotsState === 'empty' ? [] : [day + ' 15:00', day + ' 15:30'], timezone: 'Asia/Kolkata' },
      }[path]
      if (path.endsWith('/start')) data = { caller, reply: 'Thank you for calling Sunrise Dental Clinic.' }
      if (path.endsWith('/turn')) {
        escalated = request.postDataJSON().text.includes('bleeding')
        data = escalated ? { reply: 'I’ll connect you with the clinic.', intent: 'emergency', state: 'escalate', slots: [] }
          : { reply: line, intent: 'faq', state: 'faq', slots: [] }
      }
      if (path.endsWith('/end')) data = { ...calls[escalated ? 1 : 0], call_id: escalated ? 2 : 1, ok: true, escalated }
      if (path === '/appointments' && request.method() === 'POST') {
        assert.equal(request.postDataJSON().slot, day + ' 15:00')
        bookings++
        data = { ok: true, message: 'Booked.' }
      }
      assert.ok(data, path)
      await route.fulfill({ json: data })
    })
    const open = async path => { await page.goto(url + path); await page.getByRole('main').waitFor() }
    const shot = async name => {
      await page.evaluate(() => document.fonts.ready)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, name + ' overflows')
      await page.screenshot({ path: dir + width + '-' + name + '.png', fullPage: name !== 'booking' })
    }
    await open('/')
    await page.getByText('Demo Patient').waitFor()
    await shot('overview')
    await open('/calls')
    await page.getByRole('heading', { name: 'Call log' }).waitFor()
    await shot('calls')
    await open('/calls?call=1')
    await page.getByRole('heading', { name: 'Transcript' }).waitFor()
    await shot('citation')
    if (stage === 'after') {
      await page.locator('.citation').getByText('(Source: pricing.md, services.md)').waitFor()
      await open('/calls?escalated=1')
      await page.getByRole('checkbox', { name: 'Escalated only' }).waitFor()
      assert.equal(await page.getByRole('checkbox', { name: 'Escalated only' }).isChecked(), true)
      await page.getByRole('link', { name: /Practice caller/ }).click()
      assert.match(page.url(), /escalated=1.*call=2/)
      if (width !== 1440) {
        await page.getByRole('button', { name: 'Back to calls' }).click()
        assert.match(page.url(), /escalated=1$/)
        assert.equal(await page.getByRole('link', { name: /Practice caller/ }).evaluate(node => node === document.activeElement), true)
      }
    }
    await open('/calls?call=2')
    await page.getByRole('heading', { name: 'Transcript' }).waitFor()
    await shot('escalation')
    await open('/appointments')
    await page.getByRole('button', { name: 'List', exact: true }).waitFor()
    await shot('appointments')
    const book = page.getByRole('button', { name: 'Book appointment', exact: true })
    await book.click()
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('combobox').first().selectOption('Teeth cleaning')
    await dialog.getByRole('radio').first().check()
    await shot('booking')
    if (stage === 'after') {
      for (let index = 0; index < 9; index++) {
        await page.keyboard.press('Tab')
        assert.equal(await page.evaluate(() => document.activeElement === document.body || document.querySelector('dialog').contains(document.activeElement)), true)
      }
      await dialog.getByRole('button', { name: 'Confirm booking' }).click()
      await dialog.getByText('Enter the patient’s name.').waitFor()
      assert.equal(await dialog.getByLabel('Patient name').evaluate(node => node === document.activeElement), true)
      await page.keyboard.press('Escape')
      await book.evaluate(node => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(node === document.activeElement))))).then(value => assert.equal(value, true))
      await book.click()
      await dialog.getByRole('combobox').first().selectOption('Teeth cleaning')
      await dialog.getByRole('radio').first().check()
      await dialog.getByLabel('Patient name').fill('Demo Patient')
      await dialog.getByLabel('Phone number').fill('2025550101')
      await dialog.getByRole('button', { name: 'Confirm booking' }).click()
      await page.getByText('Appointment booked', { exact: true }).waitFor()
      assert.equal(bookings, 1)
      const list = page.getByRole('button', { name: 'List', exact: true })
      await list.click()
      await page.getByLabel('Status', { exact: true }).selectOption('cancelled')
      await page.getByText('No cancelled appointments').waitFor()
      await page.reload()
      assert.equal(await page.getByLabel('Status', { exact: true }).inputValue(), 'cancelled')
      await book.click()
      slotsState = 'error'
      await dialog.getByRole('combobox').first().selectOption('Teeth cleaning')
      await dialog.getByText('Could not load available times.').waitFor()
      slotsState = 'empty'
      await dialog.getByRole('button', { name: 'Reload times' }).click()
      await dialog.getByText('No open times. Try another day.').waitFor()
      await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()
    }
    await open('/live')
    await page.getByLabel('Price question', { exact: true }).check()
    await page.getByRole('button', { name: /Run/ }).click()
    await page.getByRole('heading', { name: 'Call summary' }).waitFor()
    await page.getByRole('button', { name: 'Dismiss notification' }).click()
    await shot('live-call')
    if (stage === 'after') {
      await page.getByLabel('Emergency', { exact: true }).check()
      await page.getByRole('button', { name: 'Run scenario' }).click()
      await page.getByText('The receptionist handed this call off to the clinic.').waitFor()
    }
    await open('/settings')
    await page.getByText(/API connected/).last().waitFor({ state: 'attached' })
    await shot('settings')
    await page.getByRole('radio', { name: 'Dark' }).check()
    await shot('settings-dark')
    await page.getByRole('radio', { name: 'Light' }).check()
    if (stage === 'after') {
      healthFailed = true
      await page.getByRole('button', { name: 'Check connection' }).click()
      await page.getByText('Could not connect to the API.').waitFor()
      healthFailed = false
      await page.getByRole('button', { name: 'Check connection' }).click()
      await page.locator('.settings-detail').getByText('API connected').waitFor()
    }
    state = 'error'
    await open('/calls')
    await page.getByRole('heading', { name: 'Could not load calls' }).waitFor()
    await shot('error')
    state = 'loading'
    await page.getByRole('button', { name: 'Try again' }).click()
    await page.getByText('Loading calls…').waitFor()
    await shot('loading')
    await page.getByText('No calls yet', { exact: true }).waitFor()
    await shot('empty')
    assert.deepEqual(errors, [])
    if (stage === 'after') {
      const noScript = await browser.newPage({ viewport: { width, height: 800 }, javaScriptEnabled: false })
      await noScript.goto(url)
      await noScript.getByRole('heading', { name: 'Voice Receptionist' }).waitFor()
      await noScript.close()
    }
    await page.close()
    console.log(stage, width, '12 screenshots; no page errors or document overflow')
  }
} finally { await browser.close() }
