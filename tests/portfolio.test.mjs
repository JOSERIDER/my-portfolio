/* global window, document, getComputedStyle, CSS */
import process from 'node:process'
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { URL, URLSearchParams } from 'node:url'
import { chromium } from 'playwright-core'
import { build, preview } from 'vite'
import { projectId, projects } from '../src/data/projects.ts'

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

async function visit(t, path, { splash = false, ...options } = {}) {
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
  if (!splash) {
    await page.keyboard.press('Escape')
    await page.locator('.splash').waitFor({ state: 'detached' })
  }
  return page
}

// Screens of scroll before About settles.
const opening = 2.6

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
test('crawlers read the whole content without JavaScript', async (t) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false })
  t.after(() => context.close())
  const page = await context.newPage()
  await page.goto('/')
  assert.deepEqual(await page.locator('h1').allInnerTexts(), ['José Alvarez'])
  const text = await page.locator('main').innerText()
  for (const { name, highlights } of projects) {
    assert.ok(text.includes(name), name)
    for (const highlight of highlights) assert.ok(text.includes(highlight.text), highlight.title)
  }
  for (const company of ['NextPort.AI', 'FROGED', 'Divilo', 'Kaikoo', 'IES Saladillo'])
    assert.ok(text.includes(company), company)
  await page.getByRole('link', { name: 'LinkedIn' }).click({ trial: true })
})

test('Vue replaces the plain page, which never shows with JavaScript', async (t) => {
  const page = await browser.newPage({ baseURL })
  t.after(() => page.close())
  await page.route('**/*.js', (route) => route.abort())
  await page.goto('/')
  assert.equal(await page.locator('main').isVisible(), false)
  await page.unroute('**/*.js')
  await page.reload()
  await page.locator('main.hidden').waitFor({ state: 'detached' })
  assert.equal(await page.locator('main').count(), 1)
  assert.equal(await page.locator('h1').count(), 1)
})

test('metadata, structured data and crawler files share the public address', async (t) => {
  const page = await visit(t, '/')
  const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
  const { origin } = new URL(canonical)
  assert.equal(canonical, origin + '/')
  const meta = (name) => page.locator(`meta[property="og:${name}"]`).getAttribute('content')
  assert.equal(await meta('url'), canonical)
  const built = (url) => {
    assert.ok(url.startsWith(origin + '/'), url)
    return existsSync(outDir + new URL(url).pathname)
  }
  assert.ok(built(await meta('image')))
  const data = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())
  const person = data['@graph'].find((node) => node['@type'] === 'ProfilePage').mainEntity
  assert.equal(person.worksFor.name, 'NextPort.AI')
  assert.deepEqual(person.sameAs, [
    'https://linkedin.example.test/profile',
    'https://github.example.test/profile',
  ])
  assert.ok(built(person.image))
  const read = (name) => readFile(outDir + name, 'utf8')
  assert.match(await read('/robots.txt'), new RegExp(`^Sitemap: ${origin}/sitemap.xml$`, 'm'))
  assert.ok((await read('/sitemap.xml')).includes(`<loc>${canonical}</loc>`))
  assert.ok(existsSync(outDir + (await page.locator('link[rel="icon"]').getAttribute('href'))))
})

test('the splash unwinds its frame and fades into Home', async (t) => {
  const page = await visit(t, '/', { splash: true, reducedMotion: 'no-preference' })
  const splash = page.locator('.splash')
  const frame = splash.locator('path')
  const seek = (time) =>
    frame.evaluate((el, time) => {
      const [animation] = el.getAnimations()
      animation.currentTime = time
      return parseFloat(getComputedStyle(el).strokeDashoffset)
    }, time)
  await frame.evaluate((el) => el.getAnimations()[0].pause())
  assert.equal(await seek(0), 0)
  const halfway = await seek(450)
  assert.ok(halfway < -0.3 && halfway > -0.7, 'halfway at ' + halfway)
  await page.mouse.move(400, 300)
  await page.mouse.wheel(0, 600)
  await seek(850)
  assert.equal(await splash.evaluate((el) => getComputedStyle(el).opacity), '1')
  await frame.evaluate((el) => el.getAnimations()[0].play())
  await page.waitForFunction(() => {
    const opacity = Number(getComputedStyle(document.querySelector('.splash')).opacity)
    return opacity > 0 && opacity < 1
  })
  await splash.waitFor({ state: 'detached' })
  assert.equal(await page.evaluate(() => window.scrollY), 0)
  await page.locator('.site').getByRole('button', { name: 'Quick overview' }).click({ trial: true })
})

