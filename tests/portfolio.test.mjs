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

for (const width of [390, 1280]) {
  test(`hero shows the profile and links at ${width}px`, async (t) => {
    const page = await visit(t, '/', { viewport: { width, height: 844 } })
    const hero = page.locator('#inicio')
    await hero.getByText('Frontend Engineer', { exact: true }).waitFor()
    await hero.getByText('5+ years of experience · Spain').waitFor()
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
    const page = await visit(t, '/#contacto', { viewport: { width, height: 640 } })
    const menu = page.getByRole('button', { name: 'Menu' })
    const panel = page.getByRole('dialog', { name: 'Quick overview' })
    await menu.click()
    const position = await page.evaluate(() => window.scrollY)
    assert.equal(await page.locator('#links a[download]').getAttribute('href'), '/cv.pdf')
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
    await menu.click()
    await page.getByRole('button', { name: /quick overview/i }).click()
    await panel.getByRole('button', { name: 'Close overview' }).click()
    await panel.waitFor({ state: 'hidden' })
  })

  test(`technical skills are readable from the menu at ${width}px`, async (t) => {
    const page = await visit(t, '/', { viewport: { width, height: 844 } })
    const menu = page.getByRole('button', { name: 'Menu' })
    await menu.click()
    await page.getByRole('link', { name: /Technical Skills/ }).click()
    await page.waitForURL('**/#habilidades')
    const skills = page.getByRole('region', { name: 'Technical Skills' })
    assert.deepEqual(await skills.locator('dt span:last-child').allTextContents(), [
      'Tools & Cloud',
      'Testing',
      'Frameworks',
      'Languages',
    ])
    await skills.getByText(/TypeScript/).waitFor()
    assert.ok(
      await skills.locator('dd').evaluateAll((items) =>
        items.every((item) => {
          const rect = item.getBoundingClientRect()
          return (
            rect.left >= 0 &&
            rect.right <= window.innerWidth &&
            item.scrollWidth <= item.clientWidth
          )
        }),
      ),
    )
    await menu.click()
    await page.locator('#links a[href="#habilidades"][aria-current="location"]').waitFor()
  })

  test(`the trail and mountain stay aligned in both directions at ${width}px`, async (t) => {
    const page = await visit(t, '/#habilidades', {
      viewport: { width, height: 844 },
      reducedMotion: 'no-preference',
    })
    const skills = page.locator('#habilidades')
    const trail = page.getByRole('group', { name: 'Career trail' })
    const moveTo = (progress) =>
      skills.evaluate((section, fraction) => {
        window.scrollBy({
          top: section.getBoundingClientRect().top - window.innerHeight * (1 - fraction),
          behavior: 'instant',
        })
      }, progress)

    for (const destination of [0, 1]) {
      await moveTo(0.45)
      await trail.waitFor()
      await page.waitForFunction(() => {
        const map = document.querySelector('#proceso .map').getBoundingClientRect()
        const relief = document.querySelector('#habilidades .survey')
        const bounds = relief.getBoundingClientRect()
        return (
          window.getComputedStyle(relief).clipPath.startsWith('circle(') &&
          Math.abs(map.left - bounds.left) < 1 &&
          Math.abs(map.top - bounds.top) < 1 &&
          Math.abs(map.width - bounds.width) < 1
        )
      })
      await moveTo(destination)
      if (destination === 0) {
        await trail
          .getByRole('button', { name: /IES Saladillo/, pressed: true })
          .click({ trial: true })
      } else {
        await trail.waitFor({ state: 'hidden' })
        await skills.getByText(/TypeScript/).waitFor()
      }
    }
  })

  test(`experience shortcut reaches contact at ${width}px`, async (t) => {
    const page = await visit(t, '/#proceso', { viewport: { width, height: 844 } })
    await page.locator('main + footer#contacto form').waitFor()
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
      await page
        .locator('#links a[href^="#"]')
        .evaluateAll((links) => links.map((link) => link.hash)),
      ['#inicio', '#enfoque', '#sobre-mi', '#proceso', '#habilidades', '#contacto'],
    )
  })
}

