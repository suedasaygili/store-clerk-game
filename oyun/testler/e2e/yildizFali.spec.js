// Mini oyun 12: Yıldız falı (2026-12-09). Yıldızlara tıklayıp çizgi çek; Geri al; Tamam; sonuç ve ödül bir kez.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec } from './yardimci.js';

function hataTopla(page) {
  const h = [];
  page.on('pageerror', (e) => h.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') h.push(m.text()); });
  return h;
}
const s = (page, f, a) => page.evaluate(f, a);
const bilgi = (page) => s(page, () => { const x = window.__oyun.scene.getScene('YildizFali'); return { o: x.oyun, ad: x.ornekAdi.text, cizgi: x.cizgiYazisi.text, ileti: x.iletiYazisi.text, odul: x.odulSayisi.text, sikke: window.__oyun.registry.get('durum').dukkan.sikke }; });
async function nokta(page, p) {
  const q = await oyunNoktasi(page, p);
  await page.mouse.click(q.x, q.y);
  await page.waitForTimeout(60);
}
const yildiz = async (page, i) => nokta(page, await s(page, (j) => window.__oyun.scene.getScene('YildizFali').yildizEkranda(j), i));
async function dugme(page, ad) {
  const k = await s(page, (a) => window.__oyun.scene.getScene('YildizFali').dugmeler[a].kutu, ad);
  await nokta(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
}
async function ac(page) {
  await oyunuAc(page, '/?ekran=yildiz-fali');
  await page.waitForFunction(() => window.__oyun.scene.getScene('YildizFali')?.sys.isActive() && window.__oyun.scene.getScene('YildizFali').iletiYazisi);
  await s(page, () => window.__oyun.scene.getScene('YildizFali').oyunuKur({ tak: 'kedi', cizilen: [], secili: null, hal: 'ciz' }));
}
// Kedi: [[0,2],[1,2],[2,3],[3,4],[3,5]] → yol 0-2-1, bırak; 2-3-4, bırak; 3-5
const KEDI_YOLU = [0, 2, 1, 1, 2, 3, 4, 4, 3, 5];

test('açılış: Kedi falı, 10 yıldız; tıkla-tıkla çizgi; Geri al; konsol temiz', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page);
  let r = await bilgi(page);
  expect([r.ad, r.ileti]).toEqual(['Fal: Kedi', 'Bir yıldıza tıkla']);
  expect(await s(page, () => window.__oyun.scene.getScene('YildizFali').yildizlar.length)).toBe(10);
  await yildiz(page, 0); await yildiz(page, 2);
  r = await bilgi(page);
  expect(r.o.cizilen).toEqual([[0, 2]]);
  expect(r.o.secili).toBe(2);
  await dugme(page, 'geri');
  expect((await bilgi(page)).o.cizilen).toEqual([]);
  expect(await s(page, () => window.__oyun.registry.get('durum').dukkan.ziyaretci.hal)).toBe('oynandi');
  expect(hatalar).toEqual([]);
});

test('kediyi tam çiz, Tamam: kazandı +12 bir kez; Tezgâha dön', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page);
  for (const i of KEDI_YOLU) await yildiz(page, i);
  await dugme(page, 'tamam');
  const r = await bilgi(page);
  expect([r.o.hal, r.cizgi, r.ileti, r.odul, r.sikke]).toEqual(['bitti', 'Doğru: 5 / 5\nYanlış: 0', 'Kazandın! Yıldızlar sana gülümsüyor', '+12', 32]);
  await yildiz(page, 6);
  expect((await bilgi(page)).o.cizilen.length).toBe(5);
  await dugme(page, 'tamam');
  expect((await bilgi(page)).sikke).toBe(32);
  await dugme(page, 'don');
  await sahneyeGec(page, 'Tezgah');
  expect(hatalar).toEqual([]);
});

test('şaşırtmaca yıldızlarla: kaybetti, ödül 0', async ({ page }) => {
  await ac(page);
  for (const i of [6, 7, 8]) await yildiz(page, i);
  await dugme(page, 'tamam');
  const r = await bilgi(page);
  expect([r.cizgi, r.odul, r.sikke]).toEqual(['Doğru: 0 / 5\nYanlış: 2', '+0', 20]);
});
