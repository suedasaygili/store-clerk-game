// Çekiç (Büyülü kalkan): çekici al, göçüğün kenarındaki noktaya basılı tut, güç yeşil bantta bırak.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, durum, sahneyeGec, dugmeyeTikla } from './yardimci.js';

const sahne = (page, a) => page.evaluate((x) => window.__oyun.scene.getScene('Cekic')[x], a);
const orta = (k) => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 });
async function tikla(page, nokta) {
  const p = await oyunNoktasi(page, nokta);
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(40);
}
const kutuya = async (page, ad) => tikla(page, orta(await sahne(page, ad)));
/** i. noktaya basılı tut; güç en az `esik` olunca bırak (esik 0: hemen bırak). */
async function vur(page, i, esik) {
  const k = orta((await sahne(page, 'noktaKutulari'))[i]);
  const p = await oyunNoktasi(page, k);
  await page.mouse.move(p.x, p.y);
  await page.mouse.down();
  if (esik > 0) await page.waitForFunction((e) => window.__oyun.scene.getScene('Cekic').guc >= e, esik, { polling: 'raf' });
  await page.mouse.up();
  await page.waitForTimeout(40);
}
async function ac(page) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await oyunuAc(page, '/?ekran=cekic');
  await sahneyeGec(page, 'Cekic');
  await page.waitForTimeout(100);
  return hatalar;
}

test('kısayol kalkanla açılır: 6 nokta, adım 2/3, İleri kapalı, konsol temiz', async ({ page }) => {
  const hatalar = await ac(page);
  const d = await durum(page);
  expect(d.esya.id).toBe('buyulu-kalkan');
  expect(d.cekic).toEqual({ duzelenler: [] });
  expect(await sahne(page, 'adimDurumlari')).toEqual(['bitti', 'etkin', 'bekliyor']);
  expect(await sahne(page, 'noktaKutulari')).toHaveLength(6);
  expect(await sahne(page, 'ileriAcik')).toBe(false);
  expect(hatalar).toEqual([]);
});

test('çekiç elde değilken noktaya basmak bir şey yapmaz, ileti yönlendirir', async ({ page }) => {
  await ac(page);
  await vur(page, 0, 0);
  expect((await durum(page)).cekic.duzelenler).toEqual([]);
  expect(await sahne(page, 'ileti')).toBe('Önce çekici al');
});

test('hafif vuruş düzeltmez; bantta düzeltir; sert vuruş çekiç izi bırakır', async ({ page }) => {
  await ac(page);
  await kutuya(page, 'cekicKutusu');
  expect(await sahne(page, 'eldeki')).toBe('cekic');
  await vur(page, 0, 0);
  expect((await durum(page)).cekic.duzelenler).toEqual([]);
  expect(await sahne(page, 'ileti')).toBe('Hafif kaldı, biraz daha uzun tut');
  await vur(page, 0, 0.5);
  expect((await durum(page)).cekic.duzelenler).toEqual([0]);
  expect(await page.evaluate(() => window.__ses.calinanlar.filter((a) => a === 'cekic').length)).toBe(2); // her vuruşta çekiç sesi (Oturum 34)
  expect((await durum(page)).hasarlar).toEqual([]);
  await vur(page, 1, 0.85);
  const d = await durum(page);
  expect(d.cekic.duzelenler).toEqual([0, 1]);
  expect(d.hasarlar).toEqual([{ tur: 'cekic-izi' }]);
  expect(await page.evaluate(() => window.__ses.calinanlar.filter((a) => a === 'tok').length)).toBe(1); // kalıcı iz: tok "tak" (2026-12-15)
  expect(await sahne(page, 'ileti')).toBe('Fazla sert vurdun, göçük düzeldi ama iz kaldı');
});

test('altı nokta düzelince İleri hazır tepsisine götürür', async ({ page }) => {
  await ac(page);
  await kutuya(page, 'cekicKutusu');
  for (let i = 0; i < 6; i++) await vur(page, i, 0.5);
  expect((await durum(page)).cekic.duzelenler).toHaveLength(6);
  expect(await sahne(page, 'ileriAcik')).toBe(true);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Cekic').dugmeler.ileri.yazi.text)).toBe('Hazır tepsisine ›');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Tezgah');
  expect((await durum(page)).gelen.hazir).toBe(true);
});

test('çekiç eldeyken keçeye tıklamak bırakır; ekrana yeniden girince durum korunur', async ({ page }) => {
  const hatalar = await ac(page);
  await kutuya(page, 'cekicKutusu');
  await vur(page, 2, 0.5);
  await tikla(page, { x: 640, y: 580 });
  expect(await sahne(page, 'eldeki')).toBe('bos');
  await page.evaluate(() => window.__oyun.scene.getScene('Cekic').scene.restart());
  await sahneyeGec(page, 'Cekic');
  await page.waitForTimeout(150);
  expect((await durum(page)).cekic.duzelenler).toEqual([2]);
  expect(hatalar).toEqual([]);
});

test('Teslim: düzelmiş kalkan, mutlu söz; çekiç izi varsa müşteri fark eder', async ({ page }) => {
  const hatalar = await ac(page);
  await page.evaluate(() => window.__oyun.scene.getScene('Cekic').scene.start('Teslim'));
  await sahneyeGec(page, 'Teslim');
  await page.waitForTimeout(100);
  const t = (a) => page.evaluate((x) => window.__oyun.scene.getScene('Teslim')[x], a);
  expect(await t('balonYazisi')).toContain('Dümdüz olmuş. Gelsin ejderha!'); // başta müşterinin tonu olabilir
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ Göçük düzeldi', '✓ Kalkan yine yuvarlak', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  expect(await page.evaluate(() => window.__oyun.textures.exists('teslim-cekic-zemin'))).toBe(true);
  await page.evaluate(() => {
    const o = window.__oyun;
    o.registry.set('durum', { ...o.registry.get('durum'), hasarlar: [{ tur: 'cekic-izi' }] });
    o.scene.getScene('Teslim').scene.restart();
  });
  await page.waitForTimeout(150);
  expect(await t('balonYazisi')).toContain('Kalkanda çekiç izleri var.');
  expect(hatalar).toEqual([]);
});
