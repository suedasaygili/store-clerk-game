import { test, expect } from '@playwright/test';
import { oyunuAc, oyunNoktasi, durum, dugmeyeTikla, sahneyeGec, gorunenRenk, esyayiAl, koseyeGir } from './yardimci.js';
import { KRISTAL_KURE } from '../../src/veri/esyalar.js';
import { ALAN } from '../../src/ayarlar.js';
import { kusurKonumu, DERECE_PIKSEL } from '../../src/mekanik/dondurme.js';

const K = KRISTAL_KURE.kusurlar; // 0 büyük çatlak, 1 dal çatlak (arkada), 2 sızıntı, 3 kılcal (ayak)
const ekranda = (k, aci = 0) => {
  const { x, y } = kusurKonumu(k, aci, KRISTAL_KURE.kure);
  return { x: ALAN.x + x, y: ALAN.y + y };
};
const DAL_ONDE = 200;
const K0 = ekranda(KRISTAL_KURE.kusurlar[0]); // dal çatlak (boylam 160) bu açıda tam önde

async function inceleyeGit(page) {
  await oyunuAc(page);
  await esyayiAl(page);
  await koseyeGir(page);
  await sahneyeGec(page, 'Incele');
  // Köşeye tıklayan fare çalışma alanında kalır; testler fareyi sağ panelden başlatır (eski İleri düğmesi gibi)
  const p = await oyunNoktasi(page, { x: 1100, y: 600 });
  await page.mouse.move(p.x, p.y);
}

async function fareyiGotur(page, nokta, steps = 8) {
  const p = await oyunNoktasi(page, nokta);
  await page.mouse.move(p.x, p.y, { steps });
}

/** Küreyi sağa doğru 'derece' kadar sürükleyerek çevirir (kürenin sol tarafından tutar; en fazla ~200 derece). */
async function kureyiCevir(page, derece) {
  const { kure } = KRISTAL_KURE;
  const bas = await oyunNoktasi(page, { x: ALAN.x + kure.x - 130, y: ALAN.y + kure.y });
  const son = await oyunNoktasi(page, { x: ALAN.x + kure.x - 130 + derece / DERECE_PIKSEL, y: ALAN.y + kure.y });
  await page.mouse.move(bas.x, bas.y, { steps: 4 });
  await page.mouse.down();
  await page.mouse.move(son.x, son.y, { steps: 12 });
  await page.mouse.up();
}

async function hepsiniBul(page) {
  for (const k of [K[0], K[2], K[3]]) await fareyiGotur(page, ekranda(k));
  await kureyiCevir(page, DAL_ONDE);
  await fareyiGotur(page, ekranda(K[1], DAL_ONDE));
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
  await page.waitForTimeout(80);
  await koseyeGir(page);
  await sahneyeGec(page, 'Incele');
  await page.waitForTimeout(150);
  expect(await piksel(page, ekranda(K[0]))).toEqual([0xe8, 0xf4, 0xff]);
});

test('mercek dört kusuru bulur, liste dolar, İleri açılıp Sabitle’ye götürür', async ({ page }) => {
  await inceleyeGit(page);
  await hepsiniBul(page);
  // Sıra, farenin yolda hangi kusura önce değdiğine bağlı; yalnızca hangilerinin bulunduğuna bakıyoruz.
  expect([...(await durum(page)).bulunanlar].sort()).toEqual(K.map((k) => k.id).sort());
  expect(await sahne(page, 'bulguYazilari')).toEqual([
    'BULGULAR (', '4/4', ')',
    '✓ Büyük çatlak (üstte)', '✓ Dal çatlak (arkada)', '✓ Büyü sızıntısı (mor)', '✓ Kılcal çatlak (ayakta)',
  ]);
  expect(await sahne(page, 'ileriAcik')).toBe(true);
  await page.waitForTimeout(100);
  await page.screenshot({ path: 'testler/e2e/ciktilar/incele-bitti.png' });
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Sabitle');
});

