import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, durum, sahneyeGec, etkinSahne } from './yardimci.js';
import { GENISLIK } from '../../src/ayarlar.js';

async function acVeBekle(page, adres) {
  await page.goto(adres);
  await page.waitForFunction(() => window.__oyun?.isBooted === true && window.__oyun.scene.getScenes(true).length > 0);
}

test('adreste ?ekran=parlat varsa oyun Parlat’ta, Onar bitmiş hâlde açılır', async ({ page }) => {
  await acVeBekle(page, '/?ekran=parlat');
  await sahneyeGec(page, 'Parlat');
  const d = await durum(page);
  expect(d.bulunanlar.length).toBe(4);
  expect(d.onar.parcaTakili).toBe(true);
  const satirlar = await page.evaluate(() => window.__oyun.scene.getScene('Parlat').sonKontrolYazilari);
  expect(satirlar[1]).toBe('✓ Çatlaklar kapandı (Onar)');
});

test('#ekran=onar ile Onar açılır, kıskaç sıkılı', async ({ page }) => {
  await acVeBekle(page, '/#ekran=onar');
  await sahneyeGec(page, 'Onar');
  expect((await durum(page)).sabitle.sikildi).toBe(true);
});

test('adreste ekran yoksa oyun her zamanki gibi Tezgâh’ta açılır', async ({ page }) => {
  await oyunuAc(page);
  expect(await etkinSahne(page)).toBe('Tezgah');
});

/** Kısayollar gizli: "Deneme kısayolları" düğmesiyle açılır (Sueda müşteriye tıklamadan eşyayı alabiliyordu). */
async function kisayollariAc(page) {
  const k = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').kisayolDugmesi);
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(50);
}

test('Tezgâh’taki deneme kısayollarıyla her ekran önceki adımlar hazır açılır', async ({ page }) => {
  for (const [ad, sahne] of [['İncele', 'Incele'], ['Sabitle', 'Sabitle'], ['Onar', 'Onar'], ['Parlat', 'Parlat'], ['Ayak', 'Ayak'], ['Teslim', 'Teslim'], ['Rün', 'Run']]) {
    await oyunuAc(page);
    await kisayollariAc(page);
    const kutu = await page.evaluate((a) => window.__oyun.scene.getScene('Tezgah').kisayollar.find((k) => k.ad === a).kutu, ad);
    expect(kutu.h).toBeGreaterThanOrEqual(44);
    const p = await oyunNoktasi(page, { x: kutu.x + kutu.w / 2, y: kutu.y + kutu.h / 2 });
    await page.mouse.click(p.x, p.y);
    await sahneyeGec(page, sahne);
  }
  expect((await durum(page)).esya.id).toBe('koruyucu-tilsim');
});

test('Doldur kısayolu iksir şişesiyle açılır', async ({ page }) => {
  await oyunuAc(page);
  await kisayollariAc(page);
  const kutu = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').kisayollar.find((k) => k.ad === 'Doldur').kutu);
  const p = await oyunNoktasi(page, { x: kutu.x + kutu.w / 2, y: kutu.y + kutu.h / 2 });
  await page.mouse.click(p.x, p.y);
  await sahneyeGec(page, 'Doldur');
  expect((await durum(page)).esya.id).toBe('iksir-sisesi');
});

test('kısayol düğmeleri ekranın içinde, açma düğmesinin üstünde, çakışmadan', async ({ page }) => {
  await oyunuAc(page);
  const { kutular, geri } = await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Tezgah');
    return { kutular: s.kisayollar.map((k) => k.kutu), geri: s.kisayolDugmesi };
  });
  expect(kutular.length).toBe(11); // + Doldur (şişe), Taş yuvası (yüzük), Dikiş (pelerin), Çekiç (kalkan)
  for (const k of kutular) {
    expect(k.x).toBeGreaterThanOrEqual(0);
    expect(k.x + k.w).toBeLessThanOrEqual(GENISLIK);
    expect(k.y + k.h).toBeLessThanOrEqual(geri.y - 8);
  }
});
