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
      'import.meta.env.VITE_CV_URL': JSON.stringify('/cv.pdf'),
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

const scroll = async (page, position) => {
  await page.evaluate(
    (p) => window.scrollTo({ top: p * window.innerHeight, behavior: 'instant' }),
    position,
  )
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve(true))),
      ),
  )
}
for (const width of [390, 1440]) {
  const viewport = { width, height: width === 390 ? 844 : 900 }
  test(`profile, portrait and download at ${width}px`, async (t) => {
    const page = await visit(t, '/', { viewport })
    await page.getByRole('heading', { name: 'José Alvarez' }).waitFor()
    await page.getByRole('button', { name: 'Next field note' }).click()
    await page
      .locator('.field')
      .getByText(/5\+ years/)
      .waitFor()
    await page.locator('header a[href="#sobre-mi"]').click()
    const hero = page.locator('.about')
    const portrait = hero.locator('button')
    await portrait.click()
    assert.equal(await portrait.getAttribute('aria-pressed'), 'true')
    await portrait.click()
    assert.equal(await portrait.getAttribute('aria-pressed'), 'false')
    const linkedin = hero.getByRole('link', { name: /linkedin/i })
    assert.equal(await linkedin.getAttribute('href'), 'https://linkedin.example.test/profile')
    await linkedin.click({ trial: true })
    await page.route('**/cv.pdf', (route) =>
      route.fulfill({ contentType: 'application/pdf', body: '%PDF-1.4' }),
    )
    const download = page.waitForEvent('download')
    await hero.getByRole('link', { name: /download cv/i }).click()
    assert.equal((await download).suggestedFilename(), 'cv.pdf')
  })

  test(`quick overview preserves the section and restores menu focus at ${width}px`, async (t) => {
    const page = await visit(t, '/', { viewport: { width, height: 640 } })
    const menu = page.getByRole('button', { name: 'Quick overview' })
    const panel = page.getByRole('dialog', { name: 'Quick overview' })
    const position = await page.evaluate(() => window.scrollY)
    assert.equal(await page.locator('.about a[download]').getAttribute('href'), '/cv.pdf')
    await page.getByRole('button', { name: /quick overview/i }).click()
    await panel.locator('button:focus').waitFor()
    assert.equal(await panel.locator('ol li').count(), 5)
    assert.match(await panel.locator('ol li').first().innerText(), /NextPort.AI\s+2025 – Now/)
    assert.equal(
      await panel.getByRole('link', { name: 'Email' }).getAttribute('href'),
      'mailto:portfolio@example.test',
    )
    await panel.locator('a[download]').click({ trial: true })
    assert.ok(await panel.evaluate((el) => el.scrollWidth === el.clientWidth))
    await page.keyboard.press('Escape')
    await panel.waitFor({ state: 'hidden' })
    assert.ok(await menu.evaluate((el) => el === document.activeElement))
    assert.equal(await page.evaluate(() => window.scrollY), position)
    await page.getByRole('button', { name: /quick overview/i }).click()
    await panel.getByRole('button', { name: 'Close overview' }).click()
    await panel.waitFor({ state: 'hidden' })
  })

  test(`reduced motion exposes all sections without pinning at ${width}px`, async (t) => {
    const page = await visit(t, '/', { viewport })
    assert.equal(await page.locator('.panel:not([inert])').count(), 6)
    assert.equal(await page.locator('.pinned').count(), 0)
    await page.locator('header a[href="#habilidades"]').click()
    await page.waitForURL('**/#habilidades')
    const skills = page.locator('.toolkit')
    assert.deepEqual(await skills.locator('strong').allTextContents(), [
      'Tools & Cloud',
      'Testing',
      'Frameworks',
      'Languages',
    ])
    for (const row of await skills.locator('button').all()) {
      await row.click()
      assert.equal(await row.getAttribute('aria-pressed'), 'true')
      await row.click()
      assert.equal(await row.getAttribute('aria-pressed'), 'false')
    }
    await page.getByRole('button', { name: /IES Saladillo/ }).click()
    assert.equal(await page.locator('.job h3').innerText(), 'IES Saladillo')
    await page.locator('.career a[href="#contacto"]').click()
    await page.waitForURL('**/#contacto')
    await page.locator('.bar a[href="#inicio"]').click()
    assert.equal(await page.evaluate(() => window.scrollY), 0)
  })
  test(`Approach holds, fills the viewport and reverses at ${width}px`, async (t) => {
    const page = await visit(t, '/', { viewport, reducedMotion: 'no-preference' })
    await page.evaluate(() => document.fonts.ready)
    await page.locator('.home a[href="#enfoque"]').click()
    await page.waitForFunction(
      () => Math.abs(document.getElementById('enfoque').getBoundingClientRect().top) < 1,
    )
    const phrase = page.locator('.approach:not([inert]) h2')
    const bounds = await phrase.boundingBox()
    assert.equal(
      (await phrase.textContent()).replace(/\s+/g, ' '),
      'I BUILD FAST, ACCESSIBLE INTERFACES THAT FEEL NATURAL ON ANY SCREEN.',
    )
    assert.equal((await phrase.innerText()).split('\n').length, width === 390 ? 5 : 2)
    assert.ok(bounds.width < width)
    await scroll(page, 2)
    assert.deepEqual(await phrase.boundingBox(), bounds)
    await scroll(page, 3.48)
    const expanded = await phrase.boundingBox()
    assert.ok(expanded.width >= width && expanded.height >= viewport.height)
    assert.ok(Math.abs(expanded.x + expanded.width / 2 - width / 2) < 1)
    assert.ok(Math.abs(expanded.y + expanded.height / 2 - viewport.height / 2) < 1)
    await scroll(page, 3.8)
    const opacity = await page
      .locator('.about')
      .evaluate((el) => Number(window.getComputedStyle(el).opacity))
    assert.ok(opacity > 0 && opacity < 1)
    const portrait = page.locator('.portrait')
    const entering = await portrait.boundingBox()
    await scroll(page, 4.35)
    const final = await portrait.boundingBox()
    assert.equal(entering.width, final.width)
    assert.ok(Math.abs(entering.height - final.height) < 0.01)
    assert.ok(entering.y > final.y)
    assert.ok(await page.locator('.about:not([inert])').isVisible())
    await scroll(page, 1.5)
    assert.deepEqual(await phrase.boundingBox(), bounds)
    await scroll(page, 0)
    assert.ok(await page.locator('.home:not([inert])').isVisible())
  })
  test(`scroll handoffs work in both directions at ${width}px`, async (t) => {
    const page = await visit(t, '/', { viewport, reducedMotion: 'no-preference' })
    await page.locator('.pinned').waitFor()
    await scroll(page, 4.35)
    assert.ok(await page.locator('.about:not([inert])').isVisible())
    const companies = [
      'IES Saladillo',
      'Kaikoo',
      'Kairós Digital Solutions',
      'Divilo',
      'FROGED',
      'NextPort.AI',
    ]
    for (const [i, name] of companies.entries()) {
      await scroll(page, 6.2 + i * 0.56)
      assert.equal(await page.locator('.job h3').textContent(), name)
      assert.match(
        await page.locator('[aria-current=step]').getAttribute('aria-label'),
        new RegExp(name),
      )
    }
    const mountain = page.locator('.stage > svg')
    const path = mountain.locator('defs path').nth(2)
    const before = await path.getAttribute('transform')
    await scroll(page, 10)
    const middle = await path.getAttribute('transform')
    assert.notEqual(before, middle)
    await scroll(page, 11)
    assert.notEqual(await path.getAttribute('transform'), middle)
    await page.locator('.index button').first().click()
    assert.equal(await page.locator('.index button').first().getAttribute('aria-pressed'), 'true')
    await scroll(page, 13)
    await page.locator('textarea').fill('Keep this draft')
    await scroll(page, 10)
    assert.equal(await path.getAttribute('transform'), middle)
    await scroll(page, 9)
    assert.equal(await path.getAttribute('transform'), before)
    await scroll(page, 13)
    assert.equal(await page.locator('textarea').inputValue(), 'Keep this draft')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.locator('.pinned').waitFor({ state: 'detached' })
    assert.equal(await page.locator('textarea').inputValue(), 'Keep this draft')
  })
  test(`anchor navigation and career selection at ${width}px`, async (t) => {
    const page = await visit(t, '/#proceso', { viewport, reducedMotion: 'no-preference' })
    await page.locator('.career:not([inert])').waitFor()
    await page.getByRole('button', { name: /Divilo/ }).click()
    await page.locator('.job h3').getByText('Divilo').waitFor()
    await page.getByRole('button', { name: /Latest/ }).click()
    await page.locator('.job h3').getByText('NextPort.AI').waitFor()
    await page.locator('.career a[href="#contacto"]').click()
    await page.locator('footer:not([inert])').waitFor()
    await page.locator('.bar a[href="#inicio"]').click()
    await page.waitForFunction(() => window.scrollY === 0)
  })
}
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
  await contact.getByText('Message delivered.').waitFor()
  assert.match(await contact.getByRole('status').textContent(), /See you on the trail/)
  assert.equal(await page.locator('footer form').count(), 1)
})

