/* global window, document, getComputedStyle, CSS */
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

  test(`native anchors and reduced motion at ${width}px`, async (t) => {
    const page = await visit(t, '/', { viewport })
    assert.equal(await page.locator('.panel:not([inert])').count(), 6)
    for (const id of ['enfoque', 'sobre-mi', 'proceso', 'habilidades', 'contacto']) {
      await page.locator(`.home a[href="#${id}"]`).click()
      await page.waitForURL('**/#' + id)
      const target = page.locator('#' + id)
      const box = await target.boundingBox()
      assert.ok(Math.abs(box.y) < 2)
    }
    assert.deepEqual(await page.locator('.toolkit h3').allTextContents(), [
      'Frameworks',
      'Languages',
      'Testing',
      'Tools & Cloud',
    ])
    assert.equal(
      await page.locator('.sierra').evaluate((el) => getComputedStyle(el).animationName),
      'none',
    )
    await page.locator('.bar a[href="#inicio"]').click()
    assert.equal(await page.evaluate(() => window.scrollY), 0)
  })

  test(`the wave follows each career selection at ${width}px`, async (t) => {
    const page = await visit(t, '/#proceso', { viewport, reducedMotion: 'no-preference' })
    const trail = page.getByRole('navigation', { name: 'Career milestones' })
    for (const name of [
      'IES Saladillo',
      'Kaikoo',
      'Kairós Digital Solutions',
      'Divilo',
      'FROGED',
      'NextPort.AI',
    ]) {
      const button = trail.getByRole('button', { name: new RegExp(name) })
      await button.focus()
      await page.keyboard.press('Enter')
      assert.equal(await button.getAttribute('aria-current'), 'step')
      assert.equal(await page.locator('.job h3').innerText(), name)
      const paths = page.locator('.contour path')
      assert.equal(await paths.count(), 6)
      await button.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)))
      assert.ok(
        await paths.evaluateAll((nodes) => nodes.every((path) => path.getTotalLength() > 1440)),
      )
      assert.ok(
        await button.evaluate(
          (el) =>
            el.getBoundingClientRect().top >
            document.querySelector('.job').getBoundingClientRect().bottom,
        ),
      )
    }
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await trail.getByRole('button', { name: /Divilo/ }).click()
    assert.equal(await page.locator('.job h3').innerText(), 'Divilo')
    const shape = () => page.locator('.distant path').getAttribute('d')
    const still = await shape()
    await page.waitForTimeout(200)
    assert.equal(await shape(), still)
    await trail.getByRole('button', { name: /Kaikoo/ }).click()
    assert.notEqual(await shape(), still)
  })

  test(`scroll keeps the landscape reversible and contact reachable at ${width}px`, async (t) => {
    const page = await visit(t, '/', { viewport, reducedMotion: 'no-preference' })
    const intro = page.locator('.home .ocean')
    const before = await intro.evaluate((el) => getComputedStyle(el).scale)
    await scroll(page, 0.55)
    if (await page.evaluate(() => CSS.supports('animation-timeline: view()'))) {
      assert.notEqual(await intro.evaluate((el) => getComputedStyle(el).scale), before)
    }
    await scroll(page, 0)
    assert.equal(await intro.evaluate((el) => getComputedStyle(el).scale), before)
    await page.locator('header a[href="#contacto"]').click()
    await page.waitForURL('**/#contacto')
    assert.equal(
      await page.locator('footer .primary').getAttribute('href'),
      'mailto:portfolio@example.test',
    )
    await page.getByRole('button', { name: 'Contact form' }).click()
    await page.locator('textarea').fill('Keep this draft')
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Contact form' }).click()
    assert.equal(await page.locator('textarea').inputValue(), 'Keep this draft')
  })
}
test('contact validates fields and submits to the configured endpoint', async (t) => {
  const page = await visit(t, '/#contacto', { viewport: { width: 390, height: 844 } })
  const contact = page.getByRole('region', { name: 'Contact' })
  await contact.getByRole('button', { name: 'Contact form' }).click()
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

for (const viewport of [
  { width: 320, height: 568 },
  { width: 375, height: 667 },
  { width: 900, height: 680 },
  { width: 1440, height: 900 },
]) {
  test(`all sections fit at ${viewport.width}px`, async (t) => {
    const page = await visit(t, '/', { viewport })
    await page.evaluate(async () => {
      await document.fonts.ready
    })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), viewport.width)
    if (viewport.width === 1440)
      assert.deepEqual(
        await page.locator('.panel').evaluateAll((nodes) => nodes.map((el) => el.offsetHeight)),
        [900, 680, 950, 1010, 950, 900],
      )
    for (const control of await page
      .locator('header nav a,.bar a,.portrait,.career button')
      .all()) {
      const box = await control.boundingBox()
      if (box) assert.ok(box.x >= 0 && box.x + box.width <= viewport.width)
    }
    await page.locator('footer .primary').click({ trial: true })
  })
}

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
  const centerX = origin.x + origin.width / 2
  const centerY = origin.y + origin.height / 2
  await page.mouse.move(centerX - 20, centerY)
  await page.waitForFunction(
    (x) => document.querySelector('.home .stars i').getBoundingClientRect().x > x + 20,
    origin.x,
  )
  await page.mouse.move(centerX + 20, centerY)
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

