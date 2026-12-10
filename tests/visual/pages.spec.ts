import { expect, test, type Page } from '@playwright/test';

const pages = [
  { path: '/', name: 'homepage-fr' },
  { path: '/en/', name: 'homepage-en' },
  { path: '/missing-page', name: 'missing-page-fr' },
  { path: '/blog/ai-assisted-software-engineering', name: 'blog-post-fr' },
  { path: '/blog/inexistant', name: 'blog-not-found-fr' },
] as const;

// The design-system DiagramSceneFigure keeps two layout workers alive for
// the page's lifetime, so their script requests never finish and
// `networkidle` never fires on pages that mount a diagram. Wait for page
// readiness instead: load, visible footer, no loading text, and — when the
// page contains a diagram figure — the rendered figure itself.
const DIAGRAM_FIGURE = 'figure.st-diagramSceneFigure';

async function waitForPageReady(page: Page) {
  await page.waitForLoadState('load');
  await page.locator('footer').waitFor({ state: 'visible' });
  await expect(page.getByText(/Chargement|Loading/)).toHaveCount(0);

  const figures = page.locator(DIAGRAM_FIGURE);
  if ((await figures.count()) > 0) {
    const figure = figures.first();
    await figure.waitFor({ state: 'visible' });
    await expect.poll(async () => figure.getAttribute('data-scene-layout-pending')).toBeNull();
    await expect(figure.locator('[data-scene-occurrence]').first()).toBeVisible();
  }
}

async function stabilizeVisualEnvironment(page: Page) {
  await page.addStyleTag({
    content: `
      html,
      body {
        font-family: "Noto Sans", Arial, sans-serif !important;
      }
    `,
  });
}

test.describe('visual pages', () => {
  for (const pageCase of pages) {
    test(pageCase.name, async ({ page }) => {
      await page.goto(pageCase.path);
      await waitForPageReady(page);
      await stabilizeVisualEnvironment(page);
      const figures = page.locator(DIAGRAM_FIGURE);
      const mask = (await figures.count()) > 0 ? [figures.first()] : [];
      await expect(page).toHaveScreenshot(`${pageCase.name}.png`, { mask });
    });
  }
});

test('homepage does not use flicker-prone hero motion', async ({ page }) => {
  await page.goto('/');
  await waitForPageReady(page);

  await expect(page.locator('section').first().locator('.animate-fade-in')).toHaveCount(0);
  await expect(page.locator('section').first().locator('.animate-bounce')).toHaveCount(0);
});

test('global missing page uses the site shell', async ({ page }) => {
  await page.goto('/missing-page');
  await waitForPageReady(page);

  await expect(page.getByRole('banner').getByRole('navigation', { name: 'Navigation principale' })).toBeVisible();
  await expect(page.getByText('Page introuvable')).toBeVisible();
  await expect(page.getByRole('button', { name: /Retour/ })).toBeVisible();
});

test('blog not found offers a centered return action', async ({ page }) => {
  await page.goto('/blog/inexistant');
  await waitForPageReady(page);

  await expect(page.getByText('Article introuvable')).toBeVisible();
  await expect(page.getByRole('button', { name: /Retour/ })).toBeVisible();

  const box = await page.locator('.st-empty-state').boundingBox();
  const viewport = page.viewportSize();
  if (!box || !viewport) {
    throw new Error('Missing empty-state geometry');
  }

  expect(Math.abs((box.x + box.width / 2) - viewport.width / 2)).toBeLessThan(8);
});

for (const pageCase of [
  { path: '/missing-page', action: /Retour à l'accueil/, target: 'http://127.0.0.1:8080/' },
  { path: '/blog/inexistant', action: /Retour au blog/, target: 'http://127.0.0.1:8080/#blog' },
] as const) {
  test(`not-found action returns to the site on ${pageCase.path}`, async ({ page }) => {
    await page.goto(pageCase.path);
    await waitForPageReady(page);

    const action = page.getByRole('button', { name: pageCase.action });
    await expect(action).toBeVisible();
    await action.click();
    await expect(page).toHaveURL(pageCase.target);
  });
}

test('homepage sections follow the redesign order', async ({ page }) => {
  await page.goto('/');
  await waitForPageReady(page);
  await expect(page.getByText(/Chargement|Loading/)).toHaveCount(0);

  const ids = await page.locator('main > [id]').evaluateAll((elements) => elements.map((element) => element.id));
  expect(ids).toEqual(['offers', 'cases', 'solutions', 'about', 'blog', 'contact']);

  await expect(page.locator('[data-qa="hero-quicklink"]')).toHaveCount(5);
  for (const id of ['offer-poc', 'offer-mvp', 'offer-architecture']) {
    await expect(page.locator(`#${id}`)).toHaveCount(1);
  }
  await expect(page.locator('#cases h3')).toHaveCount(5);
});

test('hero quicklink scrolls to its target', async ({ page }) => {
  await page.goto('/');
  await waitForPageReady(page);
  await expect(page.getByText(/Chargement|Loading/)).toHaveCount(0);

  await page.locator('[data-qa="hero-quicklink"]').nth(1).click();
  await expect(page).toHaveURL(/#offer-mvp$/);
  await expect
    .poll(async () => page.locator('#offer-mvp').evaluate((element) => Math.round(element.getBoundingClientRect().top)))
    .toBeLessThan(120);
});

test('solution links reach the related case card', async ({ page }) => {
  await page.goto('/');
  await waitForPageReady(page);
  await expect(page.getByText(/Chargement|Loading/)).toHaveCount(0);

  const h2a = page.locator('#solution-h2a');
  await h2a.getByRole('button', { name: 'Détails' }).click();
  await h2a.locator('a[href="#case-sdlc-security"]').click();
  await expect(page).toHaveURL(/#case-sdlc-security$/);
  await expect(page.locator('#case-sdlc-security')).toBeInViewport();
});

test('language switch keeps the route and switches content', async ({ page }) => {
  await page.goto('/');
  await waitForPageReady(page);

  await page.getByRole('banner').getByRole('button', { name: /FR/ }).click();
  await page.getByRole('menuitem', { name: 'EN' }).click();
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.getByRole('heading', { name: 'Offers', level: 2 })).toBeVisible();
});

test('blog post renders markdown with design-system components only', async ({ page }) => {
  await page.goto('/blog/ai-assisted-software-engineering');
  await waitForPageReady(page);

  const article = page.locator('article');
  await expect(article.locator('table')).toHaveCount(3);
  await expect(article.locator('img')).toHaveCount(1);
  await expect(article.locator('strong').first()).toBeVisible();
  expect(await article.innerText()).not.toMatch(/\*\*|\]\(/);
});