test('mobile taps cycle field notes and animate stars', async (t) => {
  const page = await visit(t, '/', {
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: 'no-preference',
  })
  await page.locator('.home .stars span').first().tap()
  await page.locator('.home .pulse').waitFor()
  await page.locator('h1').tap()
  await page.locator('h1.lit').waitFor()
  await page.locator('.zones div').first().tap()
  await page
    .locator('.field')
    .getByText(/TypeScript/)
    .waitFor()
})

test('desktop hover reveals notes, highlights a layer and resets on leave', async (t) => {
  const page = await visit(t, '/', {
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'no-preference',
  })
  await page.locator('h1 button').hover()
  await page.waitForFunction(
    () => window.getComputedStyle(document.querySelector('h1')).color === 'rgba(0, 0, 0, 0)',
  )
  await page.locator('.zones div').nth(1).hover()
  await page
    .locator('.field')
    .getByText(/TypeScript/)
    .waitFor()
  await page.locator('.home .moving').waitFor()
  await page.mouse.move(0, 0)
  await page.locator('.home .moving').waitFor({ state: 'detached' })
  await scroll(page, 11)
  await page.locator('.index button').nth(1).hover()
  await page.locator('.index strong.signature').waitFor()
  assert.equal(await page.locator('.stage > svg defs path[style*="translate"]').count(), 6)
  await page.mouse.move(0, 0)
  await page.locator('.index strong.signature').waitFor({ state: 'detached' })
})