test('the 3D scan hands off to interactive strata and respects motion changes', async (t) => {
  const page = await visit(t, '/#habilidades', {
    reducedMotion: 'no-preference',
    viewport: { width: 1280, height: 844 },
  })
  const canvas = page.locator('.strata')
  const supported = await page.evaluate(
    () => !!document.createElement('canvas').getContext('webgl2'),
  )
  if (!supported) return t.skip('WebGL 2 unavailable')
  await canvas.waitFor()
  await page.waitForFunction(() => document.querySelector('.strata').width > 600)
  await page.waitForFunction(
    () => Math.abs(document.querySelector('#habilidades').getBoundingClientRect().top) < 1,
  )
  const skills = page.locator('#habilidades')
  for (const progress of [0.54, 0.73, 0.54, 1]) {
    await skills.evaluate(
      (section, fraction) =>
        window.scrollBy({
          top: section.getBoundingClientRect().top - window.innerHeight * (1 - fraction),
          behavior: 'instant',
        }),
      progress,
    )
    await page.waitForFunction(
      (p) =>
        Math.abs(
          parseFloat(document.querySelector('main').style.getPropertyValue('--journey')) - p,
        ) < 0.002,
      progress,
    )
    const box = await canvas.boundingBox()
    assert.ok(box && box.x >= -1 && box.x + box.width <= 1281)
    if (progress === 0.54) assert.ok(Math.abs(box.x + box.width / 2 - 640) < 1)
  }
  await skills.getByText('Testing', { exact: true }).hover()
  await page.locator('.layer.highlight').getByText('02').waitFor({ state: 'attached' })
  const box = await canvas.boundingBox()
  await page.mouse.move(box.x + box.width * 0.56, box.y + box.height * 0.2)
  await page.locator('.skill.highlight').getByText('Tools & Cloud').waitFor()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await canvas.waitFor({ state: 'hidden' })
  await page.locator('.layer img').first().waitFor()
})

test('skills retain all four illustrated layers without WebGL', async (t) => {
  const page = await visit(t, '/#habilidades')
  await page.evaluate(() => {
    const canvas = document.querySelector('.strata')
    canvas.getContext('2d')
  })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.waitForLoadState('networkidle')
  assert.equal(await page.locator('.layer img:visible').count(), 4)
  assert.equal(await page.locator('.strata:visible').count(), 0)
})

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
  await contact.getByText('Message delivered.').waitFor()
  assert.match(await contact.getByRole('status').textContent(), /See you on the trail/)
  assert.equal(await page.locator('footer form').count(), 1)
})

test('the mountain transitions directly to the footer and preserves an unsent message', async (t) => {
  const page = await visit(t, '/#habilidades', {
    reducedMotion: 'no-preference',
    viewport: { width: 1280, height: 844 },
  })
  const contact = page.locator('#contacto')
  await page.waitForFunction(
    () => Math.abs(document.querySelector('#habilidades').getBoundingClientRect().top) < 1,
  )
  const move = async (progress) => {
    await contact.evaluate(
      (section, fraction) =>
        window.scrollBy({
          top: section.getBoundingClientRect().top - window.innerHeight * (1 - fraction),
          behavior: 'instant',
        }),
      progress,
    )
    await page.waitForFunction(
      (p) =>
        Math.abs(
          parseFloat(document.querySelector('#contacto').style.getPropertyValue('--arrival')) - p,
        ) < 0.003,
      progress,
    )
  }
  await move(0.56)
  assert.ok(
    await contact
      .locator('.clouds')
      .evaluate((el) => parseFloat(window.getComputedStyle(el).opacity) > 0.9),
  )
  await move(1)
  await contact.getByLabel('Name').fill('Test')
  await contact.getByLabel('Email').fill('invalid')
  await contact.getByLabel('Email').fill('visitor@example.test')
  await contact.getByLabel('Message').fill('Keep this message')
  await page.route('https://forms.example.test/', (r) => r.fulfill({ status: 503 }))
  await contact.getByRole('button', { name: 'Send message' }).click()
  await contact.getByText(/couldn’t confirm delivery/).waitFor()
  await contact.getByLabel('Message').focus()
  await page.waitForTimeout(400)
  await page.mouse.wheel(0, 150)
  await page.waitForTimeout(100)
  assert.equal(await page.locator('footer.returning').count(), 0)
  await move(0.56)
  await move(1)
  assert.equal(await contact.getByLabel('Message').inputValue(), 'Keep this message')
})

async function scrollIntro(page, progress) {
  await page.locator('#inicio').evaluate(async (scene, fraction) => {
    window.scrollTo({
      top: (scene.offsetHeight - scene.firstElementChild.clientHeight) * fraction,
      behavior: 'instant',
    })
    await new Promise((resolve) =>
      window.requestAnimationFrame(() => window.requestAnimationFrame(resolve)),
    )
  }, progress)
}