for (const viewport of [
  { width: 502, height: 689 },
  { width: 1440, height: 900 },
]) {
  test(
    'the mountain covers the title and the camera follows the six jobs at ' + viewport.width,
    async (t) => {
      const page = await visit(t, '/', { viewport, reducedMotion: 'no-preference' })
      await page.evaluate(() => document.fonts.ready)
      const title = page.locator('.home h1')
      const original = await title.boundingBox()
      await scroll(page, 0.25)
      const middle = await title.boundingBox()
      assert.ok(middle.y > original.y)
      assert.ok((await page.locator('.sierra').boundingBox()).y < middle.y + middle.height)
      await scroll(page, 0)
      assert.equal((await title.boundingBox()).y, original.y)
      const [top, run] = await page
        .locator('.track')
        .evaluate((el) => [
          el.getBoundingClientRect().top,
          parseFloat(getComputedStyle(el, '::after').height),
        ])
      const names = [
        'NextPort.AI',
        'FROGED',
        'Divilo',
        'Kairós Digital Solutions',
        'Kaikoo',
        'IES Saladillo',
      ]
      for (const index of [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 0]) {
        await scroll(page, (top + ((index + 0.5) * run) / 6) / viewport.height)
        assert.equal(await page.locator('.job h3').innerText(), names[index])
        assert.equal(
          await page.locator('.sea button').nth(index).getAttribute('aria-current'),
          'step',
        )
        assert.ok(Math.abs((await page.locator('.career').boundingBox()).y) < 1)
        // The crest settles under the selected year.
        await page.waitForFunction((selected) => {
          const tops = Array.from(document.querySelectorAll('.sea button'), (el) =>
            parseFloat(el.style.top),
          )
          return tops.every((top, i) => i === selected || top > tops[selected] + 1)
        }, index)
      }
      // Between two stops the wave is on its way instead of snapping to the next year.
      const crest = () =>
        page
          .locator('.sea button')
          .first()
          .evaluate((el) => parseFloat(el.style.top))
      const rest = await crest()
      await scroll(page, (top + run / 6) / viewport.height)
      await page.waitForTimeout(1200)
      const halfway = await crest()
      await scroll(page, (top + (1.5 * run) / 6) / viewport.height)
      await page.waitForTimeout(1200)
      const arrived = await crest()
      assert.ok(halfway > rest + 2 && halfway < arrived - 2, `${rest} ${halfway} ${arrived}`)
    },
  )
}

async function reachLastWave(page) {
  const end = await page
    .locator('.track')
    .evaluate(
      (el) =>
        el.getBoundingClientRect().top +
        window.scrollY +
        parseFloat(getComputedStyle(el, '::after').height),
    )
  await scroll(page, end / 900)
  const guide = await page.locator('.measure').boundingBox()
  return end + guide.y - 180
}

