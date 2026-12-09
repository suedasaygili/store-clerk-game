// Mini oyun 8: Sikke çevir (2026-12-09). Yazı/Tura; sikke döner; kese katlanır ya da boşalır; Keseyi al; ödül bir kez.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec } from './yardimci.js';

function hataTopla(page) {
  const h = [];
  page.on('pageerror', (e) => h.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') h.push(m.text()); });
  return h;
}
const s = (page, f, a) => page.evaluate(f, a);
const bilgi = (page) => s(page, () => { const x = window.__oyun.scene.getScene('SikkeCevir'); return { o: x.oyun, donuyor: x.donuyor, kese: x.keseYazisi.text, ileti: x.iletiYazisi.text, odul: x.odulSayisi.text, sikke: window.__oyun.registry.get('durum').dukkan.sikke, doku: x.sikke.texture.key }; });
async function dugme(page, ad) {
  const k = await s(page, (a) => window.__oyun.scene.getScene('SikkeCevir').dugmeler[a].kutu, ad);
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(60);
}
async function ac(page) {
  await oyunuAc(page, '/?ekran=sikke-cevir');
  await page.waitForFunction(() => window.__oyun.scene.getScene('SikkeCevir')?.sys.isActive() && window.__oyun.scene.getScene('SikkeCevir').iletiYazisi);
  await s(page, () => { window.__oyun.scene.getScene('SikkeCevir').sureCarpani = 0.2; });
}
// Sonucu sabitlemek için: sahnenin sec'ini belirli rastgeleyle çağır (düğme yolunu ayrıca deneriz)
const sec = (page, tahmin, r) => s(page, ({ t, r: v }) => window.__oyun.scene.getScene('SikkeCevir').sec(t, () => v), { t: tahmin, r });
const bekle = (page) => page.waitForFunction(() => !window.__oyun.scene.getScene('SikkeCevir').donuyor, null, { timeout: 4000 });

test('açılış: kese 3, Yazı mı tura mı; konsol temiz; düğmeyle çevirince sikke döner', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page);
  let r = await bilgi(page);
  expect([r.kese, r.ileti, r.sikke]).toEqual(['3', 'Yazı mı tura mı?', 20]);
  await dugme(page, 'yazi');
  r = await bilgi(page);
  expect([r.donuyor, r.ileti, r.o.cevirme]).toEqual([true, 'Sikke dönüyor…', 1]);
  await bekle(page);
  r = await bilgi(page);
  expect(r.doku).toBe(`sikke-cevir-${r.o.son.yuz}`);
  expect(r.kese).toBe(r.o.son.dogru ? '6' : '0');
  expect(hatalar).toEqual([]);
});

test('bil, bil, keseyi al: +12; bitince düğmeler işlemez; Tezgâha dön', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page);
  await sec(page, 'yazi', 0.1); await bekle(page);
  expect((await bilgi(page)).ileti).toBe('Yazı geldi! Kese 6: devam mı, al mı?');
  await sec(page, 'tura', 0.9); await bekle(page);
  await dugme(page, 'al');
  const r = await bilgi(page);
  expect([r.kese, r.ileti, r.odul, r.sikke]).toEqual(['12', 'Keseyi aldın', '+12', 32]);
  await dugme(page, 'yazi');
  expect((await bilgi(page)).sikke).toBe(32);
  await dugme(page, 'don');
  await sahneyeGec(page, 'Tezgah');
  expect(hatalar).toEqual([]);
});

test('bilemezsen kese boşalır: ödül 0, kendi sikken aynı', async ({ page }) => {
  await ac(page);
  await sec(page, 'yazi', 0.1); await bekle(page);
  await sec(page, 'yazi', 0.9); await bekle(page);
  const r = await bilgi(page);
  expect([r.kese, r.ileti, r.odul, r.sikke]).toEqual(['0', 'Tura geldi: kese ziyaretçiye döndü', '+0', 20]);
});

test('üç kez bilince kese 24 kendiliğinden alınır', async ({ page }) => {
  await ac(page);
  for (let i = 0; i < 3; i++) { await sec(page, 'tura', 0.9); await bekle(page); }
  const r = await bilgi(page);
  expect([r.kese, r.ileti, r.sikke]).toEqual(['24', 'Tura geldi! Kese doldu', 44]);
});
