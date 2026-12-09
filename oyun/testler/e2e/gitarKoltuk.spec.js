// Gitar ve Cadılar Bayramı koltukları (2026-12-09): koltuklar arka odada 4 yönlü, gitarlar pencere görünümünde duvarda.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec, durum, gorunenRenk } from './yardimci.js';
import { testRengi, susGorunumu } from '../../src/tezgah/susCiz.js';

const KOLTUKLAR = ['seytan-koltuk', 'hayalet-koltuk', 'frankenstein-koltuk', 'goz-koltuk'];
const s = (page, alan) => page.evaluate((a) => window.__oyun.scene.getScene('Tezgah')[a], alan);
const rgb = (renk) => [16, 8, 0].map((b) => (renk >> b) & 255);
function gorunumRengi(id, yon) {
  const c = susGorunumu(id, yon);
  let renk = null;
  c.ciz((r, x, y, w = 1, h = 1) => { if (c.test[0] >= x && c.test[0] < x + w && c.test[1] >= y && c.test[1] < y + h) renk = r; });
  return renk;
}
async function tikla(page, k) {
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(80);
}
async function ac(page) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await oyunuAc(page, '/?ekran=gitar-koltuk');
  await sahneyeGec(page, 'Tezgah');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.odaDugmesi && window.__oyun.scene.getScene('Tezgah').susKutulari?.['goz-koltuk']);
  await page.waitForTimeout(100);
  return hatalar;
}
const kaymaBitsin = (page) => page.waitForFunction(() => !window.__oyun.scene.getScene('Tezgah').kayiyor);

test('?ekran=gitar-koltuk: dört yeni koltuk odanın zemininde çizilir; konsol temiz', async ({ page }) => {
  const hatalar = await ac(page);
  const kutular = await s(page, 'susKutulari');
  for (const id of KOLTUKLAR) {
    const k = kutular[id];
    expect(k.x >= 0 && k.x + k.w <= 1320, id).toBe(true);
    expect(await gorunenRenk(page, k.test), id).toEqual(rgb(testRengi(id)));
  }
  expect(hatalar).toEqual([]);
});

test('koltuklar döndürülünce yandan, arkadan, öbür yandan çizilir', async ({ page }) => {
  const hatalar = await ac(page);
  for (const yon of [1, 2, 3]) {
    await page.evaluate((y) => {
      const d = window.__oyun.registry.get('durum');
      const yerlesim = { ...d.dukkan.yerlesim };
      for (const id of ['seytan-koltuk', 'hayalet-koltuk', 'frankenstein-koltuk', 'goz-koltuk']) yerlesim[id] = { ...yerlesim[id], yon: y };
      window.__oyun.registry.set('durum', { ...d, dukkan: { ...d.dukkan, yerlesim } });
      window.__oyun.scene.getScene('Tezgah').scene.restart({});
    }, yon);
    await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.sys.isActive() && window.__oyun.scene.getScene('Tezgah').susKutulari?.['goz-koltuk']);
    await page.waitForTimeout(100);
    const kutular = await s(page, 'susKutulari');
    for (const id of KOLTUKLAR) expect(await gorunenRenk(page, kutular[id].test), `${id} ${yon}`).toEqual(rgb(gorunumRengi(id, yon)));
  }
  expect(hatalar).toEqual([]);
});

test('Katalog Duvar sekmesinden gitar alınır, pencere görünümünde duvarda asılı çizilir', async ({ page }) => {
  const hatalar = await ac(page);
  await tikla(page, (await s(page, 'odaDugmesi')).kutu); // Pencere ↻
  await kaymaBitsin(page);
  for (const id of ['gitar-simsek', 'gitar-akustik']) {
    const k = (await s(page, 'susKutulari'))[id];
    expect(await gorunenRenk(page, k.test), id).toEqual(rgb(testRengi(id)));
  }
  await tikla(page, await s(page, 'katalogDugmesi'));
  await tikla(page, (await s(page, 'katalog')).sekmeler.find((x) => x.id === 'C').kutu);
  let alindi = false;
  for (let i = 0; i < 6 && !alindi; i += 1) {
    const kat = await s(page, 'katalog');
    const kart = kat.kartlar.find((x) => x.id === 'gitar-yildiz');
    if (kart) { expect(kart.fiyat ?? 64).toBe(64); await tikla(page, kart.dugme); alindi = true; } else await tikla(page, kat.ileri);
  }
  await page.waitForFunction(() => window.__oyun.registry.get('durum').dukkan.yerlesim?.['gitar-yildiz']);
  expect((await durum(page)).dukkan.sikke).toBe(3 * 64);
  await tikla(page, (await s(page, 'katalog')).kapat);
  await page.waitForTimeout(100);
  const k = (await s(page, 'susKutulari'))['gitar-yildiz'];
  const yer = (await durum(page)).dukkan.yerlesim['gitar-yildiz'];
  const duvarda = (yer.x >= 70 && yer.x + 18 <= 118) || (yer.x >= 212 && yer.x + 18 <= 260);
  expect(duvarda, JSON.stringify(yer)).toBe(true);
  expect(await gorunenRenk(page, k.test)).toEqual(rgb(testRengi('gitar-yildiz')));
  expect(hatalar).toEqual([]);
});
