// Mini oyun 10: Kedi kupası (2026-12-09). Kupa kaldır; boşsa iz yön gösterir; 3 hak; evcil hayvan görünür; ödül bir kez.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec } from './yardimci.js';

function hataTopla(page) {
  const h = [];
  page.on('pageerror', (e) => h.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') h.push(m.text()); });
  return h;
}
const s = (page, f, a) => page.evaluate(f, a);
const bilgi = (page) => s(page, () => { const x = window.__oyun.scene.getScene('KediKupasi'); return { o: x.oyun, hak: x.hakYazisi.text, ileti: x.iletiYazisi.text, odul: x.odulSayisi.text, sikke: window.__oyun.registry.get('durum').dukkan.sikke, pet: x.petResmi.visible, soluk: x.kupalar.map((k) => k.alpha < 1) }; });
async function tikla(page, k) {
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(60);
}
const kupa = async (page, i) => tikla(page, await s(page, (j) => window.__oyun.scene.getScene('KediKupasi').kupaKutusu(j), i));
async function ac(page, yer, url = '/?ekran=kedi-kupasi') {
  await oyunuAc(page, url);
  await page.waitForFunction(() => window.__oyun.scene.getScene('KediKupasi')?.sys.isActive() && window.__oyun.scene.getScene('KediKupasi').iletiYazisi);
  if (yer !== undefined) await s(page, (y) => window.__oyun.scene.getScene('KediKupasi').oyunuKur({ yer: y, alt: 0, ust: 6, kaldirilan: [], hal: 'sec' }), yer);
}

test('açılış: 7 kupa, 3 hak, hayvan gizli; konsol temiz', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page, 5);
  const r = await bilgi(page);
  expect([r.hak, r.ileti, r.pet]).toEqual(['Kalan hak: 3', 'Bir kupa kaldır', false]);
  expect(await s(page, () => window.__oyun.registry.get('durum').dukkan.ziyaretci.hal)).toBe('oynandi');
  expect(hatalar).toEqual([]);
});

test('boş kupa: kuyruk sağdan, sol kupalar soluk ve tıklanmaz; ikinci kupada bulunca +12; Tezgâha dön', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page, 5);
  await kupa(page, 3);
  let r = await bilgi(page);
  expect([r.hak, r.ileti]).toEqual(['Kalan hak: 2', 'Boş! Kuyruk sağdan geliyor']);
  expect(r.soluk).toEqual([true, true, true, false, false, false, false]);
  await kupa(page, 1);
  expect((await bilgi(page)).o.kaldirilan).toEqual([3]);
  await kupa(page, 5);
  r = await bilgi(page);
  expect([r.o.hal, r.pet, r.odul, r.sikke]).toEqual(['bulundu', true, '+12', 32]);
  expect(r.ileti).toBe('Buldun! Kedi çok şaşırdı');
  await kupa(page, 6);
  expect((await bilgi(page)).sikke).toBe(32);
  await tikla(page, await s(page, () => window.__oyun.scene.getScene('KediKupasi').dugmeler.don.kutu));
  await sahneyeGec(page, 'Tezgah');
  expect(hatalar).toEqual([]);
});

test('3 boş kupa: kaybetti, hayvan görünür, ödül 0', async ({ page }) => {
  await ac(page, 6);
  for (const i of [0, 1, 2]) await kupa(page, i);
  const r = await bilgi(page);
  expect([r.o.hal, r.pet, r.odul, r.sikke, r.ileti]).toEqual(['bitti', true, '+0', 20, 'Kedi buradaymış!']);
});
