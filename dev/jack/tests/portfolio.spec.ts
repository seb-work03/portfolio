import { expect, test } from '@playwright/test';
import portfolio from '../src/portfolio.json' with { type: 'json' };

test('renders all sections, local assets, and stays within the viewport', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./');
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveTitle('Sebastian Marzola | Sviluppatore Web — Anteprima');
  for (const name of ['Sebastian Marzola', 'Chi sono', 'Servizi', 'Progetti', 'Processo', 'Strumenti']) {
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
  await expect(page.locator('.hero-specialty')).toHaveText('Sviluppatore Web & AI Specialist');
  await expect(page.locator('.scroll-hint')).toHaveCount(0);
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(7, 8, 12)');
  await expect(page.locator('.tools-group').first().locator('li')).toHaveCount(10);
  await expect(page.locator('.hero-photo')).toHaveAttribute('src', /sebastian-hero-v3\.png$/);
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

test('all ten projects have independent, directly reloadable pages', async ({ page }) => {
  test.setTimeout(60000);
  await page.goto('./');
  const links = await page.locator('.project-card .live-button').evaluateAll((elements) => elements.map((element) => (element as HTMLAnchorElement).href));
  expect(new Set(links).size).toBe(10);
  for (const [index, project] of portfolio.projects.entries()) {
    const name = project.name;
    expect((await page.goto(links[index]))?.status()).toBe(200);
    await expect(page.getByRole('heading', { name, exact: true, level: 1 })).toBeVisible();
    await expect(page).toHaveTitle(`${name} | Sebastian Marzola — Anteprima`);
    await expect(page.locator('.case-story-copy')).not.toBeEmpty();
    await expect(page.getByRole('dialog')).not.toBeVisible();
    if (project.url) {
      await expect(page.getByRole('link', { name: 'Visita il sito' })).toHaveAttribute('href', project.url);
      await expect(page.locator('.phone-object')).toHaveCount(1);
    } else {
      await expect(page.getByRole('link', { name: 'Visita il sito' })).toHaveCount(0);
      await expect(page.locator('.phone-object')).toHaveCount(0);
    }
    expect((await page.reload())?.status()).toBe(200);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('project link navigates to a page and next-project navigation works', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: 'Scopri il progetto: Rush AI', exact: true }).click();
  await expect(page).toHaveURL(/\/progetti\/rush-ai\/$/);
  await expect(page.getByRole('heading', { name: 'Rush AI', level: 1 })).toBeVisible();
  await page.locator('.case-next').click();
  await expect(page).toHaveURL(/\/progetti\/vertical-sport\/$/);
  await page.getByRole('link', { name: 'Tutti i progetti', exact: true }).click();
  await expect(page).toHaveURL(/#projects$/);
});

test('cutout is transparent, face stays in front of the heading and photo ignores the mouse', async ({ page }) => {
  await page.goto('./');
  const photo = page.locator('.hero-photo');
  await photo.evaluate(async (element) => { await (element as HTMLImageElement).decode(); });
  await expect.poll(() => photo.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return document.elementFromPoint(rect.left + rect.width * .5, rect.top + rect.height * .32) === element;
  })).toBe(true);
  expect(await photo.evaluate((element) => {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(element as HTMLImageElement, 0, 0);
    return ctx.getImageData(0, 0, 1, 1).data[3];
  })).toBe(0);
  await page.waitForTimeout(1400);
  const initial = await photo.boundingBox();
  await page.mouse.move(20, 20);
  await page.mouse.move(250, 400);
  await page.waitForTimeout(350);
  const after = await photo.boundingBox();
  expect(Math.abs(initial!.x - after!.x)).toBeLessThan(1);
  expect(Math.abs(initial!.y - after!.y)).toBeLessThan(1);
});

test('contact hover exits without replaying the entrance, tool logos keep their center', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Fine-pointer hover is disabled on touch devices.');
  await page.goto('./');
  const button = page.getByRole('button', { name: 'Contattami', exact: true }).first();
  const letter = button.locator('.button-letter-entry').first();
  await expect(letter).toHaveCSS('opacity', '1');
  await expect.poll(() => button.evaluate((element) => Math.abs(new DOMMatrixReadOnly(getComputedStyle(element.parentElement!).transform).m42))).toBeLessThan(.05);
  const phone = button.locator('.button-phone');
  const initialPhone = (await phone.boundingBox())!;
  const initialButton = (await button.boundingBox())!;
  await button.hover();
  await expect.poll(async () => (await phone.boundingBox())!.width / initialPhone.width).toBeGreaterThan(1.18);
  const enlargedPhone = (await phone.boundingBox())!;
  const hoveredButton = (await button.boundingBox())!;
  expect(Math.abs(enlargedPhone.x + enlargedPhone.width / 2 - initialPhone.x - initialPhone.width / 2)).toBeLessThan(.5);
  expect(Math.abs(enlargedPhone.y + enlargedPhone.height / 2 - initialPhone.y - initialPhone.height / 2)).toBeLessThan(.5);
  expect(Math.abs(hoveredButton.width - initialButton.width)).toBeLessThan(.5);
  await page.mouse.move(5, 5);
  await expect(letter).toHaveCSS('opacity', '1');
  await expect.poll(() => button.locator('.button-letter').first().evaluate((element) => Math.abs(new DOMMatrixReadOnly(getComputedStyle(element).transform).m42))).toBeLessThan(.05);
  await expect.poll(async () => Math.abs((await phone.boundingBox())!.width - initialPhone.width)).toBeLessThan(.1);
  await page.locator('#tools').scrollIntoViewIfNeeded();
  const index = await page.locator('.tool-item').evaluateAll((elements) => elements.findIndex((element) => { const r = element.getBoundingClientRect(); return r.left > 30 && r.right < innerWidth - 30; }));
  const tool = page.locator('.tool-item').nth(index);
  const toolRect = await tool.boundingBox();
  await page.mouse.move(toolRect!.x + toolRect!.width / 2, toolRect!.y + 60);
  await page.waitForTimeout(300);
  const centerDelta = await tool.evaluate((element) => {
    const a = element.querySelector('.tool-object')!.getBoundingClientRect();
    const b = element.querySelector('img')!.getBoundingClientRect();
    return Math.hypot(a.x + a.width / 2 - b.x - b.width / 2, a.y + a.height / 2 - b.y - b.height / 2);
  });
  expect(centerDelta).toBeLessThan(4);
});

test('3D device mockups respond to scroll, with a static reduced-motion variant', async ({ page }) => {
  await page.goto('./progetti/rush-ai/');
  await page.locator('.device-scene').evaluate((element) => window.scrollTo({ top: element.getBoundingClientRect().top + scrollY, behavior: 'instant' }));
  await page.waitForTimeout(100);
  const start = await page.locator('.desktop-object').evaluate((element) => getComputedStyle(element).transform);
  await page.evaluate(() => window.scrollBy({ top: innerHeight * .65, behavior: 'instant' }));
  await expect.poll(() => page.locator('.desktop-object').evaluate((element) => getComputedStyle(element).transform)).not.toBe(start);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.desktop-object')).toHaveCSS('transform', 'none');
  await expect(page.locator('.device-scene-sticky')).toHaveCSS('position', 'relative');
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