test('the splash greets once per session and leaves section links and reduced motion alone', async (t) => {
  const page = await visit(t, '/', { splash: true, reducedMotion: 'no-preference' })
  const splash = page.locator('.splash')
  await splash.click()
  await splash.waitFor({ state: 'detached' })
  await page.reload()
  await page.locator('main').waitFor()
  assert.equal(await splash.count(), 0)
  const forget = () => page.evaluate(() => window.sessionStorage.clear())
  await forget()
  await page.reload()
  await splash.waitFor()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await splash.waitFor({ state: 'detached' })
  await forget()
  await page.reload()
  await page.locator('main').waitFor()
  assert.equal(await splash.count(), 0)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/#contacto')
  await page.reload()
  await page.locator('main').waitFor()
  assert.equal(await splash.count(), 0)
})

for (const width of [390, 1440]) {
  const viewport = { width, height: width === 390 ? 844 : 900 }
  test(`profile, portrait and download at ${width}px`, async (t) => {
    const page = await visit(t, '/', { viewport })
    await page.getByRole('heading', { name: 'José Alvarez' }).waitFor()
    await page.locator('header a[href="#sobre-mi"]').click()
    const hero = page.locator('.about')
    const portrait = hero.locator('.portrait')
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
    const openers = page.getByRole('button', { name: 'Quick overview' })
    const menu = page.locator('.site').getByRole('button', { name: 'Quick overview' })
    const panel = page.getByRole('dialog', { name: 'Quick overview' })
    const position = await page.evaluate(() => window.scrollY)
    assert.equal(await page.locator('.about a[download]').getAttribute('href'), '/cv.pdf')
    await menu.click()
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
    // Home opens the same panel and gets the focus back.
    assert.equal(await openers.count(), 2)
    const home = page.locator('.home').getByRole('button', { name: 'Quick overview' })
    await home.click()
    await panel.getByRole('button', { name: 'Close overview' }).click()
    await panel.waitFor({ state: 'hidden' })
    assert.ok(await home.evaluate((el) => el === document.activeElement))
  })

  test(`native anchors and reduced motion at ${width}px`, async (t) => {
    const page = await visit(t, '/', { viewport })
    assert.equal(await page.locator('.panel:not([inert])').count(), 6)
    for (const id of ['enfoque', 'sobre-mi', 'proceso', 'proyectos', 'contacto']) {
      const menu = id === 'enfoque' ? '.home' : '.site'
      // On narrow screens the bar leaves About out, so its link is only on Home.
      if (id === 'sobre-mi') await scroll(page, 0)
      await page.locator(`${menu} a[href="#${id}"]`).click()
      await page.waitForURL('**/#' + id)
      const target = page.locator('#' + id)
      const box = await target.boundingBox()
      assert.ok(Math.abs(box.y) < 2)
    }
    assert.equal(
      await page.locator('.sierra').evaluate((el) => getComputedStyle(el).animationName),
      'none',
    )
    await page.locator('.bar a[href="#inicio"]').click()
    assert.equal(await page.evaluate(() => window.scrollY), 0)
  })

  test(`Home introduces the profile and leads to the CV at ${width}px`, async (t) => {
    const page = await visit(t, '/', { viewport })
    const foot = page.locator('.home .foot')
    assert.match(await foot.innerText(), /Frontend Engineer\s+Angular & Vue · 5\+ years/)
    const cv = foot.getByRole('link', { name: 'Download CV' })
    assert.equal(await cv.getAttribute('href'), '/cv.pdf')
    const box = await foot.boundingBox()
    const title = await page.locator('.home h1').boundingBox()
    assert.ok(box.y > title.y + title.height && box.y + box.height <= viewport.height)
    await foot.getByRole('link', { name: 'View experience' }).click()
    await page.waitForURL('**/#proceso')
    assert.ok(Math.abs((await page.locator('#proceso').boundingBox()).y) < 2)
  })

  for (const reducedMotion of ['reduce', 'no-preference']) {
    test(`the menu stays on screen after Home at ${width}px with motion ${reducedMotion}`, async (t) => {
      const page = await visit(t, '/', { viewport, reducedMotion })
      const site = page.locator('.site')
      const cv = site.getByRole('link', { name: 'Download CV' })
      const compact = () => site.evaluate((el) => el.classList.contains('compact'))
      assert.equal(await compact(), false)
      assert.equal(await cv.count(), 0)
      for (const [id, label, title] of [
        ['proceso', /Experience|Work/, '#career-title'],
        ['proyectos', 'Projects', '#projects-title'],
        ['contacto', 'Contact', '.contact h2'],
      ]) {
        await site.getByRole('link', { name: label }).click()
        await page.waitForURL('**/#' + id)
        await page.waitForFunction(
          (id) =>
            document.querySelector('.site [aria-current="location"]')?.getAttribute('href') ===
              '#' + id &&
            document
              .querySelector('.site')
              .getAnimations()
              .every((a) => a.playState === 'finished'),
          id,
        )
        const bar = await site.boundingBox()
        assert.equal(bar.y, 0)
        assert.ok((await page.locator(title).boundingBox()).y >= bar.height, title)
        assert.ok(await site.evaluate((el) => el.scrollWidth <= el.clientWidth))
        assert.equal(await cv.getAttribute('href'), '/cv.pdf')
        await cv.click({ trial: true })
      }
      // The overview opens from any section and returns to it.
      const position = await page.evaluate(() => window.scrollY)
      await site.getByRole('button', { name: 'Quick overview' }).click()
      await page.getByRole('dialog', { name: 'Quick overview' }).waitFor()
      await page.keyboard.press('Escape')
      await page.getByRole('dialog', { name: 'Quick overview' }).waitFor({ state: 'hidden' })
      assert.equal(await page.evaluate(() => window.scrollY), position)
      await scroll(page, 0)
      assert.equal(await compact(), false)
      assert.equal(await site.locator('[aria-current]').count(), 0)
    })
  }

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
    // The menu jumps, so the scenes in between never flash past.
    assert.ok(Math.abs((await page.locator('#contacto').boundingBox()).y) < 2)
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

test('a shooting star crosses the visible sky every 15 to 30 seconds', async (t) => {
  const page = await visit(t, '/', { reducedMotion: 'no-preference' })
  await page.clock.install()
  await page.reload()
  await page.locator('main').waitFor()
  const stars = page.locator('.shooting-star')
  await page.clock.fastForward(14_900)
  assert.equal(await stars.count(), 0)
  await page.clock.fastForward(15_100)
  await page.locator('.home .shooting-star').waitFor()
  assert.equal(await stars.count(), 1)
  await stars.first().waitFor({ state: 'detached' })
  await scroll(page, 99)
  await page.clock.fastForward(30_000)
  await page.locator('footer .shooting-star').waitFor()
  assert.equal(await stars.count(), 1)
})

test('Scroll to explore plays the first scene for the mouse and jumps for the keyboard', async (t) => {
  const page = await visit(t, '/', { reducedMotion: 'no-preference' })
  const link = page.getByRole('link', { name: 'Scroll to explore' })
  const position = () => page.evaluate(() => window.scrollY)
  const target = await page
    .locator('#enfoque')
    .evaluate((el) => el.getBoundingClientRect().top + window.scrollY)
  await link.click()
  assert.ok((await position()) < target - 1)
  await page.waitForFunction((y) => Math.abs(window.scrollY - y) <= 1, target)
  assert.equal(new URL(page.url()).hash, '#enfoque')
  await scroll(page, 0)
  await link.focus()
  await page.keyboard.press('Enter')
  assert.ok(Math.abs((await position()) - target) <= 1)
})

test('About rests before the wave on wide screens', async (t) => {
  const page = await visit(t, '/#sobre-mi', {
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'no-preference',
  })
  const place = async (position) => {
    await scroll(page, position)
    return (await page.locator('.about h2').boundingBox()).y
  }
  const arrived = await place(opening)
  assert.equal(await place(opening + 0.55), arrived)
  assert.ok((await place(opening + 0.8)) < arrived)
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
            Number(el.style.getPropertyValue('--crest-level')),
          )
          return tops.every((top, i) => i === selected || top > tops[selected] + 1)
        }, index)
      }
      // Between two stops the wave is on its way instead of snapping to the next year.
      const crest = () =>
        page
          .locator('.sea button')
          .first()
          .evaluate((el) => Number(el.style.getPropertyValue('--crest-level')))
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

