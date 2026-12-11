// Yan duvarlara süs (2026-12-10): arka odanın ve çatı katının yan duvarları da Düzenle'de süslenir (parmakla da:
// `npm run e2e:dokunmatik`). Tasarım: docs/superpowers/specs/2026-12-10-yan-duvar-susleri-design.md
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec, durum, gorunenRenk } from './yardimci.js';
import { susGorunumu } from '../../src/tezgah/susCiz.js';

const sahne = (page, ad, alan) => page.evaluate(([a, b]) => window.__oyun.scene.getScene(a)[b], [ad, alan]);
const rgb = (renk) => [16, 8, 0].map((b) => (renk >> b) & 255);
function testRengi(id) {
  const c = susGorunumu(id, 0);
  let renk = null;
  c.ciz((r, x, y, w = 1, h = 1) => { if (c.test[0] >= x && c.test[0] < x + w && c.test[1] >= y && c.test[1] < y + h) renk = r; });
  return renk;
}

async function ac(page) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await oyunuAc(page, '/?ekran=yan-duvar');
  await sahneyeGec(page, 'Tezgah');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.susKutulari?.['gitar-akustik']);
  await page.waitForTimeout(100);
  return hatalar;
}
async function duzenleAc(page, bolge) {
  await page.evaluate((b) => window.__oyun.scene.getScene('Tezgah').scene.start('Duzenle', { bolge: b }), bolge);
  await sahneyeGec(page, 'Duzenle');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Duzenle')?.susKutulari?.['gitar-akustik']);
  await page.waitForTimeout(100);
}
/** Süsü test noktasından tutup oyun noktası `hedef`e sürükler (araya ara adımlar). */
async function surukle(page, id, hedef) {
  const k = (await sahne(page, 'Duzenle', 'susKutulari'))[id];
  const a = await oyunNoktasi(page, k.test);
  const b = await oyunNoktasi(page, hedef);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 4 });
  await page.mouse.move(b.x, b.y, { steps: 4 });
  const golge = await sahne(page, 'Duzenle', 'golge');
  await page.mouse.up();
  await page.waitForTimeout(80);
  return golge;
}

test('?ekran=yan-duvar: odanın yan duvarlarındaki süsler perspektifle, ekranın kenarında çizilir; konsol temiz', async ({ page }) => {
  const hatalar = await ac(page);
  const kutular = await sahne(page, 'Tezgah', 'susKutulari');
  for (const id of ['gitar-simsek', 'gitar-akustik', 'duvar-rafi', 'kuzgun']) {
    const k = kutular[id];
    expect(k.x >= 0 && k.x + k.w <= 1320, id).toBe(true);
    expect(k.x + k.w <= 280 || k.x >= 1040, `${id} yan duvarda (ekranın kenarında)`).toBe(true);
    expect(await gorunenRenk(page, k.test), id).toEqual(rgb(testRengi(id)));
  }
  expect(kutular['gitar-akustik'].w).toBeLessThan(17 * 4); // yandan sıkışık görünür
  expect(hatalar).toEqual([]);
});

test('Düzenle: süs yan duvardan arka duvara, oradan öbür yan duvara taşınır; konunca orada kalır', async ({ page }) => {
  const hatalar = await ac(page);
  await duzenleAc(page, 'oda');
  // sağ yan duvardaki gitar arka duvarın ortasına
  let g = await surukle(page, 'gitar-akustik', { x: 660, y: 72 + 120 });
  expect(g).toMatchObject({ id: 'gitar-akustik', tamam: true });
  let y = (await durum(page)).dukkan.yerlesim['gitar-akustik'];
  expect(y.x).toBeGreaterThan(442);
  expect(y.x).toBeLessThan(688);
  // sol yan duvara, şimşek gitarın önüne (merdivenin arkası; uzun duvar, Sueda 2026-12-11)
  g = await surukle(page, 'gitar-akustik', { x: 150, y: 72 + 200 });
  expect(g).toMatchObject({ id: 'gitar-akustik', tamam: true });
  y = (await durum(page)).dukkan.yerlesim['gitar-akustik'];
  expect(y.x).toBeGreaterThanOrEqual(1000);
  expect(y.x + 17).toBeLessThanOrEqual(1048); // şimşeğin önünde
  // şimşeğin üstüne bırakmak olmaz: ileti nedenini söyler, yerinde kalır
  const once = y;
  const sim = (await sahne(page, 'Duzenle', 'susKutulari'))['gitar-simsek'];
  g = await surukle(page, 'gitar-akustik', sim.test);
  expect(g).toMatchObject({ id: 'gitar-akustik', tamam: false });
  expect(await sahne(page, 'Duzenle', 'iletiYazisi')).toBe('Başka bir süsün üstüne gelir');
  expect((await durum(page)).dukkan.yerlesim['gitar-akustik']).toEqual(once);
  // sağ yan duvara geri: ekranın sağ kenarına
  g = await surukle(page, 'gitar-akustik', { x: 1080, y: 72 + 120 });
  expect(g).toMatchObject({ id: 'gitar-akustik', tamam: true });
  y = (await durum(page)).dukkan.yerlesim['gitar-akustik'];
  expect(y.x).toBeGreaterThanOrEqual(1100);
  expect(y.x).toBeLessThan(1176);
  expect(await sahne(page, 'Duzenle', 'iletiYazisi')).toBe('Konuldu');
  // Tezgâh'ta da yan duvarda çizilir
  await page.evaluate(() => window.__oyun.scene.getScene('Duzenle').scene.start('Tezgah', {}));
  await sahneyeGec(page, 'Tezgah');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.susKutulari?.['gitar-akustik']);
  await page.waitForTimeout(100);
  const k = (await sahne(page, 'Tezgah', 'susKutulari'))['gitar-akustik'];
  expect(k.x).toBeGreaterThanOrEqual(1040);
  expect(hatalar).toEqual([]);
});

test('Düzenle: yan duvarda süs başka süsün üstüne konmaz; eski yerine döner', async ({ page }) => {
  const hatalar = await ac(page);
  await duzenleAc(page, 'oda');
  const once = (await durum(page)).dukkan.yerlesim['gitar-akustik'];
  // gitarı kuzgunun üstüne bırak: çakışır
  const kuz = (await sahne(page, 'Duzenle', 'susKutulari')).kuzgun;
  const g = await surukle(page, 'gitar-akustik', { x: kuz.test.x, y: kuz.test.y + 4 });
  expect(g.tamam).toBe(false);
  expect((await durum(page)).dukkan.yerlesim['gitar-akustik']).toEqual(once);
  expect(hatalar).toEqual([]);
});

test('Düzenle çatıda: vitray sol diz duvarından sağ diz duvarına taşınır', async ({ page }) => {
  const hatalar = await ac(page);
  await duzenleAc(page, 'cati');
  const g = await surukle(page, 'vitray-ay', { x: 1095, y: 320 }); // sağ diz duvarının arka köşeye yakın yeri
  expect(g).toMatchObject({ id: 'vitray-ay', tamam: true });
  const y = (await durum(page)).dukkan.yerlesim['vitray-ay'];
  expect(y.x).toBeGreaterThanOrEqual(1300);
  expect(y.x + 24).toBeLessThanOrEqual(1384);
  expect(hatalar).toEqual([]);
});
