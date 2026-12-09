// Çatı katı (dükkân genişletme 2, gece modu): odadaki merdivenle açılır ve çıkılır; odanın üstünde dördüncü bakış.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec, durum } from './yardimci.js';

const s = (page, alan) => page.evaluate((a) => window.__oyun.scene.getScene('Tezgah')[a], alan);
const kamera = (page) => page.evaluate(() => { const c = window.__oyun.scene.getScene('Tezgah').cameras.main; return { x: c.scrollX, y: c.scrollY }; });
const ileti = (page) => page.evaluate(() => window.__oyun.scene.getScene('Tezgah').iletiYazisi.text);
const kaymaBitsin = (page) => page.waitForFunction(() => !window.__oyun.scene.getScene('Tezgah').kayiyor);

async function ac(page, adres = '/?ekran=cati') {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await oyunuAc(page, adres);
  await sahneyeGec(page, 'Tezgah');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.odaDugmesi);
  return hatalar;
}
async function tikla(page, k) {
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
}
async function catiyiAc(page) {
  await tikla(page, await s(page, 'catiAcKutusu'));
  await page.waitForFunction(() => window.__oyun.registry.get('durum').dukkan.genisleme === 2);
  await sahneyeGec(page, 'Tezgah');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.catiDugmesi);
}

test('?ekran=cati: odada merdiven ve "Çatı katı" tabelası; çatı düğmesi yok; konsol temiz', async ({ page }) => {
  const hatalar = await ac(page);
  expect(await kamera(page)).toEqual({ x: 1600, y: 0 });
  const m = await s(page, 'merdivenKutusu');
  const t = await s(page, 'catiAcKutusu');
  expect(m.x).toBeGreaterThanOrEqual(0);
  expect(t.x).toBeGreaterThanOrEqual(0);
  expect(await s(page, 'catiDugmesi')).toBe(null);
  expect(hatalar).toEqual([]);
});

test('sikke yetmezse çatı açılmaz, ileti ne kadar lazım olduğunu söyler', async ({ page }) => {
  await ac(page);
  await page.evaluate(() => { const d = window.__oyun.registry.get('durum'); window.__oyun.registry.set('durum', { ...d, dukkan: { ...d.dukkan, sikke: 100 } }); });
  await tikla(page, await s(page, 'merdivenKutusu'));
  await page.waitForTimeout(80);
  expect((await durum(page)).dukkan.genisleme).toBe(1);
  expect(await ileti(page)).toBe('Çatı katı için 20 sikke daha lazım');
});

test('tabelaya tıklayınca 120 sikkeyle açılır; düğme ve merdivenle çıkılır, ↓ ile inilir', async ({ page }) => {
  const hatalar = await ac(page);
  await catiyiAc(page);
  expect((await durum(page)).dukkan.sikke).toBe(180);
  expect(await s(page, 'catiAcKutusu')).toBe(null);
  expect(await ileti(page)).toContain('Çatı katı açıldı');
  expect((await s(page, 'catiDugmesi')).yazi).toBe('Çatı katı ▲');
  await tikla(page, (await s(page, 'catiDugmesi')).kutu);
  await kaymaBitsin(page);
  expect(await kamera(page)).toEqual({ x: 1600, y: -520 });
  expect((await durum(page)).bakis).toBe('cati');
  expect((await s(page, 'catiDugmesi')).yazi).toBe('Arka oda ▼');
  expect(await ileti(page)).toContain('Çatı katı');
  await page.keyboard.press('ArrowDown');
  await kaymaBitsin(page);
  expect(await kamera(page)).toEqual({ x: 1600, y: 0 });
  await tikla(page, await s(page, 'merdivenKutusu')); // açık merdiven yukarı çıkarır
  await kaymaBitsin(page);
  expect((await durum(page)).bakis).toBe('cati');
  await tikla(page, (await s(page, 'odaDugmesi')).kutu); // Pencere ↻
  await kaymaBitsin(page);
  expect(await kamera(page)).toEqual({ x: 0, y: 0 });
  expect(await s(page, 'catiDugmesi')).toBe(null); // pencerede çatı düğmesi yok
  expect(hatalar).toEqual([]);
});

