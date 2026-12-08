// Halka hizala (Büyülü pusula): halkayı sürükleyip çevir, işaret kuzey çentiğine yakınken bırak.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, durum, sahneyeGec, dugmeyeTikla } from './yardimci.js';

const sahne = (page, a) => page.evaluate((x) => window.__oyun.scene.getScene('Halka')[x], a);
/** Halkanın ortasında, kuzeyden saat yönünde `aci` derecedeki nokta (oyun px). */
async function nokta(page, i, aci) {
  const { merkez, yaricaplar } = await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Halka');
    return { merkez: s.cizim.merkez, yaricaplar: [s.cizim.yaricap(0), s.cizim.yaricap(1)] };
  });
  const [ic, dis] = yaricaplar[i];
  const r = (ic + dis) / 2;
  const a = (aci * Math.PI) / 180;
  return oyunNoktasi(page, { x: merkez.x + Math.sin(a) * r, y: merkez.y - Math.cos(a) * r });
}
/** i. halkayı `bas` açısından tutup `adim` derecelik adımlarla `fark` kadar çevir (her adım arası `bekle` ms). */
async function cevir(page, i, bas, fark, { adim = 4, bekle = 30, birak = true } = {}) {
  // Noktalar önceden hesaplanır: hareketler arasında yalnız `bekle` geçsin (hız ölçümü yük altında da doğru kalsın)
  const n = Math.max(1, Math.round(Math.abs(fark) / adim));
  const yol = [];
  for (let k = 0; k <= n; k++) yol.push(await nokta(page, i, bas + (fark * k) / n));
  await page.mouse.move(yol[0].x, yol[0].y);
  await page.mouse.down();
  for (const p of yol.slice(1)) {
    await page.mouse.move(p.x, p.y);
    if (bekle) await page.waitForTimeout(bekle);
  }
  if (birak) await page.mouse.up();
  await page.waitForTimeout(40);
}
const acilar = async (page) => (await durum(page)).halka.acilar.map((a) => Math.round((((a % 360) + 540) % 360) - 180));
async function ac(page) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await oyunuAc(page, '/?ekran=halka');
  await sahneyeGec(page, 'Halka');
  await page.waitForTimeout(100);
  return hatalar;
}

test('kısayol pusulayla açılır: halkalar 130 / -100, adım 2/3, İleri kapalı, konsol temiz', async ({ page }) => {
  const hatalar = await ac(page);
  const d = await durum(page);
  expect(d.esya.id).toBe('buyulu-pusula');
  expect(d.halka).toEqual({ acilar: [130, -100], kilitli: [] });
  expect(await sahne(page, 'adimDurumlari')).toEqual(['bitti', 'etkin', 'bekliyor']);
  expect(await sahne(page, 'ileriAcik')).toBe(false);
  expect(hatalar).toEqual([]);
});

test('dış halka sürükleyince döner; uzakta bırakınca yerinde kalır, ileti yönlendirir', async ({ page }) => {
  await ac(page);
  await cevir(page, 0, 130, -60);
  expect((await acilar(page))[0]).toBeGreaterThanOrEqual(66);
  expect((await acilar(page))[0]).toBeLessThanOrEqual(74);
  expect((await durum(page)).halka.kilitli).toEqual([]);
  expect(await sahne(page, 'ileti')).toBe('Biraz daha: işaret çentiğe gelmeli');
  expect((await durum(page)).hasarlar).toEqual([]);
});

test('iç halka dış halkadan önce dönmez', async ({ page }) => {
  await ac(page);
  await cevir(page, 1, -100, 60);
  expect((await durum(page)).halka.acilar[1]).toBe(-100);
  expect(await sahne(page, 'ileti')).toBe('Önce dış halkayı hizala');
});

