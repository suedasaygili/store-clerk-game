// Tuhaf telefon (Yabancı): Sil ekranında telefonun ekranındaki leke süngerle silinir; Teslim'de telefon yine açılmaz.
import { test, expect } from './temel.js';
import { oyunNoktasi, durum, sahneyeGec, gorunenRenk } from './yardimci.js';
import { ALAN } from '../../src/ayarlar.js';
import { TUHAF_TELEFON } from '../../src/veri/esyalar.js';
import { cizgiNoktalari } from '../../src/aletler/run/runKurallari.js';

const sahne = (page, a, s = 'Sil') => page.evaluate(([x, k]) => window.__oyun.scene.getScene(k)[x], [a, s]);
const orta = (k) => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 });
async function git(page, n, steps = 1) { const p = await oyunNoktasi(page, n); await page.mouse.move(p.x, p.y, { steps }); }
async function tikla(page, n) { const p = await oyunNoktasi(page, n); await page.mouse.click(p.x, p.y); await page.waitForTimeout(30); }
const LEKE = TUHAF_TELEFON.lanet.cizgiler.map((c) => cizgiNoktalari(TUHAF_TELEFON.lanet, c).map((n) => ({ x: ALAN.x + n.x, y: ALAN.y + n.y })));
async function hepsiniOv(page, tur) {
  for (const yol of LEKE) {
    await git(page, yol[0]);
    await page.mouse.down();
    for (let t = 0; t < tur; t++) for (const n of [...yol.slice(1), ...yol.slice(0, -1).reverse()]) await git(page, n, 4);
    await page.mouse.up();
  }
  await page.waitForTimeout(40);
}
async function ac(page) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await page.goto('/?ekran=telefon');
  await page.waitForFunction(() => window.__oyun?.isBooted === true && window.__oyun.scene.getScenes(true).length > 0);
  await sahneyeGec(page, 'Sil');
  await page.waitForTimeout(100);
  return hatalar;
}

test('kısayol telefonla Sil’i açar: adım 2/3, leke kahverengi, başlık EKRAN LEKESİ, konsol temiz', async ({ page }) => {
  const hatalar = await ac(page);
  expect((await durum(page)).esya.id).toBe('tuhaf-telefon');
  expect(await sahne(page, 'adimDurumlari')).toEqual(['bitti', 'etkin', 'bekliyor']);
  expect(String(await gorunenRenk(page, await sahne(page, 'lanetPikseli')))).toBe('106,90,72'); // #6a5a48
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Sil').baslik.text)).toBe('EKRAN LEKESİ');
  expect(hatalar).toEqual([]);
});

test('süngerle ovunca leke silinir; ileti ekrandan söz eder, Teslim telefonun açılmadığını söyler', async ({ page }) => {
  const hatalar = await ac(page);
  await tikla(page, orta(await sahne(page, 'sungerKutusu')));
  await hepsiniOv(page, 3); // uçtaki parçalar her geçişte yarım ovulur
  expect(await sahne(page, 'ileriAcik')).toBe(true);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Sil').iletiYazisi.text)).toBe('Ekran tertemiz! Hazır tepsisine koyabilirsin.');
  await page.evaluate(() => window.__oyun.scene.getScene('Sil').scene.start('Teslim'));
  await sahneyeGec(page, 'Teslim');
  await page.waitForTimeout(150);
  const t = (a) => page.evaluate((x) => window.__oyun.scene.getScene('Teslim')[x], a);
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ Ekran tertemiz', '… Telefon yine açılmıyor', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  expect(await page.evaluate(() => window.__oyun.textures.exists('teslim-sil-telefon'))).toBe(true);
  expect(hatalar).toEqual([]);
});

test('sünger telefonun dışına (keçeye) tıklanınca bırakılır', async ({ page }) => {
  await ac(page);
  await tikla(page, orta(await sahne(page, 'sungerKutusu')));
  await tikla(page, { x: 80, y: 200 });
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Sil').eldeki)).toBe('bos');
});
