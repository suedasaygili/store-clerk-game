// Metal grubu (kalan eşyalar): her eşya kendi kısayoluyla açılır, iş bitirilir, Hazır tepsisine gider, Teslim çizimi görünür.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, durum, sahneyeGec, dugmeyeTikla } from './yardimci.js';

const sahneden = (page, key, a) => page.evaluate(([k, x]) => window.__oyun.scene.getScene(k)[x], [key, a]);
async function tikla(page, nokta) {
  const p = await oyunNoktasi(page, nokta);
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(40);
}
const orta = (k) => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 });
async function ac(page, anahtar, sahne) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await oyunuAc(page, `/?ekran=${anahtar}`);
  await sahneyeGec(page, sahne);
  await page.waitForTimeout(100);
  return hatalar;
}
/** Son iş adımında İleri: Hazır tepsisine; sonra Teslim'i aç ve çizimin dokusu var mı bak. */
async function hazirVeTeslim(page, sahne, doku) {
  expect(await sahneden(page, sahne, 'ileriAcik')).toBe(true);
  expect(await page.evaluate((k) => window.__oyun.scene.getScene(k).dugmeler.ileri.yazi.text, sahne)).toBe('Hazır tepsisine ›');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Tezgah');
  expect((await durum(page)).gelen.hazir).toBe(true);
  await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').scene.start('Teslim'));
  await sahneyeGec(page, 'Teslim');
  await page.waitForTimeout(100);
  expect(await page.evaluate((d) => window.__oyun.textures.exists(d), doku)).toBe(true);
  return (a) => sahneden(page, 'Teslim', a);
}

// ---------------------------------------------------------------- Bile
/** Taşın üstünde `aci` derece yükseklikte basılı tutup `yol` px sağa sola sürt (adım 20 px). */
async function surt(page, aci, yol) {
  const { tasUst, tasX } = await page.evaluate(() => { const c = window.__oyun.scene.getScene('Bile').cizim; return { tasUst: c.tasUst, tasX: c.tasX }; });
  const y = tasUst - aci * 4;
  const o = (tasX[0] + tasX[1]) / 2;
  const noktalar = [];
  let x = o;
  let yon = 1;
  for (let s = 0; s < yol; s += 20) {
    if (Math.abs(x + yon * 20 - o) > 200) yon = -yon;
    x += yon * 20;
    noktalar.push(await oyunNoktasi(page, { x, y }));
  }
  const p0 = await oyunNoktasi(page, { x: o, y });
  await page.mouse.move(p0.x, p0.y);
  await page.mouse.down();
  for (const p of noktalar) await page.mouse.move(p.x, p.y);
  await page.mouse.up();
  await page.waitForTimeout(40);
}

test('Büyülü oklar: ?ekran=oklar Bile açar, okları al, 6 bölüm bile, Hazır, Teslim okları çizer', async ({ page }) => {
  const hatalar = await ac(page, 'oklar', 'Bile');
  expect((await durum(page)).esya.id).toBe('buyulu-oklar');
  expect(await sahneden(page, 'Bile', 'boy')).toBe(72 * 4);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Bile').iletiYazisi.text)).toBe('Oklara tıkla (al)');
  await tikla(page, orta(await sahneden(page, 'Bile', 'hancerKutusu')));
  expect(await sahneden(page, 'Bile', 'eldeki')).toBe('hancer');
  await surt(page, 22, 1260);
  expect((await durum(page)).bile.bilenen).toBe(6);
  const t = await hazirVeTeslim(page, 'Bile', 'teslim-oklar-hancer');
  expect(await t('balonYazisi')).toContain('Üç uç da iğne gibi!');
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ Üç uç bilendi', '✓ Uçlar yine sivri', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  expect(hatalar).toEqual([]);
});

// ---------------------------------------------------------------- Çekiç
/** Çekici al, her noktaya basılı tut, güç yeşil banda girince bırak. */
async function hepsineVur(page) {
  await tikla(page, orta(await sahneden(page, 'Cekic', 'cekicKutusu')));
  expect(await sahneden(page, 'Cekic', 'eldeki')).toBe('cekic');
  const kutular = await sahneden(page, 'Cekic', 'noktaKutulari');
  for (const k of kutular) {
    const p = await oyunNoktasi(page, orta(k));
    await page.mouse.move(p.x, p.y);
    await page.mouse.down();
    await page.waitForFunction(() => window.__oyun.scene.getScene('Cekic').guc >= 0.52, null, { polling: 'raf' });
    await page.mouse.up();
    await page.waitForTimeout(40);
  }
  return kutular.length;
}

test('Çağırma çanı: ?ekran=can Çekiç açar, 4 göçük + 3 çatlak noktası, hepsi düzelir, Teslim çanı çizer', async ({ page }) => {
  const hatalar = await ac(page, 'can', 'Cekic');
  expect((await durum(page)).esya.id).toBe('cagirma-cani');
  expect(await sahneden(page, 'Cekic', 'noktaKutulari')).toHaveLength(7);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Cekic').durumYazisi.text)).toBe('Düzelen nokta: 0/7');
  expect(await hepsineVur(page)).toBe(7);
  expect((await durum(page)).cekic.duzelenler).toHaveLength(7);
  expect((await durum(page)).hasarlar).toEqual([]);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Cekic').iletiYazisi.text)).toBe('Çan düzeldi: hazır tepsisine koy');
  const t = await hazirVeTeslim(page, 'Cekic', 'teslim-can-ust');
  expect(await t('balonYazisi')).toContain('Dınnn!');
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ Göçük düzeldi', '✓ Çatlak kapandı', '✓ Çan yine berrak çalıyor', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  expect(hatalar).toEqual([]);
});

test('İksir kazanı: ?ekran=kazan Çekiç açar, 5 göçük + 3 delik noktası, yama, Teslim kazanı çizer', async ({ page }) => {
  const hatalar = await ac(page, 'kazan', 'Cekic');
  expect((await durum(page)).esya.id).toBe('iksir-kazani');
  expect(await hepsineVur(page)).toBe(8);
  expect((await durum(page)).cekic.duzelenler).toHaveLength(8);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Cekic').iletiYazisi.text)).toBe('Dip sağlam, delik yamandı: hazır tepsisine koy');
  const t = await hazirVeTeslim(page, 'Cekic', 'teslim-kazan-ust');
  expect(await t('balonYazisi')).toContain('Tek damla sızmıyor!');
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ Dipteki göçük düzeldi', '✓ Delik yamandı', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  expect(hatalar).toEqual([]);
});