test('the years and the job never shift the layout while the career scrolls', async (t) => {
  const page = await visit(t, '/', {
    viewport: { width: 390, height: 844 },
    reducedMotion: 'no-preference',
  })
  const [top, height] = await page
    .locator('.track')
    .evaluate((el) => [el.getBoundingClientRect().top + window.scrollY, el.offsetHeight])
  await scroll(page, top / 844)
  await page.evaluate(() => {
    window.shifted = []
    new window.PerformanceObserver((list) => {
      for (const { sources } of list.getEntries())
        for (const { node } of sources)
          if (node?.parentElement?.closest('.sea nav, .job')) window.shifted.push(node.nodeName)
    }).observe({ type: 'layout-shift' })
  })
  await page.mouse.move(195, 200)
  for (let y = 0; y < height - 844; y += 120) {
    await page.mouse.wheel(0, 120)
    await page.waitForTimeout(16)
  }
  assert.equal(await page.locator('.job h3').innerText(), 'IES Saladillo')
  assert.deepEqual(await page.evaluate(() => window.shifted), [])
})

test('buttons are named after the text they show', async (t) => {
  const page = await visit(t, '/')
  await page.locator('.site').getByRole('button', { name: 'JA' }).waitFor()
  await page.getByRole('button', { name: 'On the clock' }).click()
  await page.getByRole('button', { name: 'Off the clock,', pressed: true }).waitFor()
})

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
    await scroll(page, (start + 90 * step) / 900)
    const y = (await crest.boundingBox()).y
    assert.ok(Math.abs(y - positions[step]) <= 1, 'step ' + step + ' at ' + y)
    assert.equal(await page.locator('.job h3').innerText(), 'IES Saladillo')
    assert.ok(Math.abs((await opacity('.depth')) - [0, 0.15625, 0.5, 0.84375, 1][step]) < 0.01)
    // The light under the wave is gone before the first swell of Projects takes over.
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
  await scroll(page, (start + 180) / 900)
  const depth = () => Number(getComputedStyle(document.querySelector('.depth')).opacity)
  assert.ok(Math.abs((await page.evaluate(depth)) - 0.5) < 0.01)
  await page.setViewportSize({ width: 1240, height: 800 })
  await page.waitForFunction(
    () => Math.abs(document.querySelector('.measure').getBoundingClientRect().top) <= 1,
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
  test('direct Projects navigation and dive distance at ' + width + 'px', async (t) => {
    const page = await visit(t, '/#proyectos', {
      viewport: { width, height },
      reducedMotion: 'no-preference',
    })
    const atProjects = () =>
      Math.abs(document.querySelector('#proyectos').getBoundingClientRect().top) < 1
    await page.waitForFunction(atProjects)
    await page.reload()
    await page.waitForFunction(atProjects)
    assert.ok(await page.getByRole('button', { name: projects[0].name }).isVisible())
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    const extra = await page
      .locator('#proceso')
      .evaluate((el) => parseFloat(getComputedStyle(el).paddingBottom))
    assert.ok(Math.abs(extra - height * 0.4) < 0.1)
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
    await page.waitForFunction(() => Math.abs(window.scrollY - 0.65 * window.innerHeight) <= 1)
    const phrase = page.locator('.approach h2')
    const word = page.locator('.approach .ahead')
    const title = page.locator('.about h2')
    const opacity = (locator) => locator.evaluate((el) => Number(getComputedStyle(el).opacity))
    const reading = await phrase.boundingBox()
    assert.ok(reading.x >= 0 && reading.x + reading.width <= viewport.width)
    assert.equal(await opacity(word), 0)
    let last = reading
    // Points of the opening, from 0 to 1.
    for (const position of [0.35, 0.45, 0.55, 0.65]) {
      await scroll(page, position * opening)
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
    await scroll(page, 0.75 * opening)
    assert.equal(await phrase.isVisible(), false)
    const centered = await word.boundingBox()
    assert.ok(Math.abs(centered.x + centered.width / 2 - viewport.width / 2) < 2)
    assert.ok(Math.abs(centered.y + centered.height / 2 - viewport.height / 2) < 2)
    // Daylight swaps the word for the real title, so both must match.
    const heading = await title.boundingBox()
    assert.ok(Math.abs(heading.x - centered.x) < 1 && Math.abs(heading.y - centered.y) < 1)
    assert.ok(Math.abs(heading.height - centered.height) < 1)
    await scroll(page, opening)
    assert.equal(await word.isVisible(), false)
    assert.equal(await title.evaluate((el) => el.style.transform), 'translate(0px, 0px) scale(1)')
    assert.ok(await page.locator('.portrait').isEnabled())
    assert.equal(await opacity(page.locator('.portrait')), 1)
    assert.equal(await opacity(page.locator('.bio p').first()), 1)
    await scroll(page, 0.65 * opening)
    assert.deepEqual(await phrase.boundingBox(), last)
    await scroll(page, 0.25 * opening)
    assert.deepEqual(await phrase.boundingBox(), reading)
    await scroll(page, 0)
    assert.ok(await page.locator('.home h1').isVisible())
  })
}

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(
    'See more opens the biography and closing stays out of the wave at ' + viewport.width,
    async (t) => {
      const page = await visit(t, '/#sobre-mi', { viewport, reducedMotion: 'no-preference' })
      const start = opening * viewport.height
      await page.waitForFunction((y) => Math.abs(window.scrollY - y) <= 1, start)
      const button = page.locator('.about .toggle')
      const story = page.locator('.about .story')
      const position = () => page.evaluate(() => window.scrollY)
      const settle = (open) =>
        page.waitForFunction((open) => {
          const more = document.querySelector('.about .more')
          return (
            more.getAnimations({ subtree: true }).length === 0 && more.offsetHeight > 0 === open
          )
        }, open)
      assert.equal(await story.isVisible(), false)
      const closed = await page.locator('.about').evaluate((el) => el.offsetHeight)
      // Bring the button into view first, because its focus scrolls smoothly on small screens.
      await button.evaluate((el) => el.scrollIntoView({ block: 'nearest', behavior: 'instant' }))
      await button.focus()
      await page.waitForTimeout(300)
      const place = await position()
      await button.press('Enter')
      await settle(true)
      assert.equal(await position(), place)
      assert.ok(await story.isVisible())
      assert.equal(await button.getAttribute('aria-expanded'), 'true')
      assert.match(await button.innerText(), /See less/)
      assert.ok(await story.evaluate((el) => el.scrollHeight <= el.offsetHeight + 1))

      // Close from the end of the text, where a shorter page would leave the reader in the wave.
      await button.evaluate((el) =>
        window.scrollBy({ top: el.getBoundingClientRect().top - 260, behavior: 'instant' }),
      )
      await page.waitForTimeout(100)
      // The wave starts at a fixed distance from the end of About.
      const wave = () =>
        page.locator('.crossing-wave').evaluate((el) => el.getBoundingClientRect().top)
      const before = await wave()
      await button.click()
      await settle(false)
      await page.waitForTimeout(100)
      assert.ok((await wave()) >= before - 1)
      const { y } = await button.boundingBox()
      assert.ok(y > 0 && y < viewport.height, 'button at ' + y)
      assert.equal(await page.locator('.about').evaluate((el) => el.offsetHeight), closed)
      assert.equal(await story.isVisible(), false)

      // Closing from the top never goes back into the opening scene.
      await scroll(page, opening)
      await button.press('Enter')
      await settle(true)
      await scroll(page, opening + 0.05)
      await button.evaluate((el) => el.click())
      await settle(false)
      assert.ok(Math.abs((await position()) - start) <= 1)
      assert.ok(await page.locator('.portrait').isEnabled())
    },
  )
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
  await scroll(page, 0.15 * opening)
  assert.ok((await spread('.sierra')) < -60)
  await scroll(page, 0)
  assert.equal(await spread('.sierra'), 0)

  await scroll(page, 0.275 * opening)
  assert.ok((await spread('.mountains')) > 60)
})

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test('each project has a card and a detail at ' + viewport.width, async (t) => {
    const page = await visit(t, '/#proyectos', { viewport })
    const cards = page.locator('.projects article')
    const detail = page.locator('.detail')
    const title = detail.getByRole('heading', { level: 2 })
    assert.equal(await cards.count(), projects.length)
    for (const [i, project] of projects.entries()) {
      const card = cards.nth(i)
      await card.scrollIntoViewIfNeeded()
      const button = card.getByRole('button', { name: project.name })
      assert.deepEqual(await card.locator('li').allTextContents(), project.technologies.slice(0, 3))
      // The whole card is the target, not just the name.
      await card.click({ position: { x: 20, y: 20 } })
      assert.equal(await title.innerText(), project.name)
      assert.deepEqual(await detail.locator('li').allTextContents(), project.technologies)
      assert.equal(await detail.locator('h4').count(), project.highlights.length)
      assert.deepEqual(
        await detail.locator('.links a').evaluateAll((links) => links.map((a) => a.href)),
        [project.site, project.source].filter(Boolean).map((url) => new URL(url).href),
      )
      assert.ok(await detail.evaluate((el) => el.scrollWidth === el.clientWidth))
      for (const image of [card.locator('img'), detail.locator('.preview')])
        await image.evaluate((img) => img.decode())
      await page.keyboard.press('Escape')
      await page.waitForURL('**/#proyectos')
      await detail.waitFor({ state: 'hidden' })
      assert.ok(await button.evaluate((el) => el === document.activeElement))
    }
  })
}

