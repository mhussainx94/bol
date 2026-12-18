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
  await expect(page.locator('.si')).toHaveAttribute('data-id', third);  // stays on the chosen card
  await expect(page.locator('.si')).toHaveClass(/chosen/);              // and flashes
});

test('step mode: two mouth gestures 500 ms apart choose only once', async ({ page }) => {
  await page.goto('/');
  await page.locator('#board').focus();
  await page.keyboard.press('Space');                          // turns on, on the first card
  await expect(page.locator('.si')).toHaveCount(1);
  const mouth = (t0) => page.evaluate((t0) => {
    const s = (mouth) => ({ brows: 0, mouth, blink: 0 });
    const f = window.bol.face;
    f.detect(s(0.5), t0); f.detect(s(0.5), t0 + 250); f.detect(s(0), t0 + 300);
  }, t0);
  await mouth(100000);
  await page.waitForTimeout(500);
  await mouth(100500);
  await page.waitForTimeout(300);
  await expect(page.locator('#msg .chip')).toHaveCount(1);
});

test('field data: rest noise, mouth lifting brows, and calibration', async ({ page }) => {
  await page.goto('/');
  const r = await page.evaluate(async () => {
    const face = await import('./js/face.js');
    const cfg = { active: ['brows', 'mouth'], thr: { brows: 0.4, mouth: 0.3 }, hold: { brows: 200, mouth: 200 }, priority: 'mouth' };
    face.configure(() => cfg);
    let hits = [];
    face.on('gesture', (g) => hits.push(g));
    const s = (brows, mouth) => ({ brows, mouth, blink: 0 });
    const out = {};
    // (a) resting brows noise 0.19–0.30 for 3 s
    let t = 20000;
    for (let i = 0; i < 100; i++) face.detect(s(0.19 + ((i * 7) % 12) / 100, 0.02), (t += 30));
    out.a = hits; hits = [];
    // (b) brows 0.25 while the mouth opens to 0.45 (brows briefly 0.42 on the way)
    t = 30000;
    for (const m of [0.05, 0.1, 0.2, 0.3, 0.38, 0.45, 0.45, 0.45, 0.45, 0.45, 0.45, 0.45])
      face.detect(s(m >= 0.2 && m <= 0.3 ? 0.42 : 0.25, m), (t += 40));
    for (let i = 0; i < 10; i++) face.detect(s(0.2, 0.02), (t += 40));
    out.b = hits; hits = [];
    // (c) brows alone 0.55 held 300 ms
    t = 40000;
    for (let i = 0; i <= 10; i++) face.detect(s(0.55, 0.02), (t += 30));
    out.c = hits;
    // (d) calibration math
    out.d = face.thresholdFrom(0.24, 0.30, 0.58);
    out.small = face.thresholdFrom(0.24, 0.30, 0.35);
    return out;
  });
  expect(r.a).toEqual([]);
  expect(r.b).toEqual(['mouth']);
  expect(r.c).toEqual(['brows']);
  expect(r.d).toBeGreaterThanOrEqual(0.38);
  expect(r.small).toBeNull();
});

// Step mode helper: turn on, then press Space until the ring is on the element matching sel.
async function stepTo(page, sel) {
  await page.goto('/');
  await page.locator('#board').focus();
  await page.keyboard.press('Space');
  for (let i = 0; i < 80 && !(await page.locator(`${sel}.si`).count()); i++) await page.keyboard.press('Space');
  await expect(page.locator(`${sel}.si`)).toHaveCount(1);
}

test('step mode: choosing the open tab keeps the page and wraps to card 1', async ({ page }) => {
  await stepTo(page, '.tab[data-cat="most"]');
  await expect(page.locator('.tab[data-cat="most"] .here')).toBeVisible();
  const ids = () => page.locator('#grid .card').evaluateAll((cs) => cs.map((c) => c.dataset.id));
  const before = await ids();
  const node = await page.evaluate(() => { window.__first = document.querySelector('#grid .card'); return true; });
  await page.keyboard.press('Enter');
  expect(await ids()).toEqual(before);
  expect(await page.evaluate(() => window.__first === document.querySelector('#grid .card'))).toBe(node); // not re-rendered
  await expect(page.locator('.si')).toHaveAttribute('data-id', before[0]);
  await expect(page.locator('#msg .chip')).toHaveCount(0);
  await expect(page.locator('#hint')).toHaveText('Back to the first card');
});

test('step mode: a double eyebrow raise moves back one step', async ({ page }) => {
  await stepTo(page, '#grid .card:nth-child(3)');
  const brows = (t0) => page.evaluate((t0) => {
    const s = (brows) => ({ brows, mouth: 0, blink: 0 });
    const f = window.bol.face;
    f.detect(s(0.6), t0); f.detect(s(0.6), t0 + 250); f.detect(s(0), t0 + 300);
  }, t0);
  await brows(200000);
  await page.waitForTimeout(400);
  await brows(200400);
  await page.waitForTimeout(500);
  const second = await page.locator('#grid .card').nth(1).getAttribute('data-id');
  await expect(page.locator('.si')).toHaveAttribute('data-id', second);
});

test('step mode: Shift+Space moves back one step', async ({ page }) => {
  await stepTo(page, '#grid .card:nth-child(3)');
  await page.keyboard.press('Shift+Space');
  const second = await page.locator('#grid .card').nth(1).getAttribute('data-id');
  await expect(page.locator('.si')).toHaveAttribute('data-id', second);
});