test('the final wave dives in both directions after the career sequence', async (t) => {
  const page = await visit(t, '/', {
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'no-preference',
  })
  await page.evaluate(() => document.fonts.ready)
  const start = await reachLastWave(page)
  const crest = page.locator('.distant')
  await crest.evaluate((el) =>
    Promise.all(
      el
        .getAnimations()
        .filter((a) => a.transitionProperty)
        .map((a) => a.finished),
    ),
  )
  const positions = [180, 180, -18, -72, -108]
  const opacity = (selector) =>
    page.locator(selector).evaluate((el) => Number(getComputedStyle(el).opacity))
  for (const step of [0, 1, 2, 3, 4, 3, 2, 1, 0]) {
    await scroll(page, (start + 135 * step) / 900)
    const y = (await crest.boundingBox()).y
    assert.ok(Math.abs(y - positions[step]) <= 1, 'step ' + step + ' at ' + y)
    assert.equal(await page.locator('.job h3').innerText(), 'IES Saladillo')
    assert.ok(Math.abs((await opacity('.depth')) - [0, 0.15625, 0.5, 0.84375, 1][step]) < 0.01)
    // The light under the wave is gone before the first current of Skills takes over.
    if (step === 4) assert.ok((await opacity('.reflection')) < 0.01)
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await page.evaluate(() => document.body.scrollHeight), 5390)
  assert.equal(await page.locator('.undertow').isVisible(), false)
})

test('resizing in the middle of the dive preserves depth and selection', async (t) => {
  const page = await visit(t, '/', {
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'no-preference',
  })
  await page.evaluate(() => document.fonts.ready)
  const marker = page.locator('.sea [aria-current="step"]')
  const start = await reachLastWave(page)
  const year = await marker.innerText()
  await scroll(page, (start + 270) / 900)
  const depth = () => Number(getComputedStyle(document.querySelector('.depth')).opacity)
  assert.ok(Math.abs((await page.evaluate(depth)) - 0.5) < 0.01)
  await page.setViewportSize({ width: 1240, height: 800 })
  await page.waitForFunction(
    () => Math.abs(document.querySelector('.measure').getBoundingClientRect().top + 80) <= 1,
  )
  // The scroll timeline catches up on the frame after the position is corrected.
  await page.waitForFunction(
    () => Math.abs(Number(getComputedStyle(document.querySelector('.depth')).opacity) - 0.5) < 0.01,
  )
  assert.equal(await marker.innerText(), year)
})

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [899, 900],
  [900, 900],
  [1440, 900],
  [1920, 1080],
]) {
  test('direct Skills navigation and dive distance at ' + width + 'px', async (t) => {
    const page = await visit(t, '/#habilidades', {
      viewport: { width, height },
      reducedMotion: 'no-preference',
    })
    const atSkills = () =>
      Math.abs(document.querySelector('#habilidades').getBoundingClientRect().top) < 1
    await page.waitForFunction(atSkills)
    await page.reload()
    await page.waitForFunction(atSkills)
    assert.ok(await page.getByText('Frameworks', { exact: true }).isVisible())
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    const extra = await page
      .locator('#proceso')
      .evaluate((el) => parseFloat(getComputedStyle(el).paddingBottom))
    assert.ok(Math.abs(extra - height * 0.6) < 0.1)
    await scroll(page, 0)
    assert.equal((await page.locator('.home').boundingBox()).y, 0)
  })
}

test('foam and stars share the same reversible viewport interval', async (t) => {
  const page = await visit(t, '/', {
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'no-preference',
  })
  await page.evaluate(() => document.fonts.ready)
  for (const [id, selector, values] of [
    ['proceso', '.foam', [1, 0.84375, 0.5, 0.15625, 0]],
    ['contacto', '.summit .night', [0, 0.15625, 0.5, 0.84375, 1]],
  ]) {
    const edge = await page
      .locator('#' + id)
      .evaluate((el) => el.getBoundingClientRect().top + window.scrollY)
    for (const step of [0, 1, 2, 3, 4, 2, 0]) {
      await scroll(page, (edge - 765 + step * 157.5) / 900)
      const measureOpacity = selector === '.foam' || selector === '.summit .night'
      const actual = await page.locator(selector).evaluate((el, opacity) => {
        const style = getComputedStyle(el)
        return opacity ? Number(style.opacity) : parseFloat(style.translate.split(' ')[1] ?? '0')
      }, measureOpacity)
      const tolerance = measureOpacity ? 0.01 : 1
      assert.ok(
        Math.abs(values[step] - actual) < tolerance,
        selector + ' at step ' + step + ' measured ' + actual,
      )
    }
  }
})

