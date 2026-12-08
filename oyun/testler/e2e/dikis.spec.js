// Dikiş (Büyülü pelerin): iğneye iplik geçir, yırtığın iki yanındaki deliklere zikzak sırayla dik.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, durum, sahneyeGec, dugmeyeTikla } from './yardimci.js';
import { ALAN } from '../../src/ayarlar.js';
import { YAKA } from '../../src/aletler/dikis/dikisCiz.js';
import { PIKSEL } from '../../src/aletler/incele/kureCiz.js';

const sahne = (page, a) => page.evaluate((x) => window.__oyun.scene.getScene('Dikis')[x], a);
const orta = (k) => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 });
async function tikla(page, nokta) {
  const p = await oyunNoktasi(page, nokta);
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(40);
}
const kutuya = async (page, ad) => tikla(page, orta(await sahne(page, ad)));
const delige = async (page, i) => tikla(page, orta((await sahne(page, 'delikKutulari'))[i]));
async function ac(page) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await oyunuAc(page, '/?ekran=dikis');
  await sahneyeGec(page, 'Dikis');
  await page.waitForTimeout(100);
  return hatalar;
}
async function iplikGecir(page) {
  await kutuya(page, 'igneKutusu');
  await kutuya(page, 'makaraKutusu');
}

test('kısayol pelerinle açılır: iplik yok, adım 2/3, 10 delik, İleri kapalı, konsol temiz', async ({ page }) => {
  const hatalar = await ac(page);
  const d = await durum(page);
  expect(d.esya.id).toBe('buyulu-pelerin');
  expect(d.dikis).toEqual({ iplik: false, dikilenler: [] });
  expect(await sahne(page, 'adimDurumlari')).toEqual(['bitti', 'etkin', 'bekliyor']);
  expect(await sahne(page, 'ileriAcik')).toBe(false);
  expect(await sahne(page, 'delikKutulari')).toHaveLength(10);
  expect(hatalar).toEqual([]);
});

test('iğne elde değilken ya da ipliksizken delik dikilmez, ileti yönlendirir', async ({ page }) => {
  await ac(page);
  await delige(page, 0);
  expect((await durum(page)).dikis.dikilenler).toEqual([]);
  expect(await sahne(page, 'ileti')).toBe('Önce iğneyi al');
  await kutuya(page, 'igneKutusu');
  expect(await sahne(page, 'eldeki')).toBe('igne');
  await delige(page, 0);
  expect((await durum(page)).dikis.dikilenler).toEqual([]);
  expect(await sahne(page, 'ileti')).toBe('Önce iğneye iplik geçir');
});

test('iplik geçir, zikzak dik: iz yok, İleri hazır tepsisine götürür', async ({ page }) => {
  await ac(page);
  await iplikGecir(page);
  expect((await durum(page)).dikis.iplik).toBe(true);
  expect(await sahne(page, 'eldeki')).toBe('igne'); // iğne elde kalır
  for (let i = 0; i < 10; i++) await delige(page, i);
  const d = await durum(page);
  expect(d.dikis.dikilenler).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  expect(d.hasarlar).toEqual([]);
  expect(await sahne(page, 'ileriAcik')).toBe(true);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Dikis').dugmeler.ileri.yazi.text)).toBe('Hazır tepsisine ›');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Tezgah');
  expect((await durum(page)).gelen.hazir).toBe(true);
});

test('aynı tarafa dikmek yönlendirir; delik atlamak gevşek iz bırakır, sıra oradan sürer', async ({ page }) => {
  await ac(page);
  await iplikGecir(page);
  await delige(page, 0);
  await delige(page, 2);
  expect((await durum(page)).dikis.dikilenler).toEqual([0]);
  expect(await sahne(page, 'ileti')).toBe('Dikiş karşı tarafa, bir aşağıya geçmeli');
  await delige(page, 3);
  const d = await durum(page);
  expect(d.dikis.dikilenler).toEqual([0, 3]);
  expect(d.hasarlar).toEqual([{ tur: 'gevsek' }]);
  expect(await sahne(page, 'ileti')).toBe('Bir delik atlandı: dikiş gevşek kaldı');
  for (const i of [4, 5, 6, 7, 8, 9]) await delige(page, i);
  expect(await sahne(page, 'ileriAcik')).toBe(true);
  expect((await durum(page)).hasarlar).toEqual([{ tur: 'gevsek' }]);
});

