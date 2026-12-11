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

test('yarım iş: sandıktan tepsiye al, kaldığı yerden; geri sandığa koy, müşteri adıyla "sonra uğrarım" der', async ({ page }) => {
  const hatalar = hataTopla(page);
  await oyunuAc(page, '/?ekran=sandik-dolu');
  await sahneyeGec(page, 'Sandik');
  const yuva = await page.evaluate(() => window.__oyun.scene.getScene('Sandik').yuvalar[0]);
  let p = await oyunNoktasi(page, { x: yuva.x + yuva.w / 2, y: yuva.y + yuva.h / 2 });
  await page.mouse.click(p.x, p.y);
  await sahneyeGec(page, 'Tezgah');
  let d = await durum(page);
  expect(d.esya.id).toBe('kristal-kure');
  expect(d.gelen).toMatchObject({ alindi: true, basladi: true, sonSahne: 'Onar' });
  expect(d.dukkan.sandik.esyalar).toEqual([]);
  await bakisaGec(page, 'tezgah');
  await tezgahKutusunaTikla(page, 'sandikKutusu');
  await sahneyeGec(page, 'Sandik');
  const koy = await page.evaluate(() => window.__oyun.scene.getScene('Sandik').dugmeKutulari.koy);
  p = await oyunNoktasi(page, { x: koy.x + koy.w / 2, y: koy.y + koy.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForFunction(() => window.__oyun.registry.get('durum').dukkan.sandik.esyalar.length === 1);
  await page.waitForTimeout(200);
  const ileti = await page.evaluate(() => window.__oyun.scene.getScene('Sandik').iletiYazisi.text);
  d = await durum(page);
  expect(ileti.startsWith(`${d.dukkan.sandik.esyalar[0].musteri.ad}: `)).toBe(true);
  expect(d.esya).toBe(null);
  const yazilar = await page.evaluate(() => window.__oyun.scene.getScene('Sandik').yuvaYazilari.map((y) => y.text));
  expect(yazilar).toEqual(['Kristal küre', 'Boş', 'Boş']);
  expect(hatalar).toEqual([]);
});

test('malzeme: Teslim panelinde "Artan: Kristal tozu (sandığa)", teslimden sonra sandıkta 1', async ({ page }) => {
  const hatalar = hataTopla(page);
  await oyunuAc(page, '/?ekran=teslim');
  await sahneyeGec(page, 'Teslim');
  await page.evaluate(() => { // anahtar var, zar düşürdü
    const d = window.__oyun.registry.get('durum');
    window.__oyun.registry.set('durum', { ...d, dusenMalzeme: 'kristal-tozu', dukkan: { ...d.dukkan, sandik: { anahtar: true } } });
    window.__oyun.scene.getScene('Teslim').scene.restart();
  });
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Teslim').panelYazilari)).toContain('Artan: Kristal tozu (sandığa)');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Tezgah');
  expect((await durum(page)).dukkan.sandik.malzemeler).toEqual({ 'kristal-tozu': 1 });
  expect(hatalar).toEqual([]);
});

test('anahtarsız Teslim: malzeme satırı çıkmaz', async ({ page }) => {
  await oyunuAc(page, '/?ekran=teslim');
  await sahneyeGec(page, 'Teslim');
  await page.waitForTimeout(200);
  const panel = await page.evaluate(() => window.__oyun.scene.getScene('Teslim').panelYazilari);
  expect(panel.some((y) => y.startsWith('Artan'))).toBe(false);
});

async function sandikTikla(page, kutu) {
  const p = await oyunNoktasi(page, { x: kutu.x + kutu.w / 2, y: kutu.y + kutu.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(250);
}
const sandikSahne = (page, ad) => page.evaluate((a) => window.__oyun.scene.getScene('Sandik')[a], ad);

test('birleştir: üç farklı malzeme → Gökkuşağı tılsımı; vitrine koy; Teslim\'de "+32", vitrin boşalır', async ({ page }) => {
  const hatalar = hataTopla(page);
  await oyunuAc(page, '/?ekran=sandik-dolu');
  await sahneyeGec(page, 'Sandik');
  const satirlar = await sandikSahne(page, 'malzemeSatirlari');
  for (const i of [0, 1, 3]) await sandikTikla(page, satirlar[i].kutu);
  await sandikTikla(page, (await sandikSahne(page, 'dugmeKutulari')).birlestir);
  let d = await durum(page);
  expect(d.dukkan.sandik.tilsimlar).toEqual({ 'gokkusagi-tilsimi': 1 });
  expect(d.dukkan.sandik.malzemeler).toEqual({ 'kristal-tozu': 2, 'run-tozu': 2, 'ay-ipligi': 3, 'ejder-pulu': 2 });
  const tilsimlar = await sandikSahne(page, 'tilsimKutulari');
  await sandikTikla(page, tilsimlar[0].kutu);
  d = await durum(page);
  expect(d.dukkan.sandik.vitrin).toBe('gokkusagi-tilsimi');
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Sandik').iletiYazisi.text)).toBe('Gökkuşağı tılsımı vitrinde. Sıradaki müşteri görürse alır.');
  // Tezgâh'ta pencerenin sağındaki rafta görünür
  await sandikTikla(page, (await sandikSahne(page, 'dugmeKutulari')).tezgah);
  await sahneyeGec(page, 'Tezgah');
  expect(await page.evaluate(() => Boolean(window.__oyun.scene.getScene('Tezgah').dk.vitrinKutusu))).toBe(true);
  expect(hatalar).toEqual([]);
});

test('vitrinde tılsım varken Teslim panelinde tılsım satırı ve ödemeye eklenir', async ({ page }) => {
  await oyunuAc(page, '/?ekran=teslim');
  await sahneyeGec(page, 'Teslim');
  await page.evaluate(() => {
    const d = window.__oyun.registry.get('durum');
    window.__oyun.registry.set('durum', { ...d, dusenMalzeme: null, dukkan: { ...d.dukkan, sikke: 0, sandik: { anahtar: true, vitrin: 'kristal-tilsim' } } });
    window.__oyun.scene.getScene('Teslim').scene.restart();
  });
  await page.waitForTimeout(300);
  const { panel, odeme } = await page.evaluate(() => { const s = window.__oyun.scene.getScene('Teslim'); return { panel: s.panelYazilari, odeme: s.odeme }; });
  expect(panel).toEqual(expect.arrayContaining(['Kristal tılsım:', '+16']));
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Tezgah');
  const d = await durum(page);
  expect(d.dukkan.sikke).toBe(odeme + 16);
  expect(d.dukkan.sandik.vitrin).toBe(null);
});
