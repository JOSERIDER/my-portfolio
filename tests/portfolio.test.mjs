/* global window, document */
import process from 'node:process'
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { URLSearchParams } from 'node:url'
import { chromium } from 'playwright-core'
import { build, preview } from 'vite'

const outDir = 'node_modules/.tmp/portfolio-tests'
let browser
let server
let baseURL

before(async () => {
  await build({
    build: { outDir },
    define: {
      'import.meta.env.VITE_CONTACT_EMAIL': JSON.stringify('portfolio@example.test'),
      'import.meta.env.VITE_CONTACT_FORM_ENDPOINT': JSON.stringify('https://forms.example.test'),
      'import.meta.env.VITE_LINKEDIN_URL': JSON.stringify('https://linkedin.example.test/profile'),
      'import.meta.env.VITE_GITHUB_URL': JSON.stringify('https://github.example.test/profile'),
    },
  })

  const canary = '/Applications/Google Chrome Canary.app'
  browser = await chromium.launch({
    channel: process.env.CHROME_CHANNEL ?? (existsSync(canary) ? 'chrome-canary' : 'chrome'),
  })
  server = await preview({
    build: { outDir },
    preview: { host: '127.0.0.1', port: 0, open: false },
  })
  baseURL = server.resolvedUrls.local[0]
})

after(async () => {
  await browser?.close()
  await server?.close()
})

async function visit(t, path, options = {}) {
  const page = await browser.newPage({ baseURL, reducedMotion: 'reduce', ...options })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.setDefaultTimeout(5000)
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  await page.goto(path)
  await page.locator('main').waitFor()
  return page
}

for (const width of [390, 1280]) {
  test(`process leads directly to contact at ${width}px`, async (t) => {
    const page = await visit(t, '/#proceso', { viewport: { width, height: 844 } })
    await page.locator('#proceso + #contacto:last-child form').waitFor()
    assert.equal(await page.locator('video, form select').count(), 0)
    const cards = page.locator('#proceso li')
    const count = await cards.count()
    assert.deepEqual(await cards.locator('h3').allTextContents(), [
      'NextPort.AI',
      'FROGED',
      'Divilo',
      'Kairós Digital Solutions',
      'Kaikoo',
      'IES Saladillo',
    ])
    const trail = page.getByRole('group', { name: 'Career trail' })
    assert.equal(await trail.getByRole('button').count(), count)
    await trail.getByRole('button', { name: /IES Saladillo/ }).click()
    await cards.last().and(page.locator('[aria-current="step"]')).waitFor()
    assert.match(await cards.last().innerText(), /2018 – 2021/)
    for (let i = 0; i < count; i++) {
      await page.locator('#proceso').evaluate(
        (scene, fraction) => {
          window.scrollBy({
            top:
              scene.getBoundingClientRect().top +
              (scene.offsetHeight - window.innerHeight) * fraction,
            behavior: 'instant',
          })
        },
        i / Math.max(1, count - 1),
      )
      await cards.nth(i).and(page.locator('[aria-current="step"]')).waitFor()
      await cards
        .nth(i)
        .locator('img')
        .evaluate((img) => img.decode())
    }
    const newer = page.getByRole('button', { name: 'Newer milestone' })
    const older = page.getByRole('button', { name: 'Older milestone' })
    assert.ok(await older.isDisabled())
    await newer.click()
    await cards
      .nth(count - 2)
      .and(page.locator('[aria-current="step"]'))
      .waitFor()
    await older.click()
    await cards.last().and(page.locator('[aria-current="step"]')).waitFor()
    const next = trail.getByRole('link', { name: /next commit/ })
    await trail.getByRole('button').first().press('Shift+Tab')
    await next.getByText('The next chapter is unwritten.').waitFor()
    await next.press('Enter')
    await page.waitForURL('**/#contacto')
    await page.waitForFunction(
      () =>
        document.querySelector('#contacto form').getBoundingClientRect().top < window.innerHeight,
    )
    assert.deepEqual(
      await page.locator('#links a').evaluateAll((links) => links.map((link) => link.hash)),
      ['#inicio', '#enfoque', '#sobre-mi', '#proceso', '#contacto'],
    )
  })
}

test('home defers distant images and the menu tracks the selected section', async (t) => {
  const page = await visit(t, '/')
  const images = await page.evaluate(() =>
    window.performance
      .getEntriesByType('resource')
      .filter((entry) => entry.initiatorType === 'img')
      .map((entry) => entry.name),
  )
  assert.ok(images.some((url) => url.includes('portada-montanas')))
  assert.ok(images.every((url) => !url.includes('/proceso/') && !url.includes('/portadas/')))
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.locator('#links a[href="#contacto"]').click()
  await page.getByRole('button', { name: 'Menu' }).click()
  assert.match(await page.locator('#links a[href="#contacto"]').textContent(), /●/)
  assert.equal(
    await page.locator('#links [aria-current="location"]').getAttribute('href'),
    '#contacto',
  )
  await page.keyboard.press('Escape')
  await page.locator('button[aria-expanded="false"]:focus').waitFor()
})

