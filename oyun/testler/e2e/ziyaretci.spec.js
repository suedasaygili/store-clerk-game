// Mini oyunlar: pencere boşken ziyaretçi gelir, oyun teklif eder (2026-12-09).
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec, bakisaGec, tezgahKutusunaTikla } from './yardimci.js';

function hataTopla(page) {
  const h = [];
  page.on('pageerror', (e) => h.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') h.push(m.text()); });
  return h;
}
const tz = (page, f) => page.evaluate(f);
async function kutuyaTikla(page, k) {
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(100);
}
async function ac(page) {
  await oyunuAc(page, '/?ekran=ziyaretci');
  await sahneyeGec(page, 'Tezgah');
  await bakisaGec(page, 'pencere');
}

test('pencere boşken ziyaretçi pencerede, balonu var (ileti rafı söylemeye devam eder); pencereye tıklayınca teklif kartı', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page);
  const r = await tz(page, () => { const s = window.__oyun.scene.getScene('Tezgah'); return { var: s.ziyaretciVar, balon: s.ziyaretciBalonu?.text, ileti: s.iletiYazisi.text, musteri: Boolean(s.dk.musteriResmi) }; });
  expect(r).toEqual({ var: true, balon: '♦ Oyun?', ileti: 'Raftan bir eşya seç: gelen tepsisine konur', musteri: true });
  await tezgahKutusunaTikla(page, 'pencereKutusu');
  await page.waitForTimeout(100);
  const t = await tz(page, () => { const s = window.__oyun.scene.getScene('Tezgah'); return { g: s.teklif.gorunur, soz: s.teklif.soz }; });
  expect(t.g).toBe(true);
  expect(t.soz).toBe('"Elimde tamir edilecek bir şey yok, ama bir el Rün 21 oynayalım mı? Kazanırsan 12 sikke senin."');
  expect(hatalar).toEqual([]);
});

test('Şimdi değil: ziyaretçi gider, pencere boş, ileti; sikke aynı', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page);
  await tezgahKutusunaTikla(page, 'pencereKutusu');
  await kutuyaTikla(page, await tz(page, () => window.__oyun.scene.getScene('Tezgah').teklif.reddet));
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.sys.isActive() && window.__oyun.registry.get('durum').dukkan.ziyaretci.hal === 'gitti');
  await page.waitForTimeout(150);
  const r = await tz(page, () => { const s = window.__oyun.scene.getScene('Tezgah'); return { var: s.ziyaretciVar, ileti: s.iletiYazisi.text, sikke: window.__oyun.registry.get('durum').dukkan.sikke, musteri: Boolean(s.dk.musteriResmi) }; });
  expect(r).toEqual({ var: false, ileti: 'Ziyaretçi el salladı: başka zaman uğrayacak', sikke: 20, musteri: false });
  expect(hatalar).toEqual([]);
});

test('Oyna ›: Rün 21 açılır; tezgâha dönünce ziyaretçi yok', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page);
  await tezgahKutusunaTikla(page, 'pencereKutusu');
  await kutuyaTikla(page, await tz(page, () => window.__oyun.scene.getScene('Tezgah').teklif.oyna));
  await sahneyeGec(page, 'Run21');
  expect(await tz(page, () => window.__oyun.registry.get('durum').dukkan.ziyaretci.hal)).toBe('oynandi');
  const k = await tz(page, () => window.__oyun.scene.getScene('Run21').dugmeler.don.kutu);
  await kutuyaTikla(page, k);
  await sahneyeGec(page, 'Tezgah');
  await page.waitForTimeout(150);
  expect(await tz(page, () => window.__oyun.scene.getScene('Tezgah').ziyaretciVar)).toBe(false);
  expect(hatalar).toEqual([]);
});

test('kart açıkken dünyaya tıklama boşa gider (raftaki eşya seçilmez)', async ({ page }) => {
  await ac(page);
  await tezgahKutusunaTikla(page, 'pencereKutusu');
  const raf = await tz(page, () => window.__oyun.scene.getScene('Tezgah').rafKutulari[0].kutu);
  await kutuyaTikla(page, raf);
  expect(await tz(page, () => window.__oyun.registry.get('durum').esya)).toBeNull();
});