test('fare hızlı geçince aradaki kusur kaçmaz', async ({ page }) => {
  await inceleyeGit(page);
  await fareyiGotur(page, { x: K0.x - 150, y: K0.y });
  await fareyiGotur(page, { x: K0.x + 150, y: K0.y }, 1);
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
  await fareyiGotur(page, { x: 20, y: K0.y });
  await fareyiGotur(page, { x: 1000, y: K0.y }, 1);
  await fareyiGotur(page, { x: 790, y: K0.y }, 1);
  expect((await durum(page)).bulunanlar).not.toContain('buyuk-catlak');
});

test('Tezgâha dönüp gelince bulunanlar korunur', async ({ page }) => {
  await inceleyeGit(page);
  await fareyiGotur(page, ekranda(K[0]));
  await fareyiGotur(page, ekranda(K[2]));
  await dugmeyeTikla(page, 'geri');
  await sahneyeGec(page, 'Tezgah');
  await page.waitForTimeout(80);
  await koseyeGir(page);
  await sahneyeGec(page, 'Incele');
  expect([...(await durum(page)).bulunanlar].sort()).toEqual(['buyu-sizintisi', 'buyuk-catlak']);
  expect((await sahne(page, 'bulguYazilari')).slice(1, 6)).toEqual(['2/4', ')', '✓ Büyük çatlak (üstte)', '? Bulunmadı', '✓ Büyü sızıntısı (mor)']);
});

test('küçük pencerede (1024×600) de dört kusur bulunur', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 600 });
  await inceleyeGit(page);
  await hepsiniBul(page);
  expect((await durum(page)).bulunanlar).toHaveLength(4);
});

test('ekran görüntüsü: mercek bir kusurun üstünde', async ({ page }) => {
  await inceleyeGit(page);
  await fareyiGotur(page, ekranda(K[0]));
  await fareyiGotur(page, ekranda(K[2]));
  await page.waitForTimeout(150);
  await page.screenshot({ path: 'testler/e2e/ciktilar/incele-mercek.png' });
});

test('arkadaki kusur küre çevrilmeden bulunmaz, İleri kapalı kalır', async ({ page }) => {
  await inceleyeGit(page);
  for (const k of [K[0], K[2], K[3]]) await fareyiGotur(page, ekranda(k));
  await fareyiGotur(page, ekranda(K[1])); // arkadaki kusurun "önden" düştüğü yer
  expect((await durum(page)).bulunanlar).not.toContain('dal-catlak');
  expect(await sahne(page, 'ileriAcik')).toBe(false);
});

test('küreyi sürükleyince döner', async ({ page }) => {
  await inceleyeGit(page);
  expect(await sahne(page, 'aci')).toBe(0);
  await kureyiCevir(page, 90);
  expect(await sahne(page, 'aci')).toBeCloseTo(90, 0);
});

test('fare basılı değilken gezdirmek küreyi döndürmez', async ({ page }) => {
  await inceleyeGit(page);
  await fareyiGotur(page, { x: ALAN.x + 100, y: ALAN.y + 300 });
  await fareyiGotur(page, { x: ALAN.x + 500, y: ALAN.y + 300 });
  expect(await sahne(page, 'aci')).toBe(0);
});

test('çevirince arkadaki kusur öne gelir ve mercekle görünür', async ({ page }) => {
  await inceleyeGit(page);
  await kureyiCevir(page, DAL_ONDE);
  // Fare adımları yuvarlandığı için gerçek açı 200'den biraz sapabilir: sahnedeki açıyı kullan.
  const merkez = ekranda(K[1], await sahne(page, 'aci'));
  await fareyiGotur(page, merkez);
  await page.waitForTimeout(150);
  expect((await durum(page)).bulunanlar).toContain('dal-catlak');
  expect(await piksel(page, merkez)).toEqual([0xe8, 0xf4, 0xff]);
});

test('bulunan kusur küre çevrilip arkaya geçince görünmez', async ({ page }) => {
  await inceleyeGit(page);
  await fareyiGotur(page, ekranda(K[0]));
  await kureyiCevir(page, 180);
  await fareyiGotur(page, { x: 1000, y: 300 });
  await page.waitForTimeout(150);
  expect(await piksel(page, ekranda(K[0]))).not.toEqual([0xe8, 0xf4, 0xff]);
});

