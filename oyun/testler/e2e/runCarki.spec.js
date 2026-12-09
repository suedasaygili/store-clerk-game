// Mini oyun 9: Rün çarkı (2026-12-09). Çevir → Durdur → 540° sonra durur; ödül okun dilimi; Tekrar; ödül bir kez.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec } from './yardimci.js';

function hataTopla(page) {
  const h = [];
  page.on('pageerror', (e) => h.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') h.push(m.text()); });
  return h;
}
const s = (page, f, a) => page.evaluate(f, a);
const bilgi = (page) => s(page, () => { const x = window.__oyun.scene.getScene('RunCarki'); return { o: x.oyun, aci: x.aci, carkAci: x.cark.angle, yavas: x.yavasliyor, ileti: x.iletiYazisi.text, odul: x.odulSayisi.text, sikke: window.__oyun.registry.get('durum').dukkan.sikke }; });
async function dugme(page, ad) {
  const k = await s(page, (a) => window.__oyun.scene.getScene('RunCarki').dugmeler[a].kutu, ad);
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(60);
}
async function ac(page) {
  await oyunuAc(page, '/?ekran=run-carki');
  await page.waitForFunction(() => window.__oyun.scene.getScene('RunCarki')?.sys.isActive() && window.__oyun.scene.getScene('RunCarki').iletiYazisi);
  await s(page, () => { window.__oyun.scene.getScene('RunCarki').sureCarpani = 0.15; });
}
const bekle = (page) => page.waitForFunction(() => !window.__oyun.scene.getScene('RunCarki').yavasliyor, null, { timeout: 4000 });
// Dönerken açıyı sabitle, sonra Durdur'a bas: sonuç belirlenir
const acidaDurdur = async (page, aci) => { await s(page, (a) => { const x = window.__oyun.scene.getScene('RunCarki'); x.oyunuKur(x.oyun, a); x.yavasliyor = false; }, aci); await s(page, () => window.__oyun.scene.getScene('RunCarki').durdur()); await bekle(page); };

test('açılış ve dönme: Çevir ile açı artar; Durdur 540° sonra durur; konsol temiz', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page);
  expect((await bilgi(page)).ileti).toBe('Çarkı çevir');
  await dugme(page, 'cevir');
  await page.waitForTimeout(200);
  const once = await bilgi(page);
  expect(once.o.hal).toBe('donuyor');
  expect(once.aci).toBeGreaterThan(0);
  await dugme(page, 'durdur');
  const basis = (await bilgi(page)).o; // durdur kuralı bitince işler
  await bekle(page);
  const r = await bilgi(page);
  expect(r.o.son.aci - r.aci).toBe(0);
  expect(r.o.son.aci).toBeGreaterThanOrEqual(once.aci + 540);
  expect(r.o.cevirme).toBe(1);
  expect(basis).toBeTruthy();
  expect(hatalar).toEqual([]);
});

test('24 diliminde durunca +24 bir kez; Tezgâha dön', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page);
  await dugme(page, 'cevir');
  await acidaDurdur(page, 205 - 540);
  const r = await bilgi(page);
  expect([r.o.hal, r.ileti, r.odul, r.sikke]).toEqual(['bitti', '24 sikke!', '+24', 44]);
  await dugme(page, 'cevir');
  expect((await bilgi(page)).sikke).toBe(44);
  await dugme(page, 'don');
  await sahneyeGec(page, 'Tezgah');
  expect(hatalar).toEqual([]);
});

test('↻ bir çevirme daha verir; sonra 2 sikke', async ({ page }) => {
  await ac(page);
  await dugme(page, 'cevir');
  await acidaDurdur(page, 20 - 540);
  let r = await bilgi(page);
  expect([r.o.hal, r.ileti]).toEqual(['hazir', '↻ Bir kez daha çevir!']);
  await dugme(page, 'cevir');
  await acidaDurdur(page, 350 - 540);
  r = await bilgi(page);
  expect([r.o.hal, r.odul, r.sikke]).toEqual(['bitti', '+2', 22]);
});
