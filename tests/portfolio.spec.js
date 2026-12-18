import { test, expect } from '@playwright/test'
import { projects } from '../src/projects'

const errors = []
test.beforeEach(async ({ page }) => {
  errors.length = 0
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  await page.goto('/')
})
test.afterEach(async () => {
  expect(errors).toEqual([])
})

async function jump(page, selector) {
  await page
    .locator(selector)
    .evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }))
}

test('scroll opens the mark, cards spin and split, and project navigation wraps', async ({ page }) => {
  const hero = page.locator('.stage')
  await expect(page.getByRole('heading', { name: 'Ashuu' })).toBeVisible()
  await expect(page.locator('.word img')).toHaveJSProperty('complete', true)
  await page.locator('.word').hover()
  await expect(page.locator('.word canvas')).toHaveCSS('opacity', '1')
  await page.mouse.move(5, 100)
  await page.evaluate(() => scrollTo({ top: innerHeight * 1.21, behavior: 'instant' }))
  await expect(page.locator('.shutter')).toBeVisible()
  await expect(page.locator('.half').last()).toBeVisible()
  await expect
    .poll(() => hero.evaluate((el) => parseFloat(el.style.getPropertyValue('--split'))))
    .toBeGreaterThan(0.1)
  await jump(page, '#project-0')
  await page.getByRole('button', { name: 'View ' + projects[0].name + ' project' }).click()
  const modal = page.getByRole('dialog')
  await expect(modal).toBeVisible()
  await expect(modal.locator('.turning-card img')).toHaveCount(2)
  for (let i = 0; i < projects.length; i++) {
    await expect(modal.getByRole('heading', { name: projects[i].name })).toBeVisible()
    await expect(modal.locator('.case-curtain')).toHaveCount(0)
    await modal.getByRole('button', { name: /Next project/ }).click()
  }
  await expect(modal.getByRole('heading', { name: projects[0].name })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(modal).not.toBeVisible()
  await expect(
    page.getByRole('button', { name: 'View ' + projects[0].name + ' project' }),
  ).toBeFocused()
})

test('menu, low graphics, contact links and FAQ work', async ({ page }) => {
  await page.getByRole('button', { name: 'Reduce lag' }).click()
  await expect(page.locator('.word canvas')).toHaveCount(0)
  await jump(page, '#contact')
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('link', { name: /About me/ }).click()
  await expect(page).toHaveURL(/#about$/)
  const card = page.getByRole('button', { name: 'Flip ID card' })
  await expect(card).toBeVisible()
  await card.click()
  await expect(card.locator('img')).toHaveAttribute('src', '/card-back.png')
  await jump(page, '.faq')
  await page.getByText('Where can I see your code?').click()
  await expect(page.getByRole('link', { name: 'my GitHub profile' })).toHaveAttribute(
    'href',
    'https://github.com/AshutoshPandey-26',
  )
  await expect(page.locator('footer .socials a').last()).toHaveAttribute(
    'href',
    'https://www.linkedin.com/in/ashutosh-pandey-a24b3337b/',
  )
  await expect(page.getByRole('link', { name: 'Let’s talk.' })).toHaveAttribute(
    'href',
    'mailto:imashutoshp2607@gmail.com',
  )
})

test('reduced-motion layout fits phone and tablet screens', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  await expect(page.getByRole('button', { name: 'Accessibility mode' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  for (const width of [320, 390, 768, 1024, 1366]) {
    await page.setViewportSize({ width, height: 820 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    for (const sel of [
      '.word',
      '.hero-bottom',
      '.project-text',
      '.glass-cta',
      '.email',
      '.bio',
      '.faq',
    ]) {
      const { x, width: w } = await page.locator(sel).first().boundingBox()
      expect(x, sel).toBeGreaterThanOrEqual(-1)
      expect(x + w, sel).toBeLessThanOrEqual(width + 1)
    }
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await jump(page, '#project-2')
  await page.locator('.project-open').nth(2).click()
  await expect(page.locator('.case-curtain')).toHaveCount(0)
  await page.getByRole('button', { name: 'Back to work' }).click()
  await expect(page.getByRole('dialog')).not.toBeVisible()
})

test('a visitor can pick up, drag and release the 3D pass', async ({ page }) => {
  await jump(page, '#about')
  const canvas = page.locator('.lanyard-canvas')
  await expect(canvas).toBeVisible({ timeout: 30000 })
  await expect
    .poll(
      async () => {
        const rect = await canvas.boundingBox()
        await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height * 0.59)
        return canvas.evaluate((el) => el.style.cursor)
      },
      { timeout: 25000 },
    )
    .toBe('grab')
  await page.mouse.down()
  await expect(canvas).toHaveCSS('cursor', 'grabbing')
  const rect = await canvas.boundingBox()
  await page.mouse.move(rect.x + rect.width * 0.69, rect.y + rect.height * 0.48, { steps: 6 })
  await page.mouse.up()
  await expect(canvas).not.toHaveCSS('cursor', 'grabbing')
  await expect(page.locator('.badge')).toContainText('Click to flip')
})