test('mobile landscapes move and reverse across the immersion', async (t) => {
  const height = 689
  const page = await visit(t, '/', {
    viewport: { width: 502, height },
    reducedMotion: 'no-preference',
  })
  await page.evaluate(() => document.fonts.ready)
  const state = (selector) =>
    page.locator(selector).evaluate((el) => getComputedStyle(el).transform)
  const current = await state('.ocean .near')
  assert.equal(await page.locator('.undertow').isVisible(), true)
  await scroll(page, 0.6)
  assert.notEqual(await state('.ocean .near'), current)
  await scroll(page, 0.25)
  assert.notEqual(await state('.ocean .near'), current)
  await scroll(page, 0)
  assert.equal(await state('.ocean .near'), current)
  for (const [id, selector] of [['contacto', '.summit .stars']]) {
    const edge = await page
      .locator('#' + id)
      .evaluate((el) => el.getBoundingClientRect().top + window.scrollY)
    await scroll(page, edge / height - 0.72)
    const before = await state(selector)
    await scroll(page, edge / height - 0.25)
    assert.notEqual(await state(selector), before, selector)
    if (id === 'contacto') {
      const stage = await page.locator('.expedition').boundingBox()
      assert.ok(stage.y + stage.height >= (await page.locator('footer').boundingBox()).y)
    }
    await scroll(page, edge / height - 0.72)
    assert.equal(await state(selector), before)
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await state('.foreground'), 'none')
  assert.equal(await page.locator('.crossing-wave').isVisible(), false)
})

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 502, height: 689 },
]) {
  test('the phrase grows and uncovers the About title at ' + viewport.width, async (t) => {
    const page = await visit(t, '/#enfoque', { viewport, reducedMotion: 'no-preference' })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForFunction(() => Math.abs(window.scrollY - window.innerHeight) <= 1)
    const phrase = page.locator('.approach h2')
    const word = page.locator('.approach .ahead')
    const title = page.locator('.about h2')
    const opacity = (locator) => locator.evaluate((el) => Number(getComputedStyle(el).opacity))
    const reading = await phrase.boundingBox()
    assert.ok(reading.x >= 0 && reading.x + reading.width <= viewport.width)
    assert.equal(await opacity(word), 0)
    let last = reading
    for (const position of [1.4, 1.8, 2.2, 2.6]) {
      await scroll(page, position)
      const box = await phrase.boundingBox()
      assert.ok(box.width > last.width, 'grows at ' + position)
      last = box
    }
    assert.ok(last.width > reading.width * 5)
    // The word waits behind the letters, in the center of the screen.
    assert.equal(await opacity(word), 1)
    assert.ok(
      await word.evaluate(
        (el) =>
          el.compareDocumentPosition(el.parentElement.querySelector('h2')) &
          window.Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    )
    await scroll(page, 3)
    assert.equal(await phrase.isVisible(), false)
    const centered = await word.boundingBox()
    assert.ok(Math.abs(centered.x + centered.width / 2 - viewport.width / 2) < 2)
    assert.ok(Math.abs(centered.y + centered.height / 2 - viewport.height / 2) < 2)
    // Daylight swaps the word for the real title, so both must match.
    const heading = await title.boundingBox()
    assert.ok(Math.abs(heading.x - centered.x) < 1 && Math.abs(heading.y - centered.y) < 1)
    assert.ok(Math.abs(heading.height - centered.height) < 1)
    await scroll(page, 4)
    assert.equal(await word.isVisible(), false)
    assert.equal(await title.evaluate((el) => el.style.transform), 'translate(0px, 0px) scale(1)')
    assert.ok(await page.locator('.portrait').isEnabled())
    assert.equal(await opacity(page.locator('.portrait')), 1)
    assert.equal(await opacity(page.locator('.bio p').first()), 1)
    await scroll(page, 2.6)
    assert.deepEqual(await phrase.boundingBox(), last)
    await scroll(page, 1)
    assert.deepEqual(await phrase.boundingBox(), reading)
    await scroll(page, 0)
    assert.ok(await page.locator('.home h1').isVisible())
  })
}

test('waves keep moving at rest and stop with reduced motion', async (t) => {
  const page = await visit(t, '/', { reducedMotion: 'no-preference' })
  const shape = () => page.locator('.home .near path').getAttribute('d')
  const first = await shape()
  await page.waitForFunction(
    (d) => document.querySelector('.home .near path').getAttribute('d') !== d,
    first,
  )
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForTimeout(100)
  const still = await shape()
  await page.waitForTimeout(300)
  assert.equal(await shape(), still)
})

test('ridges separate by depth and rejoin when the scroll reverses', async (t) => {
  const page = await visit(t, '/', {
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'no-preference',
  })
  const spread = (scene) =>
    page.locator(scene).evaluate((el) => {
      const ridges = el.querySelectorAll('.ridge')
      const y = (ridge) => new window.DOMMatrix(getComputedStyle(ridge).transform).m42
      return y(ridges[ridges.length - 1]) - y(ridges[0])
    })
  assert.equal(await spread('.sierra'), 0)
  await scroll(page, 0.6)
  assert.ok((await spread('.sierra')) < -60)
  await scroll(page, 0)
  assert.equal(await spread('.sierra'), 0)

  await scroll(page, 1.1)
  assert.ok((await spread('.mountains')) > 60)
})

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test('a wave replaces each group of skills at ' + viewport.width, async (t) => {
    const page = await visit(t, '/#habilidades', { viewport, reducedMotion: 'no-preference' })
    await page.evaluate(() => document.fonts.ready)
    const [start, run] = await page
      .locator('.toolkit')
      .evaluate((el) => [
        el.getBoundingClientRect().top + window.scrollY,
        el.offsetHeight - window.innerHeight,
      ])
    const at = (progress) => scroll(page, (start + run * progress) / viewport.height)
    const groups = page.locator('.groups > li')
    const opacity = (locator) => locator.evaluate((el) => Number(getComputedStyle(el).opacity))
    // Share of bright pixels in each half of the screen, below the titles.
    const relief = async () => {
      const image = await page.screenshot({
        clip: {
          x: 0,
          y: viewport.height * 0.3,
          width: viewport.width,
          height: viewport.height * 0.65,
        },
      })
      return page.evaluate(async (source) => {
        const picture = new window.Image()
        picture.src = 'data:image/png;base64,' + source
        await picture.decode()
        const canvas = document.createElement('canvas')
        canvas.width = picture.width
        canvas.height = picture.height
        const context = canvas.getContext('2d')
        context.drawImage(picture, 0, 0)
        const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
        const halves = [0, 0]
        for (let i = 0; i < data.length; i += 4)
          if (data[i] > 170) halves[(i / 4) % canvas.width < canvas.width / 2 ? 0 : 1]++
        return halves.map((count) => count / (data.length / 8))
      }, image.toString('base64'))
    }

    for (let i = 0; i < 4; i++) {
      await at(((i + 0.25) * 55) / 300)
      assert.ok(Math.abs((await page.locator('.expedition').boundingBox()).y) < 1)
      await page.waitForFunction(
        (i) =>
          Array.from(document.querySelectorAll('.groups > li')).every(
            (el, j) => getComputedStyle(el).opacity === (i === j ? '1' : '0'),
          ),
        i,
      )
      // The first group waits for the shaders and the words. A sea without words has no
      // bright pixels, and a single short word on a phone covers about 1% of each half.
      let [left, right] = await relief()
      for (let tries = 0; tries < 20 && right < 0.008; tries++) {
        await page.waitForTimeout(100)
        ;[left, right] = await relief()
      }
      assert.ok(left > 0.008 && right > 0.008, 'group ' + i + ': ' + left + ' and ' + right)
    }
    // The sea is dark again when Contact reaches the top.
    await at(1)
    assert.equal(await opacity(page.locator('.toolkit h2')), 0)
    await at(0)
    assert.equal(await opacity(groups.first()), 1)
    assert.equal(await opacity(page.locator('.toolkit h2')), 1)

    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await page.locator('.relief').isVisible(), false)
    for (const group of await groups.all()) {
      assert.equal(await opacity(group), 1)
      const names = await group.locator('.names').boundingBox()
      assert.ok(names.width > 40 && names.x + names.width <= viewport.width)
    }
  })
}