test('ekran görüntüsü: küre çevrilmiş, arkadaki çatlak mercek altında', async ({ page }) => {
  await inceleyeGit(page);
  await fareyiGotur(page, ekranda(K[0]));
  await kureyiCevir(page, DAL_ONDE);
  await fareyiGotur(page, ekranda(K[1], DAL_ONDE));
  await page.waitForTimeout(150);
  await page.screenshot({ path: 'testler/e2e/ciktilar/incele-cevrilmis.png' });
});

test('küre çevrilirken hiçbir kusur kendiliğinden bulunmaz (Sueda: "aramış olmuyor")', async ({ page }) => {
  await inceleyeGit(page);
  // Kürenin sağından tutup 250 px sola çek: dal çatlak arkadan dönüp farenin altından geçer.
  const y = ekranda(K[1], DAL_ONDE).y;
  const bas = await oyunNoktasi(page, { x: ALAN.x + 560, y });
  const son = await oyunNoktasi(page, { x: ALAN.x + 560 - 250, y });
  await page.mouse.move(bas.x, bas.y, { steps: 4 });
  await page.mouse.down();
  await page.mouse.move(son.x, son.y, { steps: 25 });
  // Bırakmadan önce bak: bırakınca büyüteç o noktada aramaya başlar (orada kusur varsa bulması doğru).
  expect(await sahne(page, 'aci')).toBeCloseTo(160, 0);
  expect((await durum(page)).bulunanlar).toEqual([]);
  await page.mouse.up();
});

test('sürüklerken büyüteç gizlenir, bırakınca yeniden çıkar ve arar', async ({ page }) => {
  await inceleyeGit(page);
  const bas = await oyunNoktasi(page, { x: ALAN.x + 300, y: ALAN.y + 250 });
  await page.mouse.move(bas.x, bas.y);
  await page.mouse.down();
  await page.mouse.move(bas.x + 30, bas.y, { steps: 5 }); // az çevir: büyük çatlak önde kalsın
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Incele').mercek.visible)).toBe(false);
  await page.mouse.up();
  await fareyiGotur(page, ekranda(K[0], await sahne(page, 'aci')));
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Incele').mercek.visible)).toBe(true);
  expect((await durum(page)).bulunanlar).toContain('buyuk-catlak');
});

test('çevirme yalnızca kürenin üstünde: küreden çıkınca durur (Sueda)', async ({ page }) => {
  await inceleyeGit(page);
  const { kure } = KRISTAL_KURE;
  const bas = await oyunNoktasi(page, { x: ALAN.x + kure.x + 40, y: ALAN.y + kure.y });
  const disari = await oyunNoktasi(page, { x: 1150, y: ALAN.y + kure.y });
  await page.mouse.move(bas.x, bas.y);
  await page.mouse.down();
  await page.mouse.move(disari.x, disari.y, { steps: 40 });
  const cikinca = await sahne(page, 'aci');
  // Kürenin kenarına kadar en fazla 124 px → ~99 derece; keçede ve panelde dönmeye devam etmemeli.
  expect(cikinca).toBeGreaterThan(0);
  expect(cikinca).toBeLessThanOrEqual(100);
  // Basılı tutarak küreye geri gelince de dönmez: sürükleme küreden çıkınca bitti.
  await page.mouse.move(bas.x, bas.y, { steps: 10 });
  expect(await sahne(page, 'aci')).toBe(cikinca);
  await page.mouse.up();
});

test('kürenin dışından (keçeden) tutup çekince küre dönmez (Sueda)', async ({ page }) => {
  await inceleyeGit(page);
  const bas = await oyunNoktasi(page, { x: ALAN.x + 100, y: ALAN.y + 250 });
  await page.mouse.move(bas.x, bas.y);
  await page.mouse.down();
  await page.mouse.move(bas.x + 400, bas.y, { steps: 20 });
  await page.mouse.up();
  expect(await sahne(page, 'aci')).toBe(0);
});

test('çevirme sağ panelde başlatılamaz', async ({ page }) => {
  await inceleyeGit(page);
  const panel = await oyunNoktasi(page, { x: 1000, y: 400 });
  await page.mouse.move(panel.x, panel.y);
  await page.mouse.down();
  await page.mouse.move(panel.x + 150, panel.y, { steps: 10 });
  await page.mouse.up();
  expect(await sahne(page, 'aci')).toBe(0);
});
