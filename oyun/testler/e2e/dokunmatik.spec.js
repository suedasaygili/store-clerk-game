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

// İncele büyüteci fareyle "gezdirilir" (basmadan); parmak basmadan gezemez. Dokunmatikte iki düğme: Büyüteç / Çevir.
async function parmakla(page) {
  const cdp = await page.context().newCDPSession(page);
  const dokun = (type, n) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: n ? [{ x: n.x, y: n.y }] : [] });
  return {
    async surukle(oyunNoktalari) {
      const n = [];
      for (const o of oyunNoktalari) n.push(await oyunNoktasi(page, o));
      await dokun('touchStart', n[0]);
      for (const x of n.slice(1)) await dokun('touchMove', x);
      await dokun('touchEnd');
      await page.waitForTimeout(60);
    },
    async dokun(o) { await this.surukle([o]); },
  };
}
const incele = (page, a) => page.evaluate((x) => window.__oyun.scene.getScene('Incele')[x], a);
const bulunanlar = (page) => page.evaluate(() => window.__oyun.registry.get('durum').bulunanlar);

test('İncele dokunmatik: Büyüteç kipinde parmak gezdirince büyüteç parmağın üstünde arar, kusur bulunur; küre dönmez', async ({ page }) => {
  await oyunuAc(page, '/?ekran=incele');
  await sahneyeGec(page, 'Incele');
  expect(await incele(page, 'dokunmaKipi')).toBe('ara');
  const { ALAN } = await import('../../src/ayarlar.js');
  const { KRISTAL_KURE } = await import('../../src/veri/esyalar.js');
  const { kusurKonumu } = await import('../../src/mekanik/dondurme.js');
  const k = kusurKonumu(KRISTAL_KURE.kusurlar[0], 0, KRISTAL_KURE.kure);
  const ofset = await incele(page, 'dokunmaOfseti');
  expect(ofset).toBeGreaterThanOrEqual(80); // parmak merceği örtmesin
  const hedef = { x: ALAN.x + k.x, y: ALAN.y + k.y + ofset };
  await (await parmakla(page)).surukle([{ x: hedef.x - 60, y: hedef.y }, { x: hedef.x - 30, y: hedef.y }, hedef]);
  expect(await bulunanlar(page)).toContain(KRISTAL_KURE.kusurlar[0].id);
  expect(await incele(page, 'aci')).toBe(0);
});

test('İncele dokunmatik: Çevir düğmesiyle küreyi parmakla çevirmek arama yapmaz; Büyüteç düğmesi geri getirir', async ({ page }) => {
  await oyunuAc(page, '/?ekran=incele');
  await sahneyeGec(page, 'Incele');
  const parmak = await parmakla(page);
  const kip = await incele(page, 'kipDugmeleri');
  const orta = (b) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
  await parmak.dokun(orta(kip.cevir));
  expect(await incele(page, 'dokunmaKipi')).toBe('cevir');
  const { ALAN } = await import('../../src/ayarlar.js');
  const { KRISTAL_KURE } = await import('../../src/veri/esyalar.js');
  const { kure } = KRISTAL_KURE;
  const y = ALAN.y + kure.y;
  await parmak.surukle([0, 1, 2, 3, 4, 5].map((i) => ({ x: ALAN.x + kure.x - 100 + i * 30, y })));
  expect(await incele(page, 'aci')).not.toBe(0);
  expect(await bulunanlar(page)).toEqual([]);
  await parmak.dokun(orta(kip.ara));
  expect(await incele(page, 'dokunmaKipi')).toBe('ara');
});
