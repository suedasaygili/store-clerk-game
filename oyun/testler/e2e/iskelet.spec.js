import { test, expect } from '@playwright/test';

test('oyun açılır, konsolda hata yok', async ({ page }) => {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await page.goto('/');
  await page.waitForFunction(() => window.__oyun?.isBooted === true);
  expect(hatalar).toEqual([]);
});

test('oyun 1320×640 ölçüsünde ve piksel sanat ayarı açık', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.__oyun?.isBooted === true);
  const bilgi = await page.evaluate(() => ({
    w: window.__oyun.config.width,
    h: window.__oyun.config.height,
    piksel: window.__oyun.config.antialias === false,
  }));
  expect(bilgi).toEqual({ w: 1320, h: 640, piksel: true });
});

test('yazı tipleri oyun başlamadan yüklenmiş', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.__oyun?.isBooted === true);
  // document.fonts.check tanımsız yazı tipinde de true döner; bu yüzden yüklenmiş yüzlere bakıyoruz.
  const yuklu = await page.evaluate(() => {
    const yuklendi = (ad) => [...document.fonts].some((f) => f.family.replace(/"/g, '') === ad && f.status === 'loaded');
    return { sayi: yuklendi('Press Start 2P'), yazi: yuklendi('Pixelify Sans') };
  });
  expect(yuklu).toEqual({ sayi: true, yazi: true });
});

test('canvas küçük pencerede oranını korur', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 600 });
  await page.goto('/');
  await page.waitForFunction(() => window.__oyun?.isBooted === true);
  const kutu = await page.locator('canvas').boundingBox();
  expect(kutu.width).toBeLessThanOrEqual(1024);
  expect(kutu.height).toBeLessThanOrEqual(600);
  expect(kutu.width / kutu.height).toBeCloseTo(1320 / 640, 1);
});
