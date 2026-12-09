// Mini oyun 2: Kazı kazan parşömen (2026-12-09). Sürükleyerek kazı; Hepsini aç; ödül bir kez; Tezgâha dön.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec } from './yardimci.js';

function hataTopla(page) {
  const h = [];
  page.on('pageerror', (e) => h.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') h.push(m.text()); });
  return h;
}
const s = (page, f, a) => page.evaluate(f, a);
async function dugme(page, ad) {
  const k = await s(page, (a) => window.__oyun.scene.getScene('KaziKazan').dugmeler[a].kutu, ad);
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(80);
}
const ortu = () => Array.from({ length: 9 }, () => Array(36).fill(true));
const KAZANAN = ['ay', 'run', 'ay', 'sikke', 'ay', 'iksir', 'kristal', 'yildiz', 'run'];
const BOS = ['ay', 'run', 'ay', 'sikke', 'kristal', 'iksir', 'kristal', 'yildiz', 'run'];
async function ac(page, semboller) {
  await oyunuAc(page, '/?ekran=kazi-kazan');
  await page.waitForFunction(() => window.__oyun.scene.getScene('KaziKazan')?.sys.isActive() && window.__oyun.scene.getScene('KaziKazan').iletiYazisi);
  if (semboller) await s(page, ({ sm, o }) => window.__oyun.scene.getScene('KaziKazan').kartiKur({ semboller: sm, ortu: o }), { sm: semboller, o: ortu() });
}

test('açılış: 9 tozlu kutu, ileti 0 / 9; konsol temiz', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page);
  const r = await s(page, () => { const x = window.__oyun.scene.getScene('KaziKazan'); return { n: x.kart.semboller.length, tozlu: x.kart.ortu.flat().every(Boolean), ileti: x.iletiYazisi.text, hal: window.__oyun.registry.get('durum').dukkan.ziyaretci.hal }; });
  expect(r).toEqual({ n: 9, tozlu: true, ileti: 'Açılan kutu: 0 / 9', hal: 'oynandi' });
  expect(hatalar).toEqual([]);
});

test('fareyle sürükleyince ilk kutu kazınır ve açılır; komşu kutu tozlu kalır', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page, BOS);
  const k = await s(page, () => { const x = window.__oyun.scene.getScene('KaziKazan'); return x.kutuEkranda(0); });
  for (let y = k.y + 6; y < k.y + k.h; y += 20) {
    const a = await oyunNoktasi(page, { x: k.x + 4, y });
    const b = await oyunNoktasi(page, { x: k.x + k.w - 4, y });
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.move(b.x, b.y, { steps: 6 });
    await page.mouse.up();
  }
  const r = await s(page, () => { const x = window.__oyun.scene.getScene('KaziKazan'); return { ilk: x.kart.ortu[0].filter((v) => !v).length, komsu: x.kart.ortu[1].every(Boolean), ileti: x.iletiYazisi.text }; });
  expect(r.ilk).toBeGreaterThanOrEqual(26); // %70 = 25.2 hücre
  expect(r.komsu).toBe(true);
  expect(r.ileti).toBe('Açılan kutu: 1 / 9');
  expect(hatalar).toEqual([]);
});

test('Hepsini aç → kazandı: +12 sikke bir kez; Tezgâha dön', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page, KAZANAN);
  await dugme(page, 'ac');
  const r = await s(page, () => { const x = window.__oyun.scene.getScene('KaziKazan'); return { ileti: x.iletiYazisi.text, odul: x.odulSayisi.text, sikke: window.__oyun.registry.get('durum').dukkan.sikke, sayac: x.sikkeYazisi.text }; });
  expect(r).toEqual({ ileti: 'Kazandın! Üç aynı sembol', odul: '+12', sikke: 32, sayac: '32' });
  await dugme(page, 'ac');
  expect(await s(page, () => window.__oyun.registry.get('durum').dukkan.sikke)).toBe(32);
  await dugme(page, 'don');
  await sahneyeGec(page, 'Tezgah');
  expect(hatalar).toEqual([]);
});

test('Hepsini aç → boş parşömen: ödül 0, sikke aynı', async ({ page }) => {
  await ac(page, BOS);
  await dugme(page, 'ac');
  const r = await s(page, () => { const x = window.__oyun.scene.getScene('KaziKazan'); return { ileti: x.iletiYazisi.text, odul: x.odulSayisi.text, sikke: window.__oyun.registry.get('durum').dukkan.sikke }; });
  expect(r).toEqual({ ileti: 'Bu parşömen boş çıktı', odul: '+0', sikke: 20 });
});
