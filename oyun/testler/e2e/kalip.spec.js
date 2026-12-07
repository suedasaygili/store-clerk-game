import { test, expect } from './temel.js';
import { oyunuAc, etkinSahne, durum, dugmeyeTikla, sahneyeGec, esyayiAl, koseyeGir } from './yardimci.js';

test('oyun Gelen (Tezgâh) adımında açılır', async ({ page }) => {
  await oyunuAc(page);
  expect(await etkinSahne(page)).toBe('Tezgah');
});

test('adım çubuğu etkin adımı gösterir (eşya seçilince eşyanın akışı)', async ({ page }) => {
  await oyunuAc(page);
  expect(await page.evaluate(() => window.__oyun.scene.getScenes(true)[0].adimDurumlari)).toEqual(['etkin']);
  await esyayiAl(page);
  const durumlar = await page.evaluate(() => window.__oyun.scene.getScenes(true)[0].adimDurumlari);
  expect(durumlar).toEqual(['etkin', 'bekliyor', 'bekliyor', 'bekliyor', 'bekliyor', 'bekliyor', 'bekliyor']);
});

test('müşteri fişinde eşyanın adı ve sözü yazar (iş ekranının panelinde)', async ({ page }) => {
  await oyunuAc(page);
  await esyayiAl(page);
  await koseyeGir(page);
  await sahneyeGec(page, 'Incele');
  const fis = await page.evaluate(() => window.__oyun.scene.getScenes(true)[0].fisYazilari);
  expect(fis.slice(0, 2)).toEqual(['MÜŞTERİ FİŞİ', 'Kristal küre']);
  expect(fis[2]).toContain('Düşürdüm, artık geleceği bulanık gösteriyor.'); // oyun başında Yaşlı Orin kendi sözüyle; + titizlik cümlesi
});

test('eşya alınınca köşesine tıklamak sonraki adıma götürür', async ({ page }) => {
  await oyunuAc(page);
  await esyayiAl(page);
  await koseyeGir(page);
  await sahneyeGec(page, 'Incele');
  expect((await durum(page)).adim).toBe(2);
});

test('iş bitmeden İleri kapalı, tıklamak bir şey yapmaz', async ({ page }) => {
  await oyunuAc(page);
  await esyayiAl(page);
  await koseyeGir(page);
  await sahneyeGec(page, 'Incele');
  expect(await page.evaluate(() => window.__oyun.scene.getScenes(true)[0].ileriAcik)).toBe(false);
  await dugmeyeTikla(page, 'ileri');
  await page.waitForTimeout(200);
  expect(await etkinSahne(page)).toBe('Incele');
});

test('Geri önceki adıma döner ve bulunanlar korunur', async ({ page }) => {
  await oyunuAc(page);
  await esyayiAl(page);
  await page.evaluate(() => {
    const d = window.__oyun.registry.get('durum');
    window.__oyun.registry.set('durum', { ...d, bulunanlar: ['buyuk-catlak'] });
  });
  await koseyeGir(page);
  await sahneyeGec(page, 'Incele');
  await dugmeyeTikla(page, 'geri');
  await sahneyeGec(page, 'Tezgah');
  const d = await durum(page);
  expect(d.adim).toBe(1);
  expect(d.bulunanlar).toEqual(['buyuk-catlak']);
});

test('düğmesi olmayan tarafta düğme çizilmez', async ({ page }) => {
  await oyunuAc(page);
  expect(await page.evaluate(() => window.__oyun.scene.getScenes(true)[0].dugmeler.geri)).toBeNull();
});

test('kalıp ekranının görüntüsü', async ({ page }) => {
  await oyunuAc(page);
  await esyayiAl(page);
  await koseyeGir(page);
  await sahneyeGec(page, 'Incele');
  await page.waitForTimeout(150);
  await page.screenshot({ path: 'testler/e2e/ciktilar/kalip-incele.png' });
});

test('müşteri fişinin kâğıt zemini görünür (yazıların arkasında kalmaz)', async ({ page }) => {
  await oyunuAc(page, '/?ekran=incele'); // ana ekranda panel yok; fiş iş ekranlarının panelinde
  await page.waitForTimeout(150);
  // Fişin sol üst köşesine yakın, yazı olmayan bir nokta: PANEL_IC (828, 92) + 4 px.
  const renk = await page.evaluate(() => new Promise((coz) => {
    window.__oyun.renderer.snapshotPixel(832, 96, (c) => coz([c.r, c.g, c.b]));
  }));
  expect(renk).toEqual([0xef, 0xe3, 0xc4]);
});
