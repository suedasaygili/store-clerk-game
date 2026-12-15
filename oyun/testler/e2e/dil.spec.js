// İngilizce dil seçeneği (Sueda 2026-12-12: "oyuna İngilizce eklemek de gerekebilir, kitleyi arttırırız").
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec } from './yardimci.js';
import { EKRANLAR } from '../../src/durum/hazirDurumlar.js';

const seritYazisi = (page) => page.evaluate(() => window.__oyun.scene.getScene('Tezgah').children.list
  .filter((o) => o.type === 'Text').map((o) => o.text).join(' | '));
const dilKutusu = (page, d) => page.evaluate((x) => window.__oyun.scene.getScene('Tezgah').dilKutulari[x], d);
const tikla = async (page, kutu) => {
  const p = await oyunNoktasi(page, { x: kutu.x + kutu.w / 2, y: kutu.y + kutu.h / 2 });
  await page.mouse.click(p.x, p.y);
};

test('Türkçe tarayıcı Türkçe açılır; EN düğmesi oyunu İngilizceye çevirir, seçim kalır', async ({ page }) => {
  await oyunuAc(page, '/?dalga=1');
  expect(await page.evaluate(() => window.__dil.etkin())).toBe('tr');
  expect(await seritYazisi(page)).toContain('Katalog');
  await tikla(page, await dilKutusu(page, 'en'));
  await page.waitForFunction(() => window.__dil.etkin() === 'en');
  await sahneyeGec(page, 'Tezgah');
  await expect.poll(() => seritYazisi(page)).toContain('Catalog');
  expect(await page.evaluate(() => document.documentElement.lang)).toBe('en');
  // Yeniden açınca (adres ?dil= vermeden) seçilen dil kalır; TR ile geri döner
  await oyunuAc(page, '/?dalga=1');
  expect(await page.evaluate(() => window.__dil.etkin())).toBe('en');
  await tikla(page, await dilKutusu(page, 'tr'));
  await expect.poll(() => seritYazisi(page)).toContain('Katalog');
});

test('dil değişince oyun durumu kaybolmaz (sikke, raf)', async ({ page }) => {
  await oyunuAc(page, '/?ekran=oda');
  const once = await page.evaluate(() => JSON.stringify(window.__oyun.registry.get('durum')));
  await tikla(page, await dilKutusu(page, 'en'));
  await expect.poll(() => seritYazisi(page)).toContain('Catalog');
  expect(await page.evaluate(() => JSON.stringify(window.__oyun.registry.get('durum')))).toBe(once);
});

// Her deneme ekranı İngilizce açılınca ekrandaki yazıların hepsi sözlükte bulunmalı.
for (const ekran of Object.keys(EKRANLAR)) {
  test(`İngilizce: ${ekran} ekranında çevrilmemiş yazı yok`, async ({ page }) => {
    await oyunuAc(page, `/?ekran=${ekran}&dil=en`);
    await page.waitForTimeout(600);
    expect(await page.evaluate(() => window.__dil.eksikler())).toEqual([]);
  });
}

test('İngilizce uzun şerit iletisi düğmelerin altına taşmaz (yazı küçülür)', async ({ page }) => {
  await oyunuAc(page, '/?ekran=oda&dil=en');
  const olcu = await page.evaluate(() => {
    const t = window.__oyun.scene.getScene('Tezgah');
    t.ileti = 'The back room is empty. Buy armchairs, cabinets and chests in the Catalog, then arrange them with Decorate, please, right now.';
    t.paneliGuncelle();
    return { sag: t.iletiYazisi.x + t.iletiYazisi.displayWidth, sinir: t.duzenleDugmesi.x };
  });
  expect(olcu.sag).toBeLessThanOrEqual(olcu.sinir - 6);
});
