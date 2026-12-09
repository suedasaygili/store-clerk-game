// Mini oyun 1: Rün 21 (2026-12-09). Taş çek / Dur; el bitince ödül bir kez; Tezgâha dön.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec } from './yardimci.js';

function hataTopla(page) {
  const h = [];
  page.on('pageerror', (e) => h.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') h.push(m.text()); });
  return h;
}
const s = (page, f) => page.evaluate(f);
async function dugme(page, ad) {
  const k = await page.evaluate((a) => window.__oyun.scene.getScene('Run21').dugmeler[a].kutu, ad);
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(80);
}
async function ac(page, el) {
  await oyunuAc(page, '/?ekran=run21');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Run21')?.sys.isActive() && window.__oyun.scene.getScene('Run21').iletiYazisi);
  if (el) await page.evaluate((e) => { const r = window.__oyun.scene.getScene('Run21'); r.el = e; r.ciz(); }, el);
}
const el = (oyuncu, ziyaretci, torba) => ({ torba, oyuncu, ziyaretci, kapaliAcik: false, sonuc: null, ileti: null });

test('açılış: iki taşın, ziyaretçinin biri kapalı; konsol temiz', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page);
  const r = await s(page, () => { const x = window.__oyun.scene.getScene('Run21'); return { o: x.el.oyuncu.length, z: x.el.ziyaretci.length, zt: x.ziyaretciToplami.text }; });
  expect(r.o).toBe(2);
  expect(r.z).toBe(2);
  expect(r.zt).toMatch(/^\d+ \+ \?$/);
  expect(hatalar).toEqual([]);
});

test('Taş çek → taştı: kaybetti, ödül 0, sikke aynı; düğmeler kapanır', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page, el([10, 9], [5, 5], [8, 2]));
  await dugme(page, 'cek');
  const r = await s(page, () => { const x = window.__oyun.scene.getScene('Run21'); return { sonuc: x.el.sonuc, ileti: x.iletiYazisi.text, odul: x.odulSayisi.text, sikke: window.__oyun.registry.get('durum').dukkan.sikke }; });
  expect(r).toEqual({ sonuc: 'kaybetti', ileti: 'Bu el ziyaretçinin · Taş taştı: 27', odul: '+0', sikke: 20 });
  await dugme(page, 'cek'); // bitince bir şey yapmaz
  expect(await s(page, () => window.__oyun.scene.getScene('Run21').el.oyuncu.length)).toBe(3);
  expect(hatalar).toEqual([]);
});

test('Dur → kazandı: +12 sikke bir kez; Tezgâha dön', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page, el([10, 9], [10, 7], [5]));
  await dugme(page, 'dur');
  const r = await s(page, () => { const x = window.__oyun.scene.getScene('Run21'); return { sonuc: x.el.sonuc, ileti: x.iletiYazisi.text, sikke: window.__oyun.registry.get('durum').dukkan.sikke, sayac: x.sikkeYazisi.text }; });
  expect(r).toEqual({ sonuc: 'kazandi', ileti: 'Kazandın! · Sen 19, ziyaretçi 17', sikke: 32, sayac: '32' });
  await dugme(page, 'dur');
  expect(await s(page, () => window.__oyun.registry.get('durum').dukkan.sikke)).toBe(32);
  await dugme(page, 'don');
  await sahneyeGec(page, 'Tezgah');
  expect(hatalar).toEqual([]);
});