test('yavaş çevirip çentikte bırakınca tık: iki halka oturur, İleri hazır tepsisine götürür', async ({ page }) => {
  const hatalar = await ac(page);
  await cevir(page, 0, 130, -128); // 2° kala bırak (±6° içinde)
  expect((await durum(page)).halka).toMatchObject({ kilitli: [0] });
  expect((await durum(page)).halka.acilar[0]).toBe(0);
  await cevir(page, 1, -100, 97);
  const d = await durum(page);
  expect(d.halka).toEqual({ acilar: [0, 0], kilitli: [0, 1] });
  expect(d.hasarlar).toEqual([]);
  expect(await sahne(page, 'ileriAcik')).toBe(true);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Halka').dugmeler.ileri.yazi.text)).toBe('Hazır tepsisine ›');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Tezgah');
  expect((await durum(page)).gelen.hazir).toBe(true);
  expect(hatalar).toEqual([]);
});

test('çok hızlı çevirmek kasayı çizer (kalıcı), bir kez', async ({ page }) => {
  await ac(page);
  await cevir(page, 0, 130, -90, { adim: 90, bekle: 0 });
  expect((await durum(page)).hasarlar).toEqual([{ tur: 'kasa-cizik', halka: 0 }]);
  expect(await sahne(page, 'ileti')).toBe('Çok hızlı çevirdin: halka kasayı çizdi');
  await cevir(page, 0, 40, 90, { adim: 90, bekle: 0 });
  expect((await durum(page)).hasarlar).toHaveLength(1);
});

test('fare alandan çıkınca halka bırakılmaz, olduğu yerde kalır; yeniden girince durum korunur', async ({ page }) => {
  const hatalar = await ac(page);
  await cevir(page, 0, 130, -126, { birak: false }); // 4° kala, hâlâ basılı
  const disari = await oyunNoktasi(page, { x: 1000, y: 300 });
  await page.mouse.move(disari.x, disari.y);
  await page.mouse.up();
  await page.waitForTimeout(40);
  expect((await durum(page)).halka.kilitli).toEqual([]);
  expect(await sahne(page, 'surukleme')).toBe(null);
  await page.evaluate(() => window.__oyun.scene.getScene('Halka').scene.restart());
  await sahneyeGec(page, 'Halka');
  await page.waitForTimeout(150);
  const a = (await acilar(page))[0]; // fare pikselleri yuvarlanır: 4° ± 1
  expect(a).toBeGreaterThanOrEqual(3);
  expect(a).toBeLessThanOrEqual(5);
  expect(hatalar).toEqual([]);
});

test('Teslim: hizalı pusula, mutlu söz; çizik varsa müşteri fark eder', async ({ page }) => {
  const hatalar = await ac(page);
  await page.evaluate(() => window.__oyun.scene.getScene('Halka').scene.start('Teslim'));
  await sahneyeGec(page, 'Teslim');
  await page.waitForTimeout(100);
  const t = (a) => page.evaluate((x) => window.__oyun.scene.getScene('Teslim')[x], a);
  expect(await t('balonYazisi')).toContain('Kuzey yine kuzeyde! Artık kaybolmam.');
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ Dış halka hizalandı', '✓ İç halka hizalandı', '✓ İğne kuzeyi gösteriyor', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  expect(await page.evaluate(() => window.__oyun.textures.exists('teslim-halka'))).toBe(true);
  // Kuzey çentiği balon kuyruğunun (16 px) altında görünür
  const { ust, balonAlti } = await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Teslim');
    return { ust: s.pusula.merkez.y - 52 * 4, balonAlti: s.balonKutusu.y + s.balonKutusu.h + 16 };
  });
  expect(ust).toBeGreaterThanOrEqual(balonAlti);
  await page.evaluate(() => {
    const o = window.__oyun;
    o.registry.set('durum', { ...o.registry.get('durum'), hasarlar: [{ tur: 'kasa-cizik', halka: 0 }] });
    o.scene.getScene('Teslim').scene.restart();
  });
  await page.waitForTimeout(150);
  expect(await t('balonYazisi')).toContain('Pusulanın kasası çizilmiş.');
  expect(hatalar).toEqual([]);
});
