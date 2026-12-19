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
