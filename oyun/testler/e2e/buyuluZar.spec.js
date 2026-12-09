// Mini oyun 5: Büyülü zar (2026-12-09). Tut / At / Dur; 3 atışta biter; ziyaretçi oynar; ödül bir kez.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec } from './yardimci.js';

function hataTopla(page) {
  const h = [];
  page.on('pageerror', (e) => h.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') h.push(m.text()); });
  return h;
}
const s = (page, f, a) => page.evaluate(f, a);
const bilgi = (page) => s(page, () => { const x = window.__oyun.scene.getScene('BuyuluZar'); return { t: x.tur, atis: x.atisYazisi.text, el: x.elYazisi.text, zel: x.ziyaretciElYazisi.text, ileti: x.iletiYazisi.text, odul: x.odulSayisi.text, sikke: window.__oyun.registry.get('durum').dukkan.sikke, doku: x.oyuncuZarlari.map((r) => r.texture.key), zgor: x.ziyaretciZarlari.every((r) => r.visible) }; });
async function tikla(page, k) {
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(60);
}
const dugme = async (page, ad) => tikla(page, await s(page, (a) => window.__oyun.scene.getScene('BuyuluZar').dugmeler[a].kutu, ad));
const zar = async (page, i) => tikla(page, await s(page, (j) => window.__oyun.scene.getScene('BuyuluZar').zarEkranda(j), i));
async function ac(page, zarlar) {
  await oyunuAc(page, '/?ekran=buyulu-zar');
  await page.waitForFunction(() => window.__oyun.scene.getScene('BuyuluZar')?.sys.isActive() && window.__oyun.scene.getScene('BuyuluZar').iletiYazisi);
  if (zarlar) await s(page, (z) => window.__oyun.scene.getScene('BuyuluZar').turuKur({ zarlar: z, tutulan: [false, false, false, false, false], atis: 1, hal: 'oyuncu', ziyaretci: null }), zarlar);
}

test('açılış: 5 zar atılmış, atış 1 / 3, ziyaretçi bekliyor; konsol temiz', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page);
  const r = await bilgi(page);
  expect(r.t.zarlar.length).toBe(5);
  expect(r.doku).toEqual(r.t.zarlar.map((z) => `zar-kemik-${z}`));
  expect([r.atis, r.zel, r.zgor]).toEqual(['1 / 3', 'bekliyor…', false]);
  expect(await s(page, () => window.__oyun.registry.get('durum').dukkan.ziyaretci.hal)).toBe('oynandi');
  expect(hatalar).toEqual([]);
});

test('zara tıkla: tutulur; At tutulanı değiştirmez; 3. atışta biter, ziyaretçi zarları görünür', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page, [6, 6, 6, 2, 1]);
  for (const i of [0, 1, 2]) await zar(page, i);
  expect((await bilgi(page)).t.tutulan).toEqual([true, true, true, false, false]);
  await dugme(page, 'at');
  let r = await bilgi(page);
  expect(r.t.zarlar.slice(0, 3)).toEqual([6, 6, 6]);
  expect(r.atis).toBe('2 / 3');
  await dugme(page, 'at');
  r = await bilgi(page);
  expect(r.t.hal).toBe('bitti');
  expect(r.zgor).toBe(true);
  expect(r.t.zarlar.slice(0, 3)).toEqual([6, 6, 6]);
  expect(['Üçlü', 'Full', 'Dörtlü', 'Beşli']).toContain(r.el);
  expect(r.odul).toMatch(/^\+(0|4|12)$/);
  await dugme(page, 'at'); // bitince bir şey yapmaz
  expect((await bilgi(page)).t).toEqual(r.t);
  expect(hatalar).toEqual([]);
});

test('Dur ile beşli: kazandı, +12 bir kez; Tezgâha dön', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page, [4, 4, 4, 4, 4]);
  // ziyaretçinin de beşli yapma ihtimali çok küçük; yine de sonuca göre sikkeyi doğrula
  await dugme(page, 'dur');
  const r = await bilgi(page);
  expect(r.t.hal).toBe('bitti');
  expect(r.el).toBe('Beşli');
  const beklenen = r.zel === 'Beşli' ? 24 : 32;
  expect(r.sikke).toBe(beklenen);
  await dugme(page, 'dur');
  expect((await bilgi(page)).sikke).toBe(beklenen);
  await dugme(page, 'don');
  await sahneyeGec(page, 'Tezgah');
  expect(hatalar).toEqual([]);
});
