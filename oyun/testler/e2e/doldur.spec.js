// Doldur: huniyi şişenin ağzına tak, iksir kabını basılı tutup dök, seviye yeşil bantta bırak (Sueda onayladı).
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, durum, sahneyeGec, dugmeyeTikla } from './yardimci.js';

const sahne = (page, a) => page.evaluate((x) => window.__oyun.scene.getScene('Doldur')[x], a);
const orta = (k) => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 });
const seviye = async (page) => (await durum(page)).doldur.seviye;
async function tikla(page, kutuAdi) {
  const p = await oyunNoktasi(page, orta(await sahne(page, kutuAdi)));
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(40);
}
async function kabaBas(page) {
  const p = await oyunNoktasi(page, orta(await sahne(page, 'kapKutusu')));
  await page.mouse.move(p.x, p.y);
  await page.mouse.down();
}
async function ac(page) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await oyunuAc(page, '/?ekran=doldur');
  await sahneyeGec(page, 'Doldur');
  await page.waitForTimeout(100);
  return hatalar;
}
/** doldur alanını yazıp Doldur'u yeniden açar. */
async function doldurDurumu(page, d) {
  await page.evaluate((x) => {
    const o = window.__oyun;
    const eski = o.registry.get('durum');
    o.registry.set('durum', { ...eski, doldur: { ...eski.doldur, ...x } });
    o.scene.getScene('Doldur').scene.restart();
  }, d);
  await sahneyeGec(page, 'Doldur');
  await page.waitForTimeout(100);
}

test('kısayol şişeyle açılır: yarısı boş, huni masada, adım 5/6, İleri kapalı, konsol temiz', async ({ page }) => {
  const hatalar = await ac(page);
  const d = await durum(page);
  expect(d.esya.id).toBe('iksir-sisesi');
  expect(d.doldur).toEqual({ seviye: 0.5, huni: false });
  expect(await sahne(page, 'adimDurumlari')).toEqual(['bitti', 'bitti', 'bitti', 'bitti', 'etkin', 'bekliyor']);
  expect(await sahne(page, 'ileriAcik')).toBe(false);
  expect(hatalar).toEqual([]);
});

test('huni takılmadan kaba basmak akıtmaz, ileti yönlendirir', async ({ page }) => {
  await ac(page);
  await kabaBas(page);
  await page.waitForTimeout(300);
  await page.mouse.up();
  expect(await seviye(page)).toBe(0.5);
  expect(await sahne(page, 'ileti')).toBe('Önce huniyi şişenin ağzına tak');
});

test('huniyi al, ağza tak; basılı tutunca seviye artar, bırakınca durur', async ({ page }) => {
  await ac(page);
  await tikla(page, 'huniKutusu');
  expect(await sahne(page, 'eldeki')).toBe('huni');
  await tikla(page, 'agizKutusu');
  expect((await durum(page)).doldur.huni).toBe(true);
  expect(await sahne(page, 'eldeki')).toBe('bos');
  await kabaBas(page);
  await expect.poll(() => seviye(page)).toBeGreaterThan(0.55);
  expect(await sahne(page, 'dokuyor')).toBe(true);
  await page.mouse.up();
  expect(await sahne(page, 'dokuyor')).toBe(false);
  const s1 = await seviye(page);
  await page.waitForTimeout(300);
  expect(await seviye(page)).toBe(s1);
});

test('huni eldeyken keçeye tıklamak huniyi oraya bırakır', async ({ page }) => {
  await ac(page);
  await tikla(page, 'huniKutusu');
  const p = await oyunNoktasi(page, { x: 120, y: 560 });
  await page.mouse.click(p.x, p.y);
  expect(await sahne(page, 'eldeki')).toBe('bos');
  expect((await durum(page)).doldur.huni).toBe(false);
});

test('seviye bantta ve huni takılıyken İleri açık: "Hazır tepsisine ›"; bant dışında kapalı', async ({ page }) => {
  await ac(page);
  await doldurDurumu(page, { seviye: 0.85, huni: true });
  expect(await sahne(page, 'ileriAcik')).toBe(true);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Doldur').dugmeler.ileri.yazi.text)).toBe('Hazır tepsisine ›');
  await doldurDurumu(page, { seviye: 0.6 });
  expect(await sahne(page, 'ileriAcik')).toBe(false);
});

