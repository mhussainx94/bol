import { test, expect } from '@playwright/test';

// Network files (fonts, MediaPipe) may be unreachable in CI; ignore those errors only.
const NETWORK_NOISE = /fonts\.g|jsdelivr|googleapis|Failed to load resource|ERR_/;

test('page loads without script errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !NETWORK_NOISE.test(m.text())) errors.push(m.text()); });
  await page.goto('/');
  await expect(page.locator('.card').first()).toBeVisible();
  await expect(page.locator('.tab')).toHaveCount(6);
  expect(errors).toEqual([]);
});

test('every phrase has a unique id', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(async () => {
    const m = await import('./js/vocab.js');
    const ids = m.CATEGORIES.flatMap((c) => c.items.map((i) => i.id));
    return { total: ids.length, unique: new Set(ids).size, yes: !!m.YES, no: !!m.NO };
  });
  expect(result.unique).toBe(result.total);
  expect(result.yes && result.no).toBe(true);
});

test('tapping a card adds it to the message bar', async ({ page }) => {
  await page.goto('/');
  await page.locator('.tab[data-cat="needs"]').click();
  await page.locator('.card[data-id="i-need-water"]').click();
  await expect(page.locator('#msg .chip')).toHaveCount(1);
  await expect(page.locator('#msg')).toContainText('I need water');
  await page.locator('#t-del').click();
  await expect(page.locator('#msg .chip')).toHaveCount(0);
});

test('automatic scanning: Space chooses a card', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { window.bol.S.mode = 'auto'; window.bol.S.scanMs = 700; });
  await page.locator('#board').focus();
  await page.keyboard.press('Space');                        // turns scanning on
  await expect(page.locator('#b-scan')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#grid .card.sr').first()).toBeVisible({ timeout: 6000 });
  await page.keyboard.press('Space');                        // enters the row of cards
  await expect(page.locator('#grid .card.si')).toHaveCount(1);
  await page.keyboard.press('Space');                        // chooses the ringed card
  await expect(page.locator('#msg .chip')).toHaveCount(1);
});

test('Yes/No mode answers from the keyboard and closes', async ({ page }) => {
  await page.goto('/');
  await page.locator('#b-yesno').click();
  await expect(page.locator('#yesno')).toBeVisible();
  await page.keyboard.press('y');
  await expect(page.locator('#yn-log li')).toHaveCount(1);
  await expect(page.locator('#yn-log li').first()).toContainText('Yes');
  await page.keyboard.press('Enter');                        // second switch = no
  await expect(page.locator('#yn-log li').first()).toContainText('No');
  await page.keyboard.press('Escape');
  await expect(page.locator('#yesno')).toBeHidden();
});

test('one-gesture Yes/No: one press is yes, two quick presses are no', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { window.bol.S.second = 'none'; window.bol.S.doubleMs = 800; });
  await page.locator('#b-yesno').click();
  await page.keyboard.press('Space');
  await expect(page.locator('#yn-pending')).toBeVisible();
  await expect(page.locator('#yn-log li').first()).toContainText('Yes', { timeout: 3000 });
  await page.keyboard.press('Space');
  await page.keyboard.press('Space');
  await expect(page.locator('#yn-log li').first()).toContainText('No');
  await expect(page.locator('#yn-log li')).toHaveCount(2);
});

test('Most used learns from what the person chooses', async ({ page }) => {
  await page.goto('/');
  await page.locator('.tab[data-cat="people"]').click();
  for (let k = 0; k < 3; k++) await page.locator('.card[data-id="call-my-father"]').click();
  await page.locator('.tab[data-cat="most"]').click();
  await expect(page.locator('#grid .card').first()).toHaveAttribute('data-id', 'call-my-father');
  await expect(page.locator('#grid .card')).toHaveCount(8);
});

test('night colours and settings are remembered after reload', async ({ page }) => {
  await page.goto('/');
  await page.locator('#b-set').click();
  await page.locator('#s-theme').selectOption('night');
  await page.locator('#s-label').selectOption('english');
  await page.locator('#s-close').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'night');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'night');
  await page.locator('.tab[data-cat="needs"]').click();
  await expect(page.locator('.card[data-id="i-need-water"] .en')).toHaveText('I need water');
});

test('gesture detector: hold, cooldown and re-arm', async ({ page }) => {
  await page.goto('/');
  const fired = await page.evaluate(async () => {
    const face = await import('./js/face.js');
    const hits = [];
    face.configure(() => ({ active: ['brows', 'mouth'], thr: { brows: 0.4, mouth: 0.3 }, hold: { brows: 200, mouth: 200 } }));
    face.on('gesture', (g) => hits.push(g));
    const s = (brows, mouth) => ({ brows, mouth, blink: 0 });
    face.detect(s(0.6, 0), 10000);   // rises
    face.detect(s(0.6, 0), 10100);   // held 100 ms: too short
    face.detect(s(0.6, 0), 10250);   // held 250 ms: fires brows
    face.detect(s(0.6, 0), 10900);   // still raised: must not fire again
    face.detect(s(0.1, 0), 11000);   // drops: re-arms
    face.detect(s(0.6, 0.5), 11100); // both rise together
    face.detect(s(0.6, 0.5), 11400); // one movement gives one press only
    face.detect(s(0.6, 0.5), 12000);
    return hits;
  });
  expect(fired).toEqual(['brows', 'brows']);
});

test('no sideways scrolling on a phone-sized screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('works offline after the first visit', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('.card').first()).toBeVisible();
  await context.setOffline(false);
});

test('every phrase has a line icon and opens in light colours', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  const missing = await page.evaluate(async () => {
    const v = await import('./js/vocab.js');
    const { ICONS } = await import('./js/icons.js');
    return v.CATEGORIES.flatMap((c) => c.items).filter((i) => !ICONS[i.id]).map((i) => i.id);
  });
  expect(missing).toEqual([]);
  await expect(page.locator('#grid .card .em svg').first()).toBeVisible();
});

test('step mode: one option at a time, eyebrows move, mouth chooses, nothing moves by itself', async ({ page }) => {
  await page.goto('/');
  await page.locator('#board').focus();
  await page.keyboard.press('Space');                          // turns on, on the first card
  await expect(page.locator('.si')).toHaveCount(1);
  await expect(page.locator('.sr')).toHaveCount(0);            // never a whole row
  const first = await page.locator('#grid .card').nth(0).getAttribute('data-id');
  await expect(page.locator('.si')).toHaveAttribute('data-id', first);
  await page.waitForTimeout(2000);                             // no timer
  await expect(page.locator('.si')).toHaveAttribute('data-id', first);
  await page.keyboard.press('Space');                          // next card
  await page.keyboard.press('Space');                          // next card
  const third = await page.locator('#grid .card').nth(2).getAttribute('data-id');
  await expect(page.locator('.si')).toHaveAttribute('data-id', third);
  await page.keyboard.press('Enter');                          // choose it
  await expect(page.locator('#msg .chip')).toHaveCount(1);
  await expect(page.locator('#msg .chip')).toHaveCount(1);
  await expect(page.locator('.si')).toHaveAttribute('data-id', first);  // back to the first card
});
