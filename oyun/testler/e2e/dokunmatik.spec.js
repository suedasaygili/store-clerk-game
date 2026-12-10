// Telefonda oynama (Sueda 2026-12-10): telefon tarayıcısında dik tutunca uyarı, dokunuşta kamera kaymaz,
// hayvan ismi ekran klavyesiyle yazılır.
import { test, expect, bakmayiAc } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec } from './yardimci.js';
import { GENISLIK } from '../../src/ayarlar.js';
import { GORUS } from '../../src/tezgah/bakis.js';

const telefon = { viewport: { width: 750, height: 342 }, hasTouch: true, isMobile: true };
test.use(telefon);

test('dik tutulan telefonda "yan çevir" uyarısı görünür, yatayda görünmez', async ({ page }) => {
  await oyunuAc(page);
  await expect(page.locator('#yanCevir')).toBeHidden();
  await page.setViewportSize({ width: 390, height: 664 });
  await expect(page.locator('#yanCevir')).toBeVisible();
  await expect(page.locator('#yanCevir')).toContainText('yan çevir');
});

test('dokunmatik ekranda kaydırma/yakınlaşma kapalı (touch-action: none)', async ({ page }) => {
  await oyunuAc(page);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('canvas')).touchAction)).toBe('none');
});

test('pencerede kenarda parmak kaydırınca kamera yana kaymaz (bakma yalnız fareyle)', async ({ page }) => {
  await oyunuAc(page);
  await bakmayiAc(page);
  const y = GORUS.y + GORUS.h / 2;
  const a = await oyunNoktasi(page, { x: GENISLIK - 40, y });
  const b = await oyunNoktasi(page, { x: GENISLIK - 2, y });
  const cdp = await page.context().newCDPSession(page);
  const dokun = (type, n) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: n ? [{ x: n.x, y: n.y }] : [] });
  await dokun('touchStart', a);
  await dokun('touchMove', b);
  await dokun('touchEnd');
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').cameras.main.scrollX)).toBe(0);
});

test('hayvan ismi: isim kutusuna dokununca ekran klavyesi açılır (gizli yazı kutusu), yazılan isim karta gelir', async ({ page }) => {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  await oyunuAc(page, '/?ekran=sahiplen');
  await sahneyeGec(page, 'Tezgah');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.sahiplenme?.gorunur);
  const k = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').sahiplenme.adKutusu);
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.touchscreen.tap(p.x, p.y);
  await expect(page.locator('#petAdi')).toBeFocused();
  await page.keyboard.insertText('Pamuk'); // ekran klavyesi gibi: yalnız input olayı, keydown yok
  const ad = () => page.evaluate(() => window.__oyun.scene.getScene('Tezgah').sahiplenme.ad);
  expect(await ad()).toBe('Pamuk');
  await page.keyboard.press('Backspace'); // hem keydown hem input olur: tek harf silinmeli
  expect(await ad()).toBe('Pamu');
  expect(hatalar).toEqual([]);
});