test('contact validates fields and submits to the configured endpoint', async (t) => {
  const page = await visit(t, '/#contacto', { viewport: { width: 390, height: 844 } })
  const contact = page.getByRole('region', { name: 'Contact' })
  const profiles = contact.getByRole('navigation', { name: 'Social profiles' })
  assert.equal(await profiles.getByRole('link').count(), 2)
  assert.equal(
    await profiles.getByRole('link', { name: 'LinkedIn' }).getAttribute('href'),
    'https://linkedin.example.test/profile',
  )
  assert.equal(
    await profiles.getByRole('link', { name: 'GitHub' }).getAttribute('href'),
    'https://github.example.test/profile',
  )

  const endpoint = 'https://forms.example.test/'
  await page.route(endpoint, (route) => route.fulfill({ body: 'Message received' }))
  const send = contact.getByRole('button', { name: 'Send message' })
  await send.click()
  await contact.locator('input[name="name"]:focus:invalid').waitFor()

  await contact.getByLabel('Name').fill('Test Visitor')
  await contact.getByLabel('Email').fill('visitor@example.test')
  await contact.getByLabel('Message').fill('Hello & welcome\nHow are you?')
  const [request] = await Promise.all([page.waitForRequest(endpoint), send.click()])
  assert.equal(request.method(), 'POST')
  assert.deepEqual(Object.fromEntries(new URLSearchParams(request.postData())), {
    name: 'Test Visitor',
    email: 'visitor@example.test',
    message: 'Hello & welcome\r\nHow are you?',
  })
  await page.getByText('Message received').waitFor()
})

for (const width of [390, 1280]) {
  test(`About me shows the portrait and English profile at ${width}px`, async (t) => {
    const page = await visit(t, '/#sobre-mi', { viewport: { width, height: 844 } })
    assert.equal(await page.locator('html').getAttribute('lang'), 'en')
    const portrait = page.getByAltText('Portrait of Jose Alvarez')
    await portrait.waitFor()
    assert.equal(await portrait.evaluate((img) => img.naturalWidth), 724)
    const bio = await page.getByText('5 years of experience').boundingBox()
    assert.ok(bio && bio.y >= 0 && bio.y + bio.height <= 844 && bio.x + bio.width <= width)
  })
}

test('the summit waits for a new scroll gesture before returning to the hero', async (t) => {
  const page = await visit(t, '/#contacto', { reducedMotion: 'no-preference' })
  await page.evaluate(() =>
    window.scrollTo({
      top: document.body.scrollHeight - window.innerHeight - 80,
      behavior: 'instant',
    }),
  )
  await page.mouse.wheel(0, 180)
  await page.waitForFunction(
    () => window.scrollY + window.innerHeight >= document.body.scrollHeight - 1,
  )
  await page.waitForTimeout(400)
  assert.equal(await page.locator('footer.returning').count(), 0)
  await page.mouse.wheel(0, 120)
  await page.locator('#inicio:focus').waitFor()
  await page.locator('footer.returning').waitFor({ state: 'detached' })
  assert.equal(await page.evaluate(() => window.scrollY), 0)
})

test('reduced motion keeps the summit accessible until Back to top is selected', async (t) => {
  const page = await visit(t, '/#contacto', { viewport: { width: 390, height: 844 } })
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.mouse.wheel(0, 150)
  const contact = page.getByRole('link', { name: 'next commit?', exact: true })
  assert.equal(await contact.getAttribute('href'), '#contacto')
  await contact.focus()
  await page.getByRole('link', { name: 'Back to top' }).click()
  assert.equal(await page.evaluate(() => window.scrollY), 0)
})

for (const width of [390, 1366]) {
  test(`sunrise starts the sunset trail at ${width}px`, async (t) => {
    const page = await visit(t, '/', { viewport: { width, height: 844 } })
    const dawn = page.locator('#inicio .sunrise')
    const dusk = page.locator('footer .sunset')
    assert.equal(await dawn.locator('h1').innerText(), 'Jose Alvarez')
    assert.equal(await dawn.locator('.node').count(), 2)
    assert.equal(await dusk.locator('.node').count(), 5)
    assert.equal(
      await dawn.locator('.trail path').first().getAttribute('d'),
      await dusk.locator('.trail path').first().getAttribute('d'),
    )
    assert.match(await dawn.locator('.stamp').textContent(), /\d\d:\d\d · sunrise/)
    assert.match(await dusk.locator('.stamp').textContent(), /\d\d:\d\d · sunset/)
    const point = dawn.locator('.node').last()
    await point.hover()
    assert.equal(
      await point.locator('.tag').evaluate((el) => window.getComputedStyle(el).opacity),
      '1',
    )
    assert.ok((await dawn.locator('.sun').boundingBox()).x < width / 2)
    assert.ok((await dusk.locator('.sun').boundingBox()).x > width / 2)
  })
}