test('iğne eldeyken keçeye tıklamak iğneyi oraya bırakır', async ({ page }) => {
  await ac(page);
  await kutuya(page, 'igneKutusu');
  await tikla(page, { x: 640, y: 560 });
  expect(await sahne(page, 'eldeki')).toBe('bos');
  const k = await sahne(page, 'igneKutusu');
  expect(Math.abs(k.x + k.w / 2 - 640)).toBeLessThan(2);
});

test('Teslim: dikilmiş pelerin, mutlu söz ve iki satır; gevşekse müşteri fark eder', async ({ page }) => {
  const hatalar = await ac(page);
  await page.evaluate(() => window.__oyun.scene.getScene('Dikis').scene.start('Teslim'));
  await sahneyeGec(page, 'Teslim');
  await page.waitForTimeout(100);
  const t = (a) => page.evaluate((x) => window.__oyun.scene.getScene('Teslim')[x], a);
  expect(await t('balonYazisi')).toContain('Dikiş izi bile görünmüyor… ben de görünmüyorum!'); // başta müşterinin tonu olabilir
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ İğneye iplik geçti', '✓ Yırtık zikzak dikildi', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  expect(await page.evaluate(() => window.__oyun.textures.exists('teslim-dikis-ust'))).toBe(true);
  await page.evaluate(() => {
    const o = window.__oyun;
    o.registry.set('durum', { ...o.registry.get('durum'), hasarlar: [{ tur: 'gevsek' }] });
    o.scene.getScene('Teslim').scene.restart();
  });
  await page.waitForTimeout(150);
  expect(await t('balonYazisi')).toContain('Dikişlerden biri gevşek duruyor.');
  expect(hatalar).toEqual([]);
});

test('ekrandan çıkıp yeniden girince dikişler korunur, konsol temiz', async ({ page }) => {
  const hatalar = await ac(page);
  await iplikGecir(page);
  await delige(page, 0);
  await delige(page, 1);
  await page.evaluate(() => window.__oyun.scene.getScene('Dikis').scene.restart());
  await sahneyeGec(page, 'Dikis');
  await page.waitForTimeout(200);
  expect((await durum(page)).dikis).toEqual({ iplik: true, dikilenler: [0, 1] });
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Dikis').durumYazisi.text)).toBe('İplik: geçti\nDikiş: 1/9');
  expect(hatalar).toEqual([]);
});

// Sueda (Oturum 13 incelemesi): Teslim'de pelerinin yakası konuşma balonunun altında kalıyordu.
test('Teslim: pelerinin yakası balonun altında kalmaz, mor astarı görünür', async ({ page }) => {
  await ac(page);
  await page.evaluate(() => window.__oyun.scene.getScene('Dikis').scene.start('Teslim'));
  await sahneyeGec(page, 'Teslim');
  await page.waitForTimeout(150);
  const { balon, asagi } = await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Teslim');
    return { balon: s.balonKutusu, asagi: s.pelerinAsagi ?? 0 };
  });
  const yakaUstu = ALAN.y + (YAKA.y + asagi) * PIKSEL;
  expect(yakaUstu).toBeGreaterThan(balon.y + balon.h + 16); // balon kuyruğunun ucundan aşağıda
  // Yakanın astarı (toka dışında, sol yarıda bir piksel) balonun değil astarın renginde
  const renk = await page.evaluate(([x, y]) => new Promise((coz) => {
    window.__oyun.renderer.snapshotPixel(x, y, (c) => coz([c.r, c.g, c.b]));
  }), [ALAN.x + (YAKA.x + 4) * PIKSEL + 2, ALAN.y + (YAKA.y + 2 + asagi) * PIKSEL + 2]);
  expect(renk).toEqual([0x6a, 0x2a, 0x5a]);
});
