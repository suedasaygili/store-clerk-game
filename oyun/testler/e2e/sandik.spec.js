// Sandık (2026-12-11): kilitli sandık tezgâhta; anahtarı Orin 2. gelişinde verir; anahtarla Sandık ekranı açılır.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, bakisaGec, sahneyeGec, tezgahKutusunaTikla, etkinSahne, durum, dugmeyeTikla } from './yardimci.js';

function hataTopla(page) {
  const h = [];
  page.on('pageerror', (e) => h.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') h.push(m.text()); });
  return h;
}
const ileti = (page) => page.evaluate(() => window.__oyun.scene.getScene('Tezgah').iletiYazisi.text);

test('anahtar yokken sandığa tıklayınca "Kilitli" iletisi, sahne değişmez', async ({ page }) => {
  const hatalar = hataTopla(page);
  await oyunuAc(page, '/?ekran=donen-musteri');
  await bakisaGec(page, 'tezgah');
  await tezgahKutusunaTikla(page, 'sandikKutusu');
  await expect.poll(() => ileti(page)).toBe('Kilitli. Anahtarı kimde acaba?');
  expect(await etkinSahne(page)).toBe('Tezgah');
  expect(hatalar).toEqual([]);
});

test('?ekran=sandik: üç boş yuva ve malzeme paneli; ⌂ Tezgâh ile döner, anahtarlı sandık tekrar açar', async ({ page }) => {
  const hatalar = hataTopla(page);
  await oyunuAc(page, '/?ekran=sandik');
  await sahneyeGec(page, 'Sandik');
  const yazilar = await page.evaluate(() => window.__oyun.scene.getScene('Sandik').yuvaYazilari.map((y) => y.text));
  expect(yazilar).toEqual(['Boş', 'Boş', 'Boş']);
  const k = await page.evaluate(() => window.__oyun.scene.getScene('Sandik').dugmeKutulari.tezgah);
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
  await sahneyeGec(page, 'Tezgah');
  await bakisaGec(page, 'tezgah');
  await tezgahKutusunaTikla(page, 'sandikKutusu');
  await sahneyeGec(page, 'Sandik');
  expect(hatalar).toEqual([]);
});

test('Orin 2. gelişinde Teslim panelinde "Hediye: sandık anahtarı"; teslimden sonra anahtar dükkânda', async ({ page }) => {
  const hatalar = hataTopla(page);
  await oyunuAc(page, '/?ekran=teslim');
  await sahneyeGec(page, 'Teslim');
  await page.evaluate(() => { // küreyi Orin getirmiş, 3. dalga (2. gelişi)
    const d = window.__oyun.registry.get('durum');
    const musteriler = { ...d.dukkan.musteriler, 'kristal-kure': { tip: 'insan-buyucu', varyant: 2, ozel: 'yasli-orin' } };
    window.__oyun.registry.set('durum', { ...d, dukkan: { ...d.dukkan, musteriler, hikaye: { dalga: 3, kehanet: null, hatiralar: [] } } });
    window.__oyun.scene.getScene('Teslim').scene.restart();
  });
  await page.waitForTimeout(300);
  const panel = await page.evaluate(() => window.__oyun.scene.getScene('Teslim').panelYazilari);
  expect(panel).toContain('Hediye: sandık anahtarı');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Tezgah');
  expect((await durum(page)).dukkan.sandik?.anahtar).toBe(true);
  expect(hatalar).toEqual([]);
});
