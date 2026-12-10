// Mini oyun 6: Yüksek mi alçak mı (2026-12-09). Yüksek/Alçak; 6 tahmin; geçmiş; ödül bir kez.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec } from './yardimci.js';

function hataTopla(page) {
  const h = [];
  page.on('pageerror', (e) => h.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') h.push(m.text()); });
  return h;
}
const s = (page, f, a) => page.evaluate(f, a);
const bilgi = (page) => s(page, () => { const x = window.__oyun.scene.getScene('YuksekAlcak'); return { buyuk: x.buyukKart.sayi.text, gecmis: x.gecmis.length, tahmin: x.tahminYazisi.text, dogru: x.dogruYazisi.text, ileti: x.iletiYazisi.text, odul: x.odulSayisi.text, sikke: window.__oyun.registry.get('durum').dukkan.sikke }; });
async function dugme(page, ad) {
  const k = await s(page, (a) => window.__oyun.scene.getScene('YuksekAlcak').dugmeler[a].kutu, ad);
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(60);
}
async function ac(page, deste) {
  await oyunuAc(page, '/?ekran=yuksek-alcak');
  await page.waitForFunction(() => window.__oyun.scene.getScene('YuksekAlcak')?.sys.isActive() && window.__oyun.scene.getScene('YuksekAlcak').iletiYazisi);
  if (deste) await s(page, (d) => window.__oyun.scene.getScene('YuksekAlcak').oyunuKur({ deste: d, sira: 0, tahminler: [] }), deste);
}
const DESTE = [10, 15, 3, 7, 20, 1, 12, 0, 2];

test('açılış: büyük kartta sayı, 0 / 6; konsol temiz', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page, DESTE);
  const r = await bilgi(page);
  expect([r.buyuk, r.tahmin, r.dogru, r.ileti]).toEqual(['10', '0 / 6', '0', 'Açık kart 10. Sıradaki?']);
  expect(await s(page, () => window.__oyun.registry.get('durum').dukkan.ziyaretci.hal)).toBe('oynandi');
  expect(hatalar).toEqual([]);
});

test('tahmin: kart açılır, geçmişe eklenir; doğru/yanlış sayılır', async ({ page }) => {
  await ac(page, DESTE);
  await dugme(page, 'yuksek');
  let r = await bilgi(page);
  expect([r.buyuk, r.tahmin, r.dogru, r.ileti]).toEqual(['15', '1 / 6', '1', '15 geldi: bildin!']);
  const once = r.gecmis;
  await dugme(page, 'yuksek');
  r = await bilgi(page);
  expect([r.buyuk, r.dogru, r.ileti]).toEqual(['3', '1', '3 geldi: olmadı']);
  expect(r.gecmis).toBeGreaterThan(once);
});

test('6 tahmin, 5 doğru: kazandı, +12 bir kez; düğmeler kapanır; Tezgâha dön', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page, DESTE);
  // 10→15 ▲ ✓, 15→3 ▼ ✓, 3→7 ▲ ✓, 7→20 ▲ ✓, 20→1 ▼ ✓, 1→12 ▼ ✗
  for (const ad of ['yuksek', 'alcak', 'yuksek', 'yuksek', 'alcak', 'alcak']) await dugme(page, ad);
  const r = await bilgi(page);
  expect([r.tahmin, r.dogru, r.odul, r.sikke]).toEqual(['6 / 6', '5', '+12', 32]);
  expect(r.ileti).toBe('12 geldi: olmadı · Kazandın! Fal seni seviyor');
  await dugme(page, 'yuksek');
  expect((await bilgi(page)).sikke).toBe(32);
  expect((await bilgi(page)).buyuk).toBe('12');
  await dugme(page, 'don');
  await sahneyeGec(page, 'Tezgah');
  expect(hatalar).toEqual([]);
});
