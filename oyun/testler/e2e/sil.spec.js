// Sil (Lanetli kolye, Soluk Hanım): süngeri al, ters rünü ovarak sil; sonra Rün'de Huzur rünü çizilir.
import { test, expect } from './temel.js';
import { oyunNoktasi, durum, sahneyeGec, gorunenRenk, dugmeyeTikla } from './yardimci.js';
import { ALAN } from '../../src/ayarlar.js';
import { LANETLI_KOLYE } from '../../src/veri/esyalar.js';
import { lanetHucreleri } from '../../src/aletler/sil/silKurallari.js';
import { esyaRunleri, runParcalari, cizgiNoktalari } from '../../src/aletler/run/runKurallari.js';

const H = lanetHucreleri(LANETLI_KOLYE).map((h) => ({ x: ALAN.x + h.x, y: ALAN.y + h.y }));
const sahne = (page, a, s = 'Sil') => page.evaluate(([x, k]) => window.__oyun.scene.getScene(k)[x], [a, s]);
const orta = (k) => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 });
async function git(page, n, steps = 1) { const p = await oyunNoktasi(page, n); await page.mouse.move(p.x, p.y, { steps }); }
async function tikla(page, n) { const p = await oyunNoktasi(page, n); await page.mouse.click(p.x, p.y); await page.waitForTimeout(30); }
/** Basılı tutup her lanet parçasının üstünde ileri geri ov. */
async function ov(page, hucreler, tur) {
  await git(page, hucreler[0]);
  await page.mouse.down();
  for (let t = 0; t < tur; t++) for (const h of hucreler) { await git(page, { x: h.x - 25, y: h.y }, 2); await git(page, { x: h.x + 25, y: h.y }, 2); }
  await page.mouse.up();
  await page.waitForTimeout(40);
}
/** Lanet rününün çizgileri boyunca baştan sona ve geri, `tur` kez ov (çizgi çizgi, kalem kaldırmadan). */
const LANET = LANETLI_KOLYE.lanet.cizgiler.map((c) => cizgiNoktalari(LANETLI_KOLYE.lanet, c).map((n) => ({ x: ALAN.x + n.x, y: ALAN.y + n.y })));
async function hepsiniOv(page, tur) {
  for (const yol of LANET) {
    await git(page, yol[0]);
    await page.mouse.down();
    for (let t = 0; t < tur; t++) for (const n of [...yol.slice(1), ...yol.slice(0, -1).reverse()]) await git(page, n, 4); // uzun adım da sayılır: süngerin içinden geçen kısım ölçülür
    await page.mouse.up();
  }
  await page.waitForTimeout(40);
}
async function ac(page) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await page.goto('/?ekran=kolye');
  await page.waitForFunction(() => window.__oyun?.isBooted === true && window.__oyun.scene.getScenes(true).length > 0);
  await sahneyeGec(page, 'Sil');
  await page.waitForTimeout(100);
  return hatalar;
}

test('kısayol kolyeyle Sil’i açar: adım 2/4, lanet rünü koyu mor, İleri kapalı, konsol temiz', async ({ page }) => {
  const hatalar = await ac(page);
  expect((await durum(page)).esya.id).toBe('lanetli-kolye');
  expect(await sahne(page, 'adimDurumlari')).toEqual(['bitti', 'etkin', 'bekliyor', 'bekliyor']);
  expect(await sahne(page, 'ileriAcik')).toBe(false);
  expect(String(await gorunenRenk(page, await sahne(page, 'lanetPikseli')))).toBe('90,26,106'); // #5a1a6a
  expect(hatalar).toEqual([]);
});

test('sünger elde değilken ovmak bir şey yapmaz, ileti yönlendirir', async ({ page }) => {
  await ac(page);
  await ov(page, H.slice(0, 2), 1);
  expect((await durum(page)).sil.asinma.every((v) => !v)).toBe(true);
  expect(await sahne(page, 'ileti')).toBe('Önce süngeri al');
});

test('süngerle ovunca rün solar; hepsi silinince İleri Rün’e götürür, kolyenin tek rünü Huzur', async ({ page }) => {
  const hatalar = await ac(page);
  await tikla(page, orta(await sahne(page, 'sungerKutusu')));
  expect(await sahne(page, 'eldeki')).toBe('sunger');
  await ov(page, H.slice(0, 1), 1);
  const a = (await durum(page)).sil.asinma;
  expect(a[0]).toBeGreaterThan(0);
  expect(a[0]).toBeLessThan(1); // tek ovuşta silinmez
  await hepsiniOv(page, 2); // 2 tur = 4 geçiş × 60 px ≥ 150 px
  expect((await durum(page)).sil.asinma.filter((v) => v >= 1)).toHaveLength(H.length);
  expect(await sahne(page, 'ileriAcik')).toBe(true);
  expect(String(await gorunenRenk(page, await sahne(page, 'lanetPikseli')))).not.toBe('90,26,106');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Run');
  await page.waitForTimeout(100);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Run').panelYazilari())).toEqual(['RÜNLER', '… Huzur rünü', '%0']);
  expect(await sahne(page, 'parcalar', 'Run')).toHaveLength(runParcalari(esyaRunleri(LANETLI_KOLYE)).length);
  expect(hatalar).toEqual([]);
});

test('sünger eldeyken keçeye tıklamak bırakır; yeniden girince silinenler korunur', async ({ page }) => {
  const hatalar = await ac(page);
  await tikla(page, orta(await sahne(page, 'sungerKutusu')));
  await ov(page, H.slice(0, 1), 1);
  await tikla(page, { x: 60, y: 600 });
  expect(await sahne(page, 'eldeki')).toBe('bos');
  const once = (await durum(page)).sil.asinma;
  await page.evaluate(() => window.__oyun.scene.getScene('Sil').scene.restart());
  await sahneyeGec(page, 'Sil');
  await page.waitForTimeout(150);
  expect((await durum(page)).sil.asinma).toEqual(once);
  expect(hatalar).toEqual([]);
});

test('Teslim: gümüş kolye, Huzur yanıyor; konsol temiz', async ({ page }) => {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  await page.goto('/?ekran=kolye');
  await page.waitForFunction(() => window.__oyun?.scene.getScene('Sil')?.sys.isActive());
  await page.evaluate(() => window.__oyun.scene.getScene('Sil').scene.start('Teslim'));
  await sahneyeGec(page, 'Teslim');
  await page.waitForTimeout(150);
  const t = (a) => page.evaluate((x) => window.__oyun.scene.getScene('Teslim')[x], a);
  expect(await t('balonYazisi')).toContain('Lanet gitti… içim ilk kez hafifledi.');
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ Lanet rünü silindi', '✓ Huzur rünü parlıyor', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  expect(await page.evaluate(() => window.__oyun.textures.exists('teslim-run-zemin'))).toBe(true);
  expect(hatalar).toEqual([]);
});

test('Tezgâh: rün köşesinde sünger Sil’i açar; tepside kolye çizilir, konsol temiz', async ({ page }) => {
  const hatalar = await ac(page);
  await page.evaluate(() => window.__oyun.scene.getScene('Sil').scene.start('Tezgah'));
  await sahneyeGec(page, 'Tezgah');
  await page.waitForTimeout(200);
  const aletler = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').aletKutulari);
  expect(aletler.filter((a) => a.sahne === 'Sil').map((a) => a.kose)).toEqual(['run']);
  expect(await page.evaluate(() => window.__oyun.textures.exists('tezgah-esya-lanetli-kolye'))).toBe(true);
  expect(hatalar).toEqual([]);
});