for (const width of [390, 1280]) {
  test(`Approach fills before zooming over About me at ${width}px`, async (t) => {
    const page = await visit(t, '/#enfoque', { viewport: { width, height: 844 } })
    const phrase = page.locator('.approach-phrase')
    const about = page.locator('#inicio .about')
    await page.waitForFunction(() => window.scrollY > window.innerHeight)
    await phrase.waitFor()
    await about.waitFor({ state: 'hidden' })
    await page.emulateMedia({ reducedMotion: 'no-preference' })

    await scrollIntro(page, 0.44)
    assert.equal(
      await phrase.evaluate((el) => el.style.getPropertyValue('--palette-progress')),
      '104%',
    )
    assert.ok((await phrase.boundingBox()).width <= width)
    await about.waitFor({ state: 'hidden' })

    await scrollIntro(page, 0.55)
    const expanded = await phrase.boundingBox()
    assert.ok(expanded.width > width && expanded.height > 844)
    await about.waitFor()
    assert.equal(await about.evaluate((el) => el.inert), true)

    await scrollIntro(page, 0.6)
    await phrase.waitFor({ state: 'hidden' })
    assert.equal(await about.evaluate((el) => el.inert), false)
    await scrollIntro(page, 0.44)
    await phrase.waitFor()
    await about.waitFor({ state: 'hidden' })
  })

  test(`Portrait becomes the interactive trail in both directions at ${width}px`, async (t) => {
    const page = await visit(t, '/#sobre-mi', { viewport: { width, height: 844 } })
    const stage = page.locator('#proceso .expedition')
    const portrait = page.locator('#inicio .portrait')
    await portrait.waitFor()
    const drawing = () =>
      page.locator('#inicio canvas').evaluate((canvas) => {
        const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
        return pixels.some((channel, i) => i % 4 === 3 && channel > 80)
      })
    assert.equal(await drawing(), false)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    for (const fraction of [0.83, 0.89, 0.97, 1, 0.97, 0.89, 0.83, 0.62]) {
      await scrollIntro(page, fraction)
      assert.equal(await drawing(), fraction === 0.83 || fraction === 0.89)
      assert.equal(await stage.evaluate((el) => el.inert), fraction < 1)
      if (fraction >= 0.89) assert.ok(Math.abs((await stage.boundingBox()).y) < 1)
      if (fraction === 1)
        await stage.getByRole('button', { name: 'Older milestone' }).click({ trial: true })
    }
    await portrait.waitFor()
    assert.equal(await page.locator('#inicio .about').evaluate((el) => el.inert), false)
  })

  test(`About me shows the portrait and English profile at ${width}px`, async (t) => {
    const page = await visit(t, '/#sobre-mi', {
      viewport: { width, height: 844 },
      hasTouch: width === 390,
    })
    assert.equal(await page.locator('html').getAttribute('lang'), 'en')
    const portrait = page.getByAltText('Portrait of Jose Alvarez')
    await portrait.waitFor()
    assert.equal(await portrait.evaluate((img) => img.naturalWidth), 724)
    const bio = await page.getByText('over five years of experience').boundingBox()
    assert.ok(bio && bio.y >= 0 && bio.y + bio.height <= 844 && bio.x + bio.width <= width)
    const photo = page.getByRole('button', { name: 'Show off-the-clock photo' })
    if (width === 390) await photo.tap()
    else await photo.hover()
    assert.equal(await photo.getAttribute('aria-pressed'), 'true')
    assert.ok(await photo.getByAltText(/sunset/).evaluate((img) => img.naturalWidth > 0))
    await photo.press('Space')
    assert.equal(await photo.getAttribute('aria-pressed'), 'false')
    assert.deepEqual(await page.locator('#inicio dd').allTextContents(), ['5+', '5'])
    const about = page.locator('#inicio .bio')
    await about.getByRole('link', { name: /linkedin/i }).click({ trial: true })
    await about.getByRole('link', { name: /download cv/i }).click({ trial: true })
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
    assert.equal(await dusk.locator('.signature').count(), 0)
    assert.ok(
      await dusk.locator('.near').evaluate((el) => Number(window.getComputedStyle(el).opacity) < 1),
    )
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