test('Skills is a static list when the browser has no WebGL', async (t) => {
  const page = await visit(t, '/', { reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    const original = window.HTMLCanvasElement.prototype.getContext
    window.HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      return type === 'webgl2' ? null : original.call(this, type, ...rest)
    }
  })
  await page.reload()
  await page.locator('.toolkit.plain').waitFor()
  assert.equal(await page.locator('.relief').count(), 0)
  await page.locator('.toolkit').scrollIntoViewIfNeeded()
  for (const names of await page.locator('.names').all())
    assert.ok((await names.boundingBox()).height > 14)
  assert.ok(await page.getByText('Angular / Vue.js / Nuxt').isVisible())
})

test('day breaks over the last ridge and night returns when the scroll reverses', async (t) => {
  const page = await visit(t, '/#contacto', {
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'no-preference',
  })
  const atContact = () =>
    Math.abs(document.querySelector('#contacto').getBoundingClientRect().top) < 1
  await page.waitForFunction(atContact)
  const start = await page.evaluate(() => window.scrollY)
  const opacity = (selector) =>
    page
      .locator(selector)
      .first()
      .evaluate((el) => Number(getComputedStyle(el).opacity))
  // Average warmth of the ridges, as red minus blue.
  const warmth = () =>
    page.locator('.summit canvas').evaluate((el) => {
      const { data } = el.getContext('2d').getImageData(0, el.height / 2, el.width, 40)
      let sum = 0
      for (let i = 0; i < data.length; i += 4) sum += data[i] - data[i + 2]
      return sum / (data.length / 4)
    })
  const night = await warmth()
  assert.ok((await opacity('.daybreak')) < 0.01)
  await scroll(page, 99)
  assert.ok((await opacity('.daybreak')) > 0.99)
  assert.ok((await warmth()) > night + 25)
  await page.locator('footer .primary').click({ trial: true })
  await scroll(page, start / 900)
  assert.ok((await opacity('.daybreak')) < 0.01)
})