test('the menu bar slides both ways and turns around halfway', async (t) => {
  const page = await visit(t, '/', { reducedMotion: 'no-preference' })
  const site = page.locator('.site')
  const settle = () => site.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)))
  const rest = (await site.boundingBox()).y
  assert.ok(Math.abs(rest - 0.035 * page.viewportSize().height) < 1, 'Home menu at ' + rest)
  // The bar takes over above the screen, without a slide.
  await scroll(page, 0.15)
  assert.equal(await site.evaluate((el) => el.getAnimations().length), 0)
  assert.equal((await site.boundingBox()).y, -56)
  // Hold the running slide at a moment and read where the bar is.
  const hold = (time) =>
    site.evaluate((el, time) => {
      const [slide] = el.getAnimations()
      slide.pause()
      slide.currentTime = time
      return el.getBoundingClientRect().y
    }, time)
  await scroll(page, 0.3)
  await settle()
  assert.equal((await site.boundingBox()).y, 0)
  await scroll(page, 0.15)
  const leaving = await hold(40)
  assert.ok(leaving < 0 && leaving > -56, 'leaving at ' + leaving)
  await scroll(page, 0.3)
  assert.ok(Math.abs((await hold(0)) - leaving) < 1)
  await site.evaluate((el) => el.getAnimations().forEach((a) => a.finish()))
  await scroll(page, 0.15)
  await settle()
  assert.equal((await site.boundingBox()).y, -56)
  // The keyboard never lands on a hidden bar.
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  assert.ok(await site.evaluate((el) => el.contains(document.activeElement)))
  await settle()
  assert.equal((await site.boundingBox()).y, 0)
  await page.evaluate(() => document.activeElement.blur())
  await scroll(page, 0)
  assert.equal((await site.boundingBox()).y, rest)
})

