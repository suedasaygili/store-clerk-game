// Mini oyun 11: Takas pazarlığı (2026-12-09). − / + fiyat, Teklif et; yüz ipucu; anlaşma ya da 3 retle gider.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec } from './yardimci.js';

function hataTopla(page) {
  const h = [];
  page.on('pageerror', (e) => h.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') h.push(m.text()); });
  return h;
}
const s = (page, f, a) => page.evaluate(f, a);
const bilgi = (page) => s(page, () => { const x = window.__oyun.scene.getScene('TakasPazarligi'); return { o: x.oyun, fiyat: x.fiyatYazisi.text, balon: x.balonYazisi.text, yuz: x.ziyaretci.texture.key, ileti: x.iletiYazisi.text, odul: x.odulSayisi.text, sikke: window.__oyun.registry.get('durum').dukkan.sikke }; });
async function dugme(page, ad) {
  const k = await s(page, (a) => window.__oyun.scene.getScene('TakasPazarligi').dugmeler[a].kutu, ad);
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(60);
}
async function ac(page, sinir) {
  await oyunuAc(page, '/?ekran=takas-pazarligi');
  await page.waitForFunction(() => window.__oyun.scene.getScene('TakasPazarligi')?.sys.isActive() && window.__oyun.scene.getScene('TakasPazarligi').iletiYazisi);
  if (sinir) await s(page, (n) => window.__oyun.scene.getScene('TakasPazarligi').oyunuKur({ sinir: n, fiyat: 16, teklifler: [], hal: 'pazarlik' }), sinir);
}

test('açılış: fiyat 16, balon soruyor; + / − fiyatı değiştirir; konsol temiz', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page, 14);
  let r = await bilgi(page);
  expect([r.fiyat, r.balon, r.ileti]).toEqual(['16', 'Bu biblo ne kadar?', 'Kalan teklif: 3']);
  expect(r.yuz).toMatch(/-normal$/);
  await dugme(page, 'arti'); await dugme(page, 'arti');
  expect((await bilgi(page)).fiyat).toBe('20');
  await dugme(page, 'eksi');
  expect((await bilgi(page)).fiyat).toBe('18');
  expect(await s(page, () => window.__oyun.registry.get('durum').dukkan.ziyaretci.hal)).toBe('oynandi');
  expect(hatalar).toEqual([]);
});

test('yüksek teklif: yüz ipucu verir; sonra anlaşma: fiyat kadar sikke bir kez; Tezgâha dön', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page, 14);
  for (let i = 0; i < 4; i++) await dugme(page, 'arti'); // 24
  await dugme(page, 'teklif');
  let r = await bilgi(page);
  expect([r.balon, r.ileti]).toEqual(['Olmaz! Çok pahalı.', 'Kalan teklif: 2']);
  expect(r.yuz).toMatch(/-sabirsiz$/);
  for (let i = 0; i < 3; i++) await dugme(page, 'eksi'); // 18
  await dugme(page, 'teklif');
  r = await bilgi(page);
  expect(r.balon).toBe('Hmm… neredeyse.');
  expect(r.yuz).toMatch(/-memnun$/);
  await dugme(page, 'eksi'); await dugme(page, 'eksi'); // 14
  await dugme(page, 'teklif');
  r = await bilgi(page);
  expect([r.o.hal, r.ileti, r.odul, r.sikke]).toEqual(['anlasma', 'Sattın! 14 sikke', '+14', 34]);
  expect(r.yuz).toMatch(/-mutlu$/);
  await dugme(page, 'teklif');
  expect((await bilgi(page)).sikke).toBe(34);
  await dugme(page, 'don');
  await sahneyeGec(page, 'Tezgah');
  expect(hatalar).toEqual([]);
});

test('3 ret: ziyaretçi üzgün gider, sınırı söylenir, ödül 0', async ({ page }) => {
  await ac(page, 6);
  for (let i = 0; i < 3; i++) await dugme(page, 'teklif');
  const r = await bilgi(page);
  expect([r.o.hal, r.ileti, r.odul, r.sikke, r.balon]).toEqual(['gitti', 'Ziyaretçi gitti (en çok 6 verirdi)', '+0', 20, 'Yazık… başka zaman.']);
  expect(r.yuz).toMatch(/-uzgun$/);
});