test('scrolling thickens the foam, which settles with the swell', async (t) => {
  const page = await visit(t, '/', { reducedMotion: 'no-preference' })
  // The area between both edges of the polygon.
  const foam = () =>
    page
      .locator('.home .near .spume')
      .last()
      .evaluate((el) => {
        const points = Array.from(el.points)
        return points.reduce((area, { x, y }, i) => {
          const next = points[(i + 1) % points.length]
          return area + (x * next.y - next.x * y) / 2
        }, 0)
      })
  await page.waitForFunction(() => document.querySelector('.home .near .spume').points.length)
  const calm = Math.abs(await foam())
  await page.evaluate(async () => {
    for (let i = 0; i < 20; i++) {
      window.scrollBy({ top: 14, behavior: 'instant' })
      await new Promise((resolve) => window.requestAnimationFrame(resolve))
    }
  })
  const rough = Math.abs(await foam())
  assert.ok(calm > 0 && rough > calm * 1.3, `${calm} ${rough}`)
})

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test('a wave breaks over About and leaves Experience behind at ' + viewport.width, async (t) => {
    const page = await visit(t, '/', { viewport, reducedMotion: 'no-preference' })
    await page.evaluate(() => document.fonts.ready)
    const [start, run] = await page
      .locator('.crossing-wave')
      .evaluate((el) => [
        el.getBoundingClientRect().top + window.scrollY,
        el.offsetHeight - window.innerHeight,
      ])
    // Share of the screen under water, sampled on a grid.
    const water = async (progress) => {
      await scroll(page, (start + run * progress) / viewport.height)
      return page.locator('.crossing-wave canvas').evaluate((el) => {
        const { data } = el.getContext('2d').getImageData(0, 0, el.width, el.height)
        let wet = 0
        let total = 0
        for (let y = 4; y < el.height; y += 40)
          for (let x = 4; x < el.width; x += 40) {
            total++
            if (data[(y * el.width + x) * 4 + 3] > 250) wet++
          }
        return wet / total
      })
    }
    assert.equal(await water(0), 0)
    const rising = await water(0.22)
    assert.ok(rising > 0.1 && rising < 0.95, 'rising ' + rising)
    // The cut between both sections happens while the water covers everything.
    for (const progress of [0.36, 0.45, 0.55]) assert.equal(await water(progress), 1)
    const leaving = await water(0.74)
    assert.ok(leaving > 0.05 && leaving < 0.95, 'leaving ' + leaving)
    assert.equal(await water(1), 0)
    assert.ok(Math.abs((await page.locator('#proceso').boundingBox()).y) < 1)
    assert.ok((await water(0.22)) > 0.1)
    assert.equal(await water(0), 0)
    await page
      .locator('.about')
      .getByRole('link', { name: /linkedin/i })
      .click({ trial: true })
  })
}
