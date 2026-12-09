// Yeni alet: hediye paketi (2026-12-09). Paketle ekranı: makara, iki yönde kurdele, ortaya fiyonk.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi } from './yardimci.js';
import { PAKET, kutuOrtasi } from '../../src/aletler/paket/paketKurallari.js';
import { ALAN } from '../../src/ayarlar.js';

const K = PAKET.kutu;
const o = kutuOrtasi();
const oyun = (x, y) => ({ x: ALAN.x + x, y: ALAN.y + y });
const sahne = (page, ad) => page.evaluate((a) => window.__oyun.scene.getScene('Paket')[a], ad);
const durum = (page) => page.evaluate(() => window.__oyun.registry.get('durum'));
function hataTopla(page) {
  const h = [];
  page.on('pageerror', (e) => h.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') h.push(m.text()); });
  return h;
}
async function tikla(page, n) {
  const p = await oyunNoktasi(page, n);
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(80);
}
async function surukle(page, a, b) {
  const pa = await oyunNoktasi(page, a);
  const pb = await oyunNoktasi(page, b);
  await page.mouse.move(pa.x, pa.y);
  await page.mouse.down();
  await page.mouse.move(pb.x, pb.y, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(80);
}
async function ac(page) {
  await oyunuAc(page, '/?ekran=paket');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Paket')?.sys.isActive() && window.__oyun.scene.getScene('Paket').iletiYazisi);
  await page.waitForTimeout(100);
}
const makara = async (page) => { const k = await sahne(page, 'cizim'); return { x: k.makaraKutusu.x + 20, y: k.makaraKutusu.y + 30 }; };

test('tam paket: makara, yatay ve dikey kurdele, ortaya fiyonk → İleri açılır, gelen.paket', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Paket').ileriAcik)).toBe(false);
  await tikla(page, await makara(page));
  expect(await sahne(page, 'eldeki')).toBe('kurdele');
  await surukle(page, oyun(K.x - 16, o.y), oyun(K.x + K.w + 16, o.y + 6));
  expect((await durum(page)).gelen.paketIs).toEqual({ yatay: true, dikey: false, fiyonk: false });
  await surukle(page, oyun(o.x, K.y + K.h + 16), oyun(o.x + 4, K.y - 16));
  await tikla(page, oyun(o.x + 10, o.y - 10));
  const d = await durum(page);
  expect(d.gelen.paketIs).toEqual({ yatay: true, dikey: true, fiyonk: true });
  expect(d.gelen.paket).toBe(true);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Paket').ileriAcik)).toBe(true);
  const yazilar = await page.evaluate(() => window.__oyun.scene.getScene('Paket').panelYazilari());
  expect(yazilar).toEqual(['HEDİYE PAKETİ', '✓ Yatay kurdele', '✓ Dikey kurdele', '✓ Fiyonk', 'Paket hazır: hazır tepsisine koy, müşteri bahşiş verir']);
  expect(hatalar).toEqual([]);
});

test('makarasız çekmek bir şey yapmaz, ileti makarayı söyler; kısa çekiş sayılmaz', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page);
  await surukle(page, oyun(K.x - 16, o.y), oyun(K.x + K.w + 16, o.y));
  expect((await durum(page)).gelen.paketIs).toBeUndefined();
  expect((await page.evaluate(() => window.__oyun.scene.getScene('Paket').panelYazilari())).at(-1)).toBe('Önce kurdele makarasına tıkla');
  await tikla(page, await makara(page));
  await surukle(page, oyun(K.x - 16, o.y), oyun(o.x, o.y));
  expect((await durum(page)).gelen.paketIs).toBeUndefined();
  expect((await page.evaluate(() => window.__oyun.scene.getScene('Paket').panelYazilari())).at(-1)).toBe('Kurdeleyi kutunun bir kenarından öbür kenarına çek');
  expect(hatalar).toEqual([]);
});

test('yarım paket: ⌂ Tezgâh ile çıkıp geri gelince kurdele yerinde; konsol temiz', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page);
  await tikla(page, await makara(page));
  await surukle(page, oyun(K.x - 16, o.y), oyun(K.x + K.w + 16, o.y));
  await page.evaluate(() => { window.__oyun.scene.getScene('Paket').scene.start('Paket'); });
  await page.waitForFunction(() => window.__oyun.scene.getScene('Paket')?.sys.isActive() && window.__oyun.scene.getScene('Paket').iletiYazisi);
  await page.waitForTimeout(100);
  expect((await page.evaluate(() => window.__oyun.scene.getScene('Paket').panelYazilari()))[1]).toBe('✓ Yatay kurdele');
  expect((await durum(page)).gelen.paket).toBe(false);
  expect(hatalar).toEqual([]);
});
