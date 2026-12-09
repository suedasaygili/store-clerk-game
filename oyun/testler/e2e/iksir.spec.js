// İksir şişesi: raftan seçilir, cam köşesinde İncele / Sabitle / Onar gövdeyi küre gibi kullanır; boyun ve tıpa görünür.
import { test, expect } from './temel.js';
import { oyunuAc, durum, sahneyeGec, gorunenRenk, esyayiAl, koseyeGir } from './yardimci.js';
import { IKSIR_SISESI, KRISTAL_KURE } from '../../src/veri/esyalar.js';
import { ALAN } from '../../src/ayarlar.js';

const K = IKSIR_SISESI.kure;
const KECE = [0x2e, 0x52, 0x38];
const kirmizimsi = ([r, g, b]) => r > 90 && r > g * 1.6 && r > b * 1.4;
const benzer = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 14);

/** Şişeyi tepsiye koyup verilen sahneyi doğrudan açar (önceki adımlar degisiklik ile). */
async function siseIle(page, sahneAdi, degisiklik = {}) {
  await oyunuAc(page, '/?ekran=incele');
  await page.evaluate(({ esya, s, d }) => {
    const o = window.__oyun;
    o.registry.set('durum', { ...o.registry.get('durum'), esya, ...d });
    o.scene.getScenes(true)[0].scene.start(s);
  }, { esya: IKSIR_SISESI, s: sahneAdi, d: degisiklik });
  await sahneyeGec(page, sahneAdi);
  await page.waitForTimeout(150);
}
// Gövdenin ve kristal kürenin üstünde kalan nokta: şişede tıpa, kürede boş keçe
const boyunNoktasi = { x: ALAN.x + K.x, y: ALAN.y + 60 };
const iksirNoktasi = { x: ALAN.x + K.x, y: ALAN.y + K.y + K.r * 0.55 };

test('pencerede altı müşteri; şişe raftan alınınca cam köşesi İncele’yi açar, fişte şişe', async ({ page }) => {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  await oyunuAc(page, '/');
  expect((await durum(page)).dukkan.pencere.slice(0, 8)).toEqual(['kristal-kure', 'koruyucu-tilsim', 'iksir-sisesi', 'buyulu-yuzuk', 'buyulu-pelerin', 'buyulu-kalkan', 'buyulu-pusula', 'buyulu-hancer']);
  await esyayiAl(page, 'iksir-sisesi');
  expect((await durum(page)).esya.id).toBe('iksir-sisesi');
  const fis = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').fisYazilari);
  expect(fis[0]).toBe('İksir şişesi');
  expect(fis[1]).toContain('Sızdırıyor, yarısı gitti.'); // başta müşterinin tonu
  await koseyeGir(page, 'cam');
  await sahneyeGec(page, 'Incele');
  expect(hatalar).toEqual([]);
});

test('İncele’de şişenin alt yarısında kırmızı iksir, üstünde boyun (keçe değil)', async ({ page }) => {
  await siseIle(page, 'Incele');
  expect(kirmizimsi(await gorunenRenk(page, iksirNoktasi))).toBe(true);
  expect(benzer(await gorunenRenk(page, boyunNoktasi), KECE)).toBe(false);
});

test('kristal kürede aynı noktada boyun yok (keçe), iksir yok', async ({ page }) => {
  await oyunuAc(page, '/?ekran=incele');
  await page.waitForTimeout(150);
  expect(benzer(await gorunenRenk(page, boyunNoktasi), KECE)).toBe(true);
  const kk = KRISTAL_KURE.kure;
  expect(kirmizimsi(await gorunenRenk(page, { x: ALAN.x + kk.x, y: ALAN.y + kk.y + kk.r * 0.55 }))).toBe(false);
});

test('Sabitle’de de boyun görünür', async ({ page }) => {
  await siseIle(page, 'Sabitle', { bulunanlar: ['boyun-catlak', 'arka-catlak'] });
  expect(benzer(await gorunenRenk(page, boyunNoktasi), KECE)).toBe(false);
});

test('Onar’da parça tepsisi "eksik parça yok" der; iki çatlak kapanınca iş biter', async ({ page }) => {
  await siseIle(page, 'Onar', { bulunanlar: ['boyun-catlak', 'arka-catlak'], sabitle: { aci: 0, pedler: true, sikildi: true } });
  await page.evaluate(() => window.__oyun.scene.getScene('Onar').parcayiAl());
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Onar').ileti)).toBe('Bu eşyada eksik parça yok');
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Onar').ilerlemeSatirlariYazi.map((y) => y.text).filter(Boolean)))
    .toEqual(['○ Boyun çatlağı', '○ Arka çatlak']);
});

test('şişede Onar’ın İleri’si akıştan: "Doldur ›"; parça tepsisi ve maşa çizilmez', async ({ page }) => {
  await siseIle(page, 'Onar', { bulunanlar: ['boyun-catlak', 'arka-catlak'], sabitle: { aci: 0, pedler: true, sikildi: true } });
  const s = await page.evaluate(() => {
    const o = window.__oyun.scene.getScene('Onar');
    return { ileri: o.dugmeler.ileri.yazi.text, geri: o.dugmeler.geri.yazi.text, tepsi: o.onar.tepsiKutusu };
  });
  expect(s.ileri).toBe('Doldur ›');
  expect(s.geri).toBe('‹ Sabitle');
  expect(s.tepsi.w).toBe(0);
});
