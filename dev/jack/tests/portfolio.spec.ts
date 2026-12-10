import { expect, test } from '@playwright/test';
import portfolio from '../src/portfolio.json' with { type: 'json' };

test('renders all sections, local assets, and stays within the viewport', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./');
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveTitle('Sebastian Marzola | Sviluppatore Web — Anteprima');
  for (const name of [/Web fatto\s*su misura\./, 'Chi sono', 'Servizi', 'Progetti', 'Processo', 'Strumenti']) {
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
  }
  for (const id of ['work', 'about', 'services', 'process', 'projects', 'tools', 'contact']) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  await expect(page.locator('.project-card')).toHaveCount(10);
  await expect(page.locator('html')).toHaveAttribute('lang', 'it');
  await expect(page.locator('body')).not.toContainText(/Nextlevel Studio|Aura Brand Identity|Solaris Digital|Jack/);
  await expect(page.locator('.hero-statement')).toHaveJSProperty('scrollWidth', await page.locator('.hero-statement').evaluate((element) => element.clientWidth));
  await expect(page.locator('.hero-signature')).toContainText('Sebastian Marzola');
  await expect(page.locator('.hero-signature-role')).toHaveText('Sviluppatore Web');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(7, 8, 12)');
  await expect(page.locator('.tools-group').first().locator('li')).toHaveCount(10);
  await expect(page.locator('.hero-photo')).toHaveAttribute('src', /sebastian-portrait\.webp$/);
  await expect(page.locator('html')).toHaveCSS('font-family', /Kanit/);
  const assets = await page.locator('img').evaluateAll((images) => [...new Set(images.map((image) => (image as HTMLImageElement).src))]);
  for (const src of assets) {
    const response = await page.request.get(src);
    expect(response.ok(), src).toBe(true);
    expect(response.headers()['content-type'], src).toMatch(/^image\//);
  }
  expect(errors).toEqual([]);
});

test('navigation reaches the services and the contact dialog restores keyboard focus', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: 'Servizi', exact: true }).click();
  await expect(page).toHaveURL(/#services$/);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  const trigger = page.getByRole('link', { name: 'Contatti', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('link', { name: /info@sebastian-marzola.it/ })).toHaveAttribute('href', /^mailto:/);
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
});

test('all ten real projects open their complete case study and correct destination', async ({ page }) => {
  await page.goto('./');
  for (const project of portfolio.projects) {
    const name = project.name;
    const button = page.getByRole('button', { name: `Scopri il progetto: ${name}`, exact: true });
    // Move the card's scene into view before clicking so later sticky cards
    // cannot cover the target during an automatic scroll.
    await button.locator('xpath=ancestor::div[contains(@class,"project-scene")]').evaluate((element) => {
      window.scrollTo({ top: window.scrollY + element.getBoundingClientRect().top - 100, behavior: 'instant' });
    });
    await button.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', { name, exact: true })).toBeVisible();
    await expect(dialog.locator('.project-details')).not.toBeEmpty();
    await expect(dialog.locator('img')).toHaveCount(1);
    if (project.url) {
      await expect(dialog.getByRole('link', { name: 'Visita il sito' })).toHaveAttribute('href', project.url);
    } else {
      await expect(dialog.getByRole('link', { name: 'Visita il sito' })).toHaveCount(0);
    }
    await dialog.getByRole('button', { name: 'Chiudi finestra' }).click();
    await expect(dialog).not.toBeVisible();
  }
});

test('reduced motion presents readable text and static cards', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await page.locator('#about').scrollIntoViewIfNeeded();
  await expect(page.locator('.about-copy')).toContainText('Sono Sebastian Marzola');
  await expect(page.locator('.reveal-character')).toHaveCount(0);
  await page.locator('#projects').scrollIntoViewIfNeeded();
  await expect(page.locator('.project-scene').first()).toHaveCSS('position', 'relative');
  await expect(page.locator('.project-card').first()).toHaveCSS('transform', 'none');
  await expect(page.locator('.marquee-row').first()).toHaveCSS('transform', 'none');
  await expect(page.locator('.process-sticky')).toHaveCSS('position', 'relative');
  await expect(page.locator('.process-track')).toHaveCSS('transform', 'none');
  await expect(page.locator('.tools-track')).toHaveCSS('animation-name', 'none');
});

test('the horizontal process follows scrolling and fills all five progress points', async ({ page }) => {
  await page.goto('./');
  const move = async (progress: number) => {
    await page.locator('.process-journey').evaluate((element, value) => {
      const top = element.getBoundingClientRect().top + window.scrollY;
      const height = element.firstElementChild!.getBoundingClientRect().height;
      window.scrollTo({ top: top + ((element as HTMLElement).offsetHeight - height) * value, behavior: 'instant' });
    }, progress);
  };
  await move(0);
  await expect.poll(() => page.locator('.process-progress button[data-active="true"]').count()).toBe(1);
  await move(0.55);
  await expect.poll(() => page.locator('.process-progress button[data-active="true"]').count()).toBe(3);
  await expect.poll(() => page.locator('.process-track').evaluate((element) => new DOMMatrixReadOnly(getComputedStyle(element).transform).m41)).toBeLessThan(-200);
  await move(1);
  await expect.poll(() => page.locator('.process-progress button[data-active="true"]').count()).toBe(5);
  await expect(page.locator('.process-progress button').last()).toHaveAttribute('aria-current', 'step');
});

test('scrolling moves marquee rows in opposite directions and stacks cards', async ({ page }) => {
  await page.goto('./');
  await page.locator('#work').scrollIntoViewIfNeeded();
  await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  const rows = page.locator('.marquee-row');
  const initial = await rows.evaluateAll((elements) => elements.map((element) => ({
    x: new DOMMatrixReadOnly(getComputedStyle(element).transform).m41,
    cycle: element.scrollWidth / 3,
  })));
  await page.evaluate(() => window.scrollBy({ top: 120, behavior: 'instant' }));
  await expect.poll(async () => {
    const current = await rows.evaluateAll((elements) => elements.map((element) => new DOMMatrixReadOnly(getComputedStyle(element).transform).m41));
    // At a loop boundary the numeric transform wraps by one full row.
    // Compare the visible travel distance modulo the repeated row width.
    const right = ((current[0] - initial[0].x) % initial[0].cycle + initial[0].cycle) % initial[0].cycle;
    const left = ((initial[1].x - current[1]) % initial[1].cycle + initial[1].cycle) % initial[1].cycle;
    return Math.abs(right - 36) < 1 && Math.abs(left - 36) < 1;
  }).toBe(true);
  await page.locator('#projects').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy({ top: window.innerHeight * 1.2, behavior: 'instant' }));
  await expect(page.locator('.project-scene').first()).toHaveCSS('position', 'sticky');
  await expect.poll(() => page.locator('.project-card').first().evaluate((element) => new DOMMatrixReadOnly(getComputedStyle(element).transform).m11)).toBeLessThan(1);
});