test('Next project visits every project and returns to the first', async (t) => {
  const page = await visit(t, '/#proyectos', { reducedMotion: 'no-preference' })
  const detail = page.locator('.detail')
  const title = detail.getByRole('heading', { level: 2 })
  const position = await page.evaluate(() => window.scrollY)
  const first = page.locator('.projects article button').first()
  await first.focus()
  await page.keyboard.press('Enter')
  await detail.locator('header button:focus').waitFor()
  for (const { name } of [...projects.slice(1), projects[0]]) {
    await detail.locator('.next').click()
    await page.waitForFunction((name) => document.activeElement.textContent === name, name)
    assert.equal(await title.innerText(), name)
    assert.equal(await detail.locator('.content').evaluate((el) => el.scrollTop), 0)
  }
  await detail.getByRole('button', { name: 'Close' }).click()
  await detail.waitFor({ state: 'hidden' })
  assert.ok(await first.evaluate((el) => el === document.activeElement))
  assert.ok(Math.abs((await page.evaluate(() => window.scrollY)) - position) < 1)
})

// The clip of the window that a section link opens, or nothing once it has closed.
const windowClip = (page) =>
  page.evaluate(() => {
    const animation = document
      .getAnimations()
      .find((a) => a.effect.pseudoElement === '::view-transition-new(root)')
    if (!animation) return
    return getComputedStyle(document.documentElement, '::view-transition-new(root)').clipPath
  })
