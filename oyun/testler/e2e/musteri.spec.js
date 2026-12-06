// Müşteri tipleri · görünüş (Sueda): pencerede hep tek müşteri, sıradakiler kenarda "+N".
import { test, expect } from './temel.js';
import { oyunuAc, durum, penceredenAl, bakisaGec, gorunenRenk } from './yardimci.js';

const sahne = (page, a) => page.evaluate((x) => {
  const v = window.__oyun.scene.getScene('Tezgah')[x];
  return v && v.text !== undefined ? v.text : v;
}, a);

async function durumuKur(page, kur) {
  await page.evaluate(async (kod) => {
    const d = await import('/src/tezgah/dukkan.js');
    const o = await import('/src/durum/oyunDurumu.js');
    const yeni = new Function('d', 'o', 'durum', kod)(d, o, window.__oyun.registry.get('durum'));
    window.__oyun.registry.set('durum', yeni);
    window.__oyun.scene.getScene('Tezgah').scene.restart({});
  }, kur);
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.sys.isActive() && window.__oyun.scene.getScene('Tezgah').dk);
  await page.waitForTimeout(100);
}

test('açılışta pencerede kürenin müşterisi, sırada 1 kişi daha (+1), konsol temiz', async ({ page }) => {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await oyunuAc(page);
  await bakisaGec(page, 'pencere');
  const d = await durum(page);
  expect(await sahne(page, 'musteriTipi')).toEqual(d.dukkan.musteriler['kristal-kure']);
  expect(await sahne(page, 'siraYazisi')).toBe('+1');
  expect(hatalar).toEqual([]);
});

test('kürenin eşyası alınınca pencereye tılsımın müşterisi gelir, sıra kalmaz', async ({ page }) => {
  await oyunuAc(page);
  await penceredenAl(page);
  const d = await durum(page);
  expect(await sahne(page, 'musteriTipi')).toEqual(d.dukkan.musteriler['koruyucu-tilsim']);
  expect(await sahne(page, 'siraYazisi')).toBe(null);
});

test('iki eşya da alınınca pencere boş: müşteri yok, eski siyah siluet de yok', async ({ page }) => {
  await oyunuAc(page);
  await penceredenAl(page);
  await penceredenAl(page);
  expect(await sahne(page, 'musteriTipi')).toBe(null);
  expect(await sahne(page, 'siraYazisi')).toBe(null);
  const k = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').pencereKutusu);
  const [r, , b] = await gorunenRenk(page, { x: k.x + k.w / 2, y: k.y + 144 });
  expect(b).toBeGreaterThan(r + 30); // gece göğü, siluet (#120f1c) değil
});

test('küre hazırken pencerede kürenin sahibi bekler, tılsımın müşterisi sırada (+1)', async ({ page }) => {
  await oyunuAc(page);
  await durumuKur(page, `
    let x = d.penceredenAl(durum);
    x = d.raftanSec(x, 'kristal-kure').durum;
    x = d.hazirla(o.gelenGuncelle(x, { basladi: true }));
    return d.bakisaGec(x, 'pencere');`);
  const st = await durum(page);
  expect(st.gelen.hazir).toBe(true);
  expect(await sahne(page, 'musteriTipi')).toEqual(st.dukkan.musteriler['kristal-kure']);
  expect(await sahne(page, 'siraYazisi')).toBe('+1');
});

test('müşteri kaydı olmayan eski durumda varsayılan müşteri (İnsan · Gezgin) görünür', async ({ page }) => {
  await oyunuAc(page);
  await durumuKur(page, `return { ...durum, dukkan: { pencere: durum.dukkan.pencere, raf: [] } };`);
  expect(await sahne(page, 'musteriTipi')).toEqual({ tip: 'insan-gezgin', varyant: 0 });
});