// --- Düzenle'de çatı katı (Görev 4) ---
const dk = (page, alan) => page.evaluate((a) => window.__oyun.scene.getScene('Duzenle')[a], alan);

test('Düzenle: görünüm düğmesi pencere › oda › çatı › pencere döner; çatıdaki koltuk sürüklenir ve çatı zemininde kalır', async ({ page }) => {
  const hatalar = await ac(page);
  await page.evaluate(() => {
    const d = window.__oyun.registry.get('durum');
    const dukkan = { ...d.dukkan, genisleme: 2, susler: ['kabak-koltuk'], yerlesim: { 'kabak-koltuk': { x: 500, y: -46 - 28 } } };
    window.__oyun.registry.set('durum', { ...d, dukkan });
    window.__oyun.scene.getScene('Tezgah').scene.start('Duzenle');
  });
  await sahneyeGec(page, 'Duzenle');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Duzenle')?.odaDugmesi);
  const kam = () => page.evaluate(() => { const c = window.__oyun.scene.getScene('Duzenle').cameras.main; return { x: c.scrollX, y: c.scrollY }; });
  expect((await dk(page, 'odaDugmesi')).yazi).toBe('Arka oda ▸');
  await tikla(page, (await dk(page, 'odaDugmesi')).kutu);
  expect(await kam()).toEqual({ x: 1600, y: 0 });
  expect((await dk(page, 'odaDugmesi')).yazi).toBe('Çatı katı ▲');
  await tikla(page, (await dk(page, 'odaDugmesi')).kutu);
  expect(await kam()).toEqual({ x: 1600, y: -520 });
  expect((await dk(page, 'odaDugmesi')).yazi).toBe('◂ Pencere');
  expect(await dk(page, 'iletiYazisi')).toContain('Çatı katı');
  const k = (await dk(page, 'susKutulari'))['kabak-koltuk'];
  expect(k.x).toBe(500 * 4 - 1600);
  expect(k.y).toBe(72 + (-46 - 28) * 4 + 520); // ekranda, kamera yukarı kaymış
  const a = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  const b = await oyunNoktasi(page, { x: k.x + k.w / 2 + 200, y: k.y + k.h / 2 + 80 });
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 4 });
  await page.mouse.move(b.x, b.y, { steps: 4 });
  expect(await dk(page, 'golge')).toMatchObject({ id: 'kabak-koltuk', tamam: true });
  await page.mouse.up();
  await page.waitForTimeout(80);
  const sonra = (await durum(page)).dukkan.yerlesim['kabak-koltuk'];
  expect(Math.abs(sonra.x - 550)).toBeLessThanOrEqual(4);
  expect(sonra.y + 28).toBe(-26); // 20 piksel öne, çatının zemininde
  // kutuya koyup çıkarınca (yeniden çizim) çatıda kalır
  await page.evaluate(() => window.__oyun.scene.getScene('Duzenle').scene.restart({ bolge: 'cati' }));
  await page.waitForFunction(() => window.__oyun.scene.getScene('Duzenle')?.odaDugmesi);
  expect(await kam()).toEqual({ x: 1600, y: -520 });
  await tikla(page, (await dk(page, 'odaDugmesi')).kutu);
  expect(await kam()).toEqual({ x: 0, y: 0 });
  expect((await dk(page, 'odaDugmesi')).yazi).toBe('Arka oda ▸');
  expect(hatalar).toEqual([]);
});

test('Tezgâh\'ta çatıdayken Düzenle çatıda açılır', async ({ page }) => {
  await ac(page);
  await catiyiAc(page);
  await tikla(page, (await s(page, 'catiDugmesi')).kutu);
  await kaymaBitsin(page);
  await tikla(page, await s(page, 'duzenleDugmesi'));
  await sahneyeGec(page, 'Duzenle');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Duzenle')?.odaDugmesi);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Duzenle').cameras.main.scrollY)).toBe(-520);
});