test('taşırınca bir kalıcı iz, seviye 0,88, akış kendiliğinden durur (basılı kalsa bile)', async ({ page }) => {
  await ac(page);
  await doldurDurumu(page, { seviye: 0.97, huni: true });
  await kabaBas(page);
  await expect.poll(async () => (await durum(page)).hasarlar.length).toBe(1);
  await page.waitForTimeout(400);
  const d = await durum(page);
  expect(d.hasarlar).toEqual([{ tur: 'tasma' }]);
  expect(d.doldur.seviye).toBe(0.88);
  expect(await sahne(page, 'dokuyor')).toBe(false);
  expect(await sahne(page, 'ileti')).toBe('İksir taştı! Kabı bırak, şişenin dışı lekelendi.');
  await page.mouse.up();
  expect(await sahne(page, 'ileriAcik')).toBe(true);
});

test('dökerken fare çalışma alanından çıkınca akış durur', async ({ page }) => {
  await ac(page);
  await doldurDurumu(page, { huni: true });
  await kabaBas(page);
  await expect.poll(() => sahne(page, 'dokuyor')).toBe(true);
  const p = await oyunNoktasi(page, { x: 1100, y: 300 });
  await page.mouse.move(p.x, p.y, { steps: 3 });
  expect(await sahne(page, 'dokuyor')).toBe(false);
  await page.mouse.up();
});

test('İleri: hazır tepsisine konur, Tezgâh’a dönülür', async ({ page }) => {
  await ac(page);
  await doldurDurumu(page, { seviye: 0.85, huni: true });
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Tezgah');
  expect((await durum(page)).gelen.hazir).toBe(true);
});

test('?ekran=onar hâlâ kristal küreyle açılır', async ({ page }) => {
  await oyunuAc(page, '/?ekran=onar');
  expect((await durum(page)).esya.id).toBe('kristal-kure');
});

test('Teslim: dolu şişe, mutlu söz ve üç satır; taşırılmışsa müşteri fark eder', async ({ page }) => {
  await oyunuAc(page, '/?ekran=doldur');
  await sahneyeGec(page, 'Doldur');
  await page.evaluate(() => window.__oyun.scene.getScene('Doldur').scene.start('Teslim'));
  await sahneyeGec(page, 'Teslim');
  await page.waitForTimeout(100);
  const t = (a) => page.evaluate((x) => window.__oyun.scene.getScene('Teslim')[x], a);
  expect(await t('balonYazisi')).toContain('Tek damla kaçmıyor, üstelik ağzına kadar dolu!'); // başta müşterinin tonu olabilir
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ Çatlaklar bulundu', '✓ Çatlaklar kapandı', '✓ Şişe dolduruldu', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  await page.evaluate(() => {
    const o = window.__oyun;
    o.registry.set('durum', { ...o.registry.get('durum'), hasarlar: [{ tur: 'tasma' }] });
    o.scene.getScene('Teslim').scene.restart();
  });
  await page.waitForTimeout(150);
  expect(await t('ruh')).toBe('memnun');
  expect(await t('balonYazisi')).toContain('Şişenin dışı yapış yapış olmuş.');
});

test('Sueda: bandın üstünde (%91) bırakınca takılı kalmaz: fazlası taşar, 1 iz, İleri açılır', async ({ page }) => {
  await ac(page);
  await doldurDurumu(page, { seviye: 0.895, huni: true });
  await kabaBas(page);
  await expect.poll(() => seviye(page)).toBeGreaterThan(0.9);
  await page.mouse.up();
  const d = await durum(page);
  expect(d.hasarlar).toEqual([{ tur: 'tasma' }]);
  expect(d.doldur.seviye).toBe(0.88);
  expect(await sahne(page, 'ileriAcik')).toBe(true);
  expect(await sahne(page, 'ileti')).toBe('Fazla doldu, biraz taştı. Şişenin dışı lekelendi.');
});

test('Sueda: takılı huni şişenin içinde görünür (boru boyunda, huni ağız halkasına oturur)', async ({ page }) => {
  await ac(page);
  const huni = () => page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Doldur');
    const h = s.aletler.huni;
    return { kirpik: h.isCropped, kirpH: h._crop?.height, alt: h.y - h.displayHeight / 2 + (h.isCropped ? h._crop.height * 4 : h.displayHeight),
      agizY: s.agizKutusu.y + 44, boru: s.aletler.boru.visible };
  });
  let h = await huni();
  expect(h.kirpik).toBe(false); // masada tam görünür
  expect(h.boru).toBe(false);
  await tikla(page, 'huniKutusu');
  await tikla(page, 'agizKutusu');
  h = await huni();
  expect(h.kirpik).toBe(true); // borusu şişenin içinde: dışarıda yalnız koni
  expect(h.kirpH).toBe(10);
  expect(h.alt).toBe(h.agizY - 8); // koni ağız halkasının üstüne oturur
  expect(h.boru).toBe(true); // boru boyun camının ardından görünür
  await tikla(page, 'huniKutusu'); // çıkarınca yine tam huni
  h = await huni();
  expect(h.kirpik).toBe(false);
  expect(h.boru).toBe(false);
});
