// Büyülü miğfer (Bay Tak'ın eşyası): Çekiç ekranı miğferle; göçük ve 6 nokta kalkandakiyle aynı yerde.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, durum, sahneyeGec, gorunenRenk } from './yardimci.js';

const sahne = (page, a) => page.evaluate((x) => window.__oyun.scene.getScene('Cekic')[x], a);
const orta = (k) => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 });
async function vur(page, i, esik) {
  const p = await oyunNoktasi(page, orta((await sahne(page, 'noktaKutulari'))[i]));
  await page.mouse.move(p.x, p.y);
  await page.mouse.down();
  await page.waitForFunction((e) => window.__oyun.scene.getScene('Cekic').guc >= e, esik, { polling: 'raf' });
  await page.mouse.up();
  await page.waitForTimeout(40);
}
async function ac(page, adres = '/?ekran=migfer') {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await oyunuAc(page, adres);
  await sahneyeGec(page, 'Cekic');
  await page.waitForTimeout(100);
  return hatalar;
}
// Siperlik: göçüğün altında, kalkanda ise burası gümüş yüzey (sanat pikseli → ekran)
const SIPERLIK = (page) => sahne(page, 'siperlikNoktasi');

test('kısayol miğferle açılır: miğfer çizilir (siperlik), 6 nokta, konsol temiz', async ({ page }) => {
  const hatalar = await ac(page);
  expect((await durum(page)).esya.id).toBe('buyulu-migfer');
  expect(await sahne(page, 'noktaKutulari')).toHaveLength(6);
  const n = await SIPERLIK(page);
  expect(n).not.toBe(null);
  expect(String(await gorunenRenk(page, n))).toBe('122,74,40'); // siperlik deri kayış #7a4a28
  expect(hatalar).toEqual([]);
});

test('kalkanda siperlik yok', async ({ page }) => {
  await ac(page, '/?ekran=cekic');
  expect(await SIPERLIK(page)).toBe(null);
});

test('altı nokta düzelince hazır; Teslim düzelmiş miğferi gösterir, konsol temiz', async ({ page }) => {
  const hatalar = await ac(page);
  const k = orta(await sahne(page, 'cekicKutusu'));
  const p = await oyunNoktasi(page, k);
  await page.mouse.click(p.x, p.y);
  for (let i = 0; i < 6; i++) await vur(page, i, 0.5);
  expect(await sahne(page, 'ileriAcik')).toBe(true);
  await page.evaluate(() => window.__oyun.scene.getScene('Cekic').scene.start('Teslim'));
  await sahneyeGec(page, 'Teslim');
  await page.waitForTimeout(150);
  const t = (a) => page.evaluate((x) => window.__oyun.scene.getScene('Teslim')[x], a);
  expect(await t('balonYazisi')).toContain('Tepesi yine yuvarlak.');
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ Göçük düzeldi', '✓ Miğfer yine yuvarlak', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  expect(await page.evaluate(() => window.__oyun.textures.exists('teslim-cekic-zemin'))).toBe(true); // miğfer çekiç çizimiyle
  expect(hatalar).toEqual([]);
});
