// Uçan süpürge (Morla Teyze): Dikiş ekranı süpürgeyle; çalı demetindeki yarık zikzak bağlanır.
import { test, expect } from './temel.js';
import { oyunNoktasi, durum, sahneyeGec, gorunenRenk } from './yardimci.js';

const sahne = (page, a) => page.evaluate((x) => window.__oyun.scene.getScene('Dikis')[x], a);
const orta = (k) => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 });
async function tikla(page, n) { const p = await oyunNoktasi(page, n); await page.mouse.click(p.x, p.y); await page.waitForTimeout(40); }
async function ac(page, adres = '/?ekran=supurge') {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await page.goto(adres);
  await page.waitForFunction(() => window.__oyun?.isBooted === true && window.__oyun.scene.getScenes(true).length > 0);
  await sahneyeGec(page, 'Dikis');
  await page.waitForTimeout(100);
  return hatalar;
}

test('kısayol süpürgeyle açılır: sap çizilir (pelerinde yok), 10 delik, konsol temiz', async ({ page }) => {
  const hatalar = await ac(page);
  expect((await durum(page)).esya.id).toBe('ucan-supurge');
  expect(await sahne(page, 'delikKutulari')).toHaveLength(10);
  const n = await sahne(page, 'sapNoktasi');
  expect(n).not.toBe(null);
  expect(String(await gorunenRenk(page, n))).toBe('122,74,42'); // sap #7a4a2a
  expect(hatalar).toEqual([]);
});

test('pelerinde sap yok', async ({ page }) => {
  await ac(page, '/?ekran=dikis');
  expect(await sahne(page, 'sapNoktasi')).toBe(null);
});

test('zikzak bağlanınca hazır, ileti çalıdan söz eder; Teslim süpürgeyi gösterir', async ({ page }) => {
  const hatalar = await ac(page);
  await tikla(page, orta(await sahne(page, 'igneKutusu')));
  await tikla(page, orta(await sahne(page, 'makaraKutusu')));
  const delikler = await sahne(page, 'delikKutulari');
  for (const k of delikler) await tikla(page, orta(k));
  expect(await sahne(page, 'ileriAcik')).toBe(true);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Dikis').iletiYazisi.text)).toBe('Çalılar bağlandı! Hazır tepsisine koyabilirsin.');
  await page.evaluate(() => window.__oyun.scene.getScene('Dikis').scene.start('Teslim'));
  await sahneyeGec(page, 'Teslim');
  await page.waitForTimeout(150);
  const t = (a) => page.evaluate((x) => window.__oyun.scene.getScene('Teslim')[x], a);
  expect(await t('balonYazisi')).toContain('Çalılar sımsıkı!');
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ Çalılar bağlandı', '✓ Süpürge yine dümdüz', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  expect(await page.evaluate(() => window.__oyun.textures.exists('teslim-dikis-zemin'))).toBe(true);
  expect(hatalar).toEqual([]);
});