test('short phones keep a readable profile and an unobstructed contact form', async (t) => {
  const page = await visit(t, '/', {
    viewport: { width: 375, height: 667 },
    reducedMotion: 'no-preference',
  })
  await scroll(page, 4.35)
  assert.equal(
    await page
      .locator('.about')
      .evaluate(
        (el) =>
          window.getComputedStyle(el).clipPath === 'none' ||
          el.contains(document.elementFromPoint(240, 150)),
      ),
    true,
  )
  await scroll(page, 13)
  await page.getByLabel('Message', { exact: true }).fill('Hello')
  await page.getByRole('button', { name: 'Send message' }).click({ trial: true })
  assert.ok(await page.locator('footer').evaluate((el) => el.scrollHeight <= el.clientHeight + 1))
})

test('Home and footer show a shooting star every 5 seconds', async (t) => {
  const page = await visit(t, '/', { reducedMotion: 'no-preference' })
  await page.clock.install()
  await page.reload()
  await page.locator('main').waitFor()
  const stars = page.locator('.shooting-star')
  await page.clock.fastForward(4000)
  assert.equal(await stars.count(), 0)
  await page.clock.fastForward(1000)
  await page.locator('.home .shooting-star').waitFor()
  assert.equal(await stars.count(), 2)
  await stars.first().waitFor({ state: 'detached' })
  await scroll(page, 13)
  await page.clock.fastForward(5000)
  await page.locator('footer .shooting-star').waitFor()
  assert.equal(await stars.count(), 2)
})

test('Home stars move away from the mouse and return to rest', async (t) => {
  const page = await visit(t, '/', { reducedMotion: 'no-preference' })
  const star = page.locator('.home .stars i').first()
  const origin = await star.boundingBox()
  await page.mouse.move(origin.x - 20, origin.y)
  await page.waitForFunction(
    (x) => document.querySelector('.home .stars i').getBoundingClientRect().x > x + 20,
    origin.x,
  )
  await page.mouse.move(origin.x + 20, origin.y)
  await page.waitForFunction(
    (x) => document.querySelector('.home .stars i').getBoundingClientRect().x < x - 20,
    origin.x,
  )
  await page.mouse.move(0, 600)
  await page.waitForFunction(
    (x) => Math.abs(document.querySelector('.home .stars i').getBoundingClientRect().x - x) < 1,
    origin.x,
  )
})
