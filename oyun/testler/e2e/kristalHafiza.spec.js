// Mini oyun 3: Kristal hafıza (2026-12-09). Kart çevir; eş çift açık kalır; yanlış çift kapanır; ödül bir kez.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec } from './yardimci.js';

function hataTopla(page) {
  const h = [];
  page.on('pageerror', (e) => h.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') h.push(m.text()); });
  return h;
}
const s = (page, f, a) => page.evaluate(f, a);
const durum = (page) => s(page, () => { const x = window.__oyun.scene.getScene('KristalHafiza'); return { secili: x.masa.secili, hata: x.masa.hata, cift: x.ciftYazisi.text, hak: x.hakYazisi.text, ileti: x.iletiYazisi.text, odul: x.odulSayisi.text, sikke: window.__oyun.registry.get('durum').dukkan.sikke, doku: x.kartlar.map((r) => r.texture.key) }; });
async function tikla(page, kutu) {
  const p = await oyunNoktasi(page, { x: kutu.x + kutu.w / 2, y: kutu.y + kutu.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(60);
}
const kart = async (page, i) => tikla(page, await s(page, (j) => window.__oyun.scene.getScene('KristalHafiza').kartEkranda(j), i));
const RENKLER = ['mor', 'mavi', 'yesil', 'kirmizi', 'altin', 'pembe'];
async function ac(page) {
  await oyunuAc(page, '/?ekran=kristal-hafiza');
  await page.waitForFunction(() => window.__oyun.scene.getScene('KristalHafiza')?.sys.isActive() && window.__oyun.scene.getScene('KristalHafiza').iletiYazisi);
  // çiftler yan yana: 0-1 mor, 2-3 mavi, ...
  await s(page, (r) => window.__oyun.scene.getScene('KristalHafiza').masayiKur({ kartlar: r.flatMap((x) => [x, x]), bulunan: Array(12).fill(false), secili: [], hata: 0 }), RENKLER);
}

test('açılış: 12 ters kart, 6 hak; konsol temiz', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page);
  const r = await durum(page);
  expect(r.doku.every((d) => d === 'hafiza-sirt')).toBe(true);
  expect([r.cift, r.hak, r.ileti]).toEqual(['0 / 6', '6', 'Bir kart çevir']);
  expect(await s(page, () => window.__oyun.registry.get('durum').dukkan.ziyaretci.hal)).toBe('oynandi');
  expect(hatalar).toEqual([]);
});

test('eş çift açık kalır; yanlış çift çatlak sayar ve kısa süre sonra kapanır', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page);
  await kart(page, 0);
  await kart(page, 1);
  let r = await durum(page);
  expect([r.doku[0], r.doku[1], r.cift]).toEqual(['hafiza-yuz-mor', 'hafiza-yuz-mor', '1 / 6']);
  await kart(page, 2);
  await kart(page, 4);
  r = await durum(page);
  expect([r.doku[2], r.doku[4], r.hak, r.ileti]).toEqual(['hafiza-yuz-mavi', 'hafiza-yuz-yesil', '5', 'Çatlak! Bu ikisi eş değil']);
  await page.waitForTimeout(1100);
  r = await durum(page);
  expect([r.doku[2], r.doku[4], r.secili.length]).toEqual(['hafiza-sirt', 'hafiza-sirt', 0]);
  expect(r.doku[0]).toBe('hafiza-yuz-mor');
  expect(hatalar).toEqual([]);
});

test('bütün çiftler: kazandı, +12 bir kez; Tezgâha dön', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page);
  for (let i = 0; i < 12; i += 2) { await kart(page, i); await kart(page, i + 1); }
  const r = await durum(page);
  expect([r.cift, r.ileti, r.odul, r.sikke]).toEqual(['6 / 6', 'Kazandın! Bütün çiftler bulundu', '+12', 32]);
  await kart(page, 0);
  expect((await durum(page)).sikke).toBe(32);
  await tikla(page, await s(page, () => window.__oyun.scene.getScene('KristalHafiza').dugmeler.don.kutu));
  await sahneyeGec(page, 'Tezgah');
  expect(hatalar).toEqual([]);
});

test('6 çatlak, 1 çift: kaybetti, ödül 0; kartlar açılır', async ({ page }) => {
  await ac(page);
  await kart(page, 0); await kart(page, 1);
  for (let h = 0; h < 6; h++) { await kart(page, 10); await kart(page, 8); }
  const r = await durum(page);
  expect([r.hak, r.ileti, r.odul, r.sikke]).toEqual(['0', 'Masa çatladı', '+0', 20]);
  expect(r.doku.every((d) => d.startsWith('hafiza-yuz'))).toBe(true);
});
