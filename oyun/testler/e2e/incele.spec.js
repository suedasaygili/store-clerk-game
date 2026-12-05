import { test, expect } from '@playwright/test';
import { oyunuAc, oyunNoktasi, durum, dugmeyeTikla, sahneyeGec, gorunenRenk } from './yardimci.js';
import { KRISTAL_KURE } from '../../src/veri/esyalar.js';
import { ALAN } from '../../src/ayarlar.js';

const K = KRISTAL_KURE.kusurlar;
const ekranda = (k) => ({ x: ALAN.x + k.x, y: ALAN.y + k.y });

async function inceleyeGit(page) {
  await oyunuAc(page);
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Incele');
}

async function fareyiGotur(page, nokta, steps = 8) {
  const p = await oyunNoktasi(page, nokta);
  await page.mouse.move(p.x, p.y, { steps });
}

const sahne = (page, alan) => page.evaluate((a) => window.__oyun.scene.getScene('Incele')[a], alan);

const piksel = gorunenRenk;

test('başta hiçbir kusur bulunmamış, İleri kapalı, liste "? Bulunmadı"', async ({ page }) => {
  await inceleyeGit(page);
  expect((await durum(page)).bulunanlar).toEqual([]);
  expect(await sahne(page, 'ileriAcik')).toBe(false);
  expect(await sahne(page, 'bulguYazilari')).toEqual(['BULGULAR (', '0/4', ')', '? Bulunmadı', '? Bulunmadı', '? Bulunmadı', '? Bulunmadı']);
});

test('kusur mercek yokken görünmez, mercek üstüne gelince görünür', async ({ page }) => {
  await inceleyeGit(page);
  const merkez = ekranda(K[0]);
  await fareyiGotur(page, { x: 60, y: 560 });
  await page.waitForTimeout(100);
  const once = await piksel(page, merkez);
  await fareyiGotur(page, merkez);
  await page.waitForTimeout(100);
  const sonra = await piksel(page, merkez);
  expect(once).not.toEqual(sonra);
  expect(sonra).toEqual([0xe8, 0xf4, 0xff]); // çatlak rengi
});

test('bulunmamış kusur, mercek başka yerdeyken görünmez', async ({ page }) => {
  await inceleyeGit(page);
  await fareyiGotur(page, ekranda(K[2]));
  await page.waitForTimeout(150);
  expect(await piksel(page, ekranda(K[0]))).not.toEqual([0xe8, 0xf4, 0xff]);
  expect(await piksel(page, ekranda(K[3]))).not.toEqual([0xe8, 0xf4, 0xff]);
});

test('bulunan kusur, mercek uzaklaşınca da görünür kalır (Sueda: "kalsın")', async ({ page }) => {
  await inceleyeGit(page);
  await fareyiGotur(page, ekranda(K[0]));
  await fareyiGotur(page, { x: 1000, y: 300 }); // mercek sağ panelde, gizli
  await page.waitForTimeout(150);
  expect(await piksel(page, ekranda(K[0]))).toEqual([0xe8, 0xf4, 0xff]);
});

test('Tezgâha dönüp gelince bulunan kusur yine görünür', async ({ page }) => {
  await inceleyeGit(page);
  await fareyiGotur(page, ekranda(K[0]));
  await dugmeyeTikla(page, 'geri');
  await sahneyeGec(page, 'Tezgah');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Incele');
  await page.waitForTimeout(150);
  expect(await piksel(page, ekranda(K[0]))).toEqual([0xe8, 0xf4, 0xff]);
});

test('mercek dört kusuru bulur, liste dolar, İleri açılıp Sabitle’ye götürür', async ({ page }) => {
  await inceleyeGit(page);
  for (const k of K) await fareyiGotur(page, ekranda(k));
  // Sıra, farenin yolda hangi kusura önce değdiğine bağlı; yalnızca hangilerinin bulunduğuna bakıyoruz.
  expect([...(await durum(page)).bulunanlar].sort()).toEqual(K.map((k) => k.id).sort());
  expect(await sahne(page, 'bulguYazilari')).toEqual([
    'BULGULAR (', '4/4', ')',
    '✓ Büyük çatlak (üstte)', '✓ Dal çatlak (sağa)', '✓ Büyü sızıntısı (mor)', '✓ Kılcal çatlak (ayakta)',
  ]);
  expect(await sahne(page, 'ileriAcik')).toBe(true);
  await page.waitForTimeout(100);
  await page.screenshot({ path: 'testler/e2e/ciktilar/incele-bitti.png' });
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Sabitle');
});

test('fare hızlı geçince aradaki kusur kaçmaz', async ({ page }) => {
  await inceleyeGit(page);
  await fareyiGotur(page, { x: ALAN.x + K[0].x - 150, y: ALAN.y + K[0].y });
  await fareyiGotur(page, { x: ALAN.x + K[0].x + 150, y: ALAN.y + K[0].y }, 1);
  expect((await durum(page)).bulunanlar).toContain('buyuk-catlak');
});

test('fare sağ paneldeyken mercek gizlenir ve kusur bulunmaz', async ({ page }) => {
  await inceleyeGit(page);
  await fareyiGotur(page, { x: 1000, y: 300 });
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Incele').mercek.visible)).toBe(false);
  expect((await durum(page)).bulunanlar).toEqual([]);
});

test('alandan çıkıp başka yerden girince aradaki yol sayılmaz', async ({ page }) => {
  await inceleyeGit(page);
  // Kusurun solundan sağ panele çık, sonra kusurun sağından gir: arada kusur var ama mercek dışarıdaydı.
  await fareyiGotur(page, { x: 20, y: ALAN.y + K[0].y });
  await fareyiGotur(page, { x: 1000, y: ALAN.y + K[0].y }, 1);
  await fareyiGotur(page, { x: 790, y: ALAN.y + K[0].y }, 1);
  expect((await durum(page)).bulunanlar).not.toContain('buyuk-catlak');
});

test('Tezgâha dönüp gelince bulunanlar korunur', async ({ page }) => {
  await inceleyeGit(page);
  await fareyiGotur(page, ekranda(K[0]));
  await fareyiGotur(page, ekranda(K[1]));
  await dugmeyeTikla(page, 'geri');
  await sahneyeGec(page, 'Tezgah');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Incele');
  expect([...(await durum(page)).bulunanlar].sort()).toEqual(['buyuk-catlak', 'dal-catlak']);
  expect((await sahne(page, 'bulguYazilari')).slice(1, 5)).toEqual(['2/4', ')', '✓ Büyük çatlak (üstte)', '✓ Dal çatlak (sağa)']);
});

test('küçük pencerede (1024×600) de dört kusur bulunur', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 600 });
  await inceleyeGit(page);
  for (const k of K) await fareyiGotur(page, ekranda(k));
  expect((await durum(page)).bulunanlar).toHaveLength(4);
});

test('ekran görüntüsü: mercek bir kusurun üstünde', async ({ page }) => {
  await inceleyeGit(page);
  await fareyiGotur(page, ekranda(K[0]));
  await fareyiGotur(page, ekranda(K[2]));
  await page.waitForTimeout(150);
  await page.screenshot({ path: 'testler/e2e/ciktilar/incele-mercek.png' });
});
