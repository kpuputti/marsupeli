export function trackErrors(page) {
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

export async function open(page, { fresh = true } = {}) {
  await page.goto('./?debug');
  await page.waitForFunction(() => window.__marsu?.ready);
  if (fresh) await page.evaluate(() => { __marsu.reset(); __marsu.goto('select'); });
}

// Tap "Aloita" on the mission intro, then "Selvä!" on any "new friend" cards.
export async function startFromIntro(page) {
  await page.getByText('Aloita ▸').click();
  for (let i = 0; i < 4; i++) {
    const ok = page.locator('.friend [data-ok]');
    await page.waitForFunction(() => document.querySelector('.friend') || window.__marsu.app.screen === 'play');
    if (!(await ok.count())) break;
    await ok.click();
  }
}