const windowClosed = (page) =>
  page.waitForFunction(
    () =>
      !document
        .getAnimations()
        .some((a) => a.effect.pseudoElement?.startsWith('::view-transition')),
  )
const top = (page, id) =>
  page.locator('#' + id).evaluate((el) => Math.abs(el.getBoundingClientRect().top))

for (const viewport of [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  test(`section links open a window from the menu at ${viewport.width}px`, async (t) => {
    const page = await visit(t, '/', { viewport, reducedMotion: 'no-preference' })
    // Hold each window at its start, so its shape does not depend on the speed of the machine.
    await page.evaluate(() => {
      const animate = window.Element.prototype.animate
      window.Element.prototype.animate = function (frames, options) {
        const animation = animate.call(this, frames, options)
        if (options?.pseudoElement) {
          animation.pause()
          window.held = animation
        }
        return animation
      }
    })
    const side = (viewport.width - 240) / 2
    for (const [link, id] of [
      ['.home a[href="#proceso"]', 'proceso'],
      ['.site a[href="#proyectos"]', 'proyectos'],
      ['.site a[href="#contacto"]', 'contacto'],
      ['.bar a[href="#inicio"]', 'inicio'],
    ]) {
      await page.locator(link).click()
      await page.waitForFunction(() => window.held)
      // The browser leaves out the left side because it matches the right one.
      const [y, sides, , radius] = (await windowClip(page)).match(/[\d.]+(?=px)/g).map(Number)
      assert.ok(y >= 0 && y < 10, `${id} starts ${y}px from the top`)
      assert.deepEqual([sides, radius], [side, 20])
      // The section already waits in its place behind the window.
      assert.equal(new URL(page.url()).hash, '#' + id)
      assert.ok((await top(page, id)) < 2, id)
      await page.evaluate(() => {
        window.held.finish()
        window.held = undefined
      })
      await windowClosed(page)
      assert.ok((await top(page, id)) < 2, id)
    }
    await page.goBack()
    await page.waitForURL('**/#contacto')
  })
}

test('another link takes over an open window and the focus follows it', async (t) => {
  const page = await visit(t, '/', { reducedMotion: 'no-preference' })
  await page.locator('.site a[href="#contacto"]').click()
  await page.waitForFunction(() => document.getAnimations().some((a) => a.effect.pseudoElement))
  await page.locator('.site a[href="#proyectos"]').focus()
  await page.keyboard.press('Enter')
  await page.waitForURL('**/#proyectos')
  await windowClosed(page)
  assert.ok((await top(page, 'proyectos')) < 2)
  await page.keyboard.press('Tab')
  assert.ok(await page.evaluate(() => !!document.activeElement.closest('#proyectos')))
})

test('section links jump with reduced motion and without view transitions', async (t) => {
  for (const reducedMotion of ['reduce', 'no-preference']) {
    const page = await visit(t, '/', { reducedMotion })
    if (reducedMotion === 'no-preference')
      await page.evaluate(() => (document.startViewTransition = undefined))
    await page.locator('.site a[href="#proyectos"]').click()
    assert.equal(await windowClip(page), undefined)
    assert.equal(new URL(page.url()).hash, '#proyectos')
    assert.ok((await top(page, 'proyectos')) < 2)
  }
})

test('each project has an address that follows Back, Forward and reload', async (t) => {
  const page = await visit(t, '/#proyectos', { reducedMotion: 'no-preference' })
  const detail = page.locator('.detail')
  const title = detail.getByRole('heading', { level: 2 })
  const card = page.locator('.projects article button').first()
  const hash = () => new URL(page.url()).hash
  const address = (i) => '#' + projectId(projects[i])
  await card.click()
  await detail.waitFor()
  assert.equal(hash(), address(0))
  const position = await page.evaluate(() => window.scrollY)
  await detail.locator('.next').click()
  assert.equal(hash(), address(1))
  // One step leaves the sheet, however many projects were visited.
  await page.goBack()
  await detail.waitFor({ state: 'hidden' })
  assert.equal(hash(), '#proyectos')
  assert.ok(await card.evaluate((el) => el === document.activeElement))
  assert.ok(Math.abs((await page.evaluate(() => window.scrollY)) - position) < 1)
  await page.goForward()
  await detail.waitFor()
  assert.equal(await title.innerText(), projects[1].name)
  await page.reload()
  await detail.waitFor()
  assert.equal(await title.innerText(), projects[1].name)
  await page.keyboard.press('Escape')
  await page.waitForURL('**/#proyectos')
  await detail.waitFor({ state: 'hidden' })
})

test('a shared address opens its project and closes on its card', async (t) => {
  const page = await visit(t, '/#' + projectId(projects[1]), {
    splash: true,
    reducedMotion: 'no-preference',
  })
  const detail = page.locator('.detail')
  await detail.waitFor()
  assert.equal(await detail.getByRole('heading', { level: 2 }).innerText(), projects[1].name)
  await detail.getByRole('button', { name: 'Close' }).click()
  await detail.waitFor({ state: 'hidden' })
  assert.equal(new URL(page.url()).hash, '#proyectos')
  const button = page.getByRole('button', { name: projects[1].name })
  assert.ok(await button.evaluate((el) => el === document.activeElement))
  const { y } = await button.boundingBox()
  assert.ok(y > 0 && y < page.viewportSize().height, 'card at ' + y)
})

test('project cards surface together, reverse and answer to the keyboard', async (t) => {
  const page = await visit(t, '/', {
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'no-preference',
  })
  await page.evaluate(() => document.fonts.ready)
  const cards = page.locator('.projects article')
  const top = await page
    .locator('.projects .list')
    .evaluate((el) => el.getBoundingClientRect().top + window.scrollY)
  // Distance of each card of the first row to its place.
  const depths = () =>
    cards.evaluateAll((nodes) =>
      nodes.slice(0, 3).map((el) => parseFloat(getComputedStyle(el).translate.split(' ')[1] ?? 0)),
    )
  const opacity = () => cards.first().evaluate((el) => Number(getComputedStyle(el).opacity))
  // The top of the list enters the viewport at 0 and leaves the lower third at 0.35.
  const at = (progress) => scroll(page, top / 900 - 1 + progress)
  await at(0.05)
  assert.equal(await opacity(), 0)
  await at(0.35)
  const [left, middle, right] = await depths()
  assert.ok(left > 0 && left === middle && middle === right, `${left} ${middle} ${right}`)
  await at(0.7)
  assert.deepEqual(await depths(), [0, 0, 0])
  assert.equal(await opacity(), 1)
  await at(0.05)
  assert.equal(await opacity(), 0)
  await page.locator('.sea button').last().focus()
  await page.keyboard.press('Tab')
  assert.ok(
    await cards.first().evaluate((el) => el.contains(document.activeElement)),
    'the first card follows the years',
  )
  assert.equal(await opacity(), 1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.evaluate(() => document.activeElement.blur())
  for (const card of await cards.all())
    assert.equal(await card.evaluate((el) => getComputedStyle(el).opacity), '1')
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
