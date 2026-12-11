// Eşyaya özel akış: müşteri sırası (küre → tılsım → küre), adım çubuğu, Tezgâh ve Teslim eşyaya göre.
import { test, expect } from './temel.js';
import { oyunNoktasi, durum, sahneyeGec, gorunenRenk, dugmeyeTikla, esyayiAl, koseyeGir, bakisaGec, kaymaBitti } from './yardimci.js';

async function ac(page, adres) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await page.goto(adres);
  await page.waitForFunction(() => window.__oyun?.isBooted === true && window.__oyun.scene.getScenes(true).length > 0);
  return hatalar;
}
const sahne = (page, key, a) => page.evaluate(([k, x]) => window.__oyun.scene.getScene(k)[x], [key, a]);
const dugmeYazilari = (page, key) => page.evaluate((k) => ['geri', 'ileri'].map((h) => window.__oyun.scene.getScene(k).dugmeler[h]?.yazi.text ?? null), key);

/** Kristal küreyi teslim edip yeni müşteriyi (tılsım) Tezgâh'a getirir. */
async function tilsimTezgahta(page) {
  const hatalar = await ac(page, '/?ekran=teslim');
  await sahneyeGec(page, 'Teslim');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Tezgah');
  await page.waitForTimeout(100);
  return hatalar;
}

test('kristal küre teslim edilince tepsi boşalır, pencerede tılsım bekler; tılsım alınınca adım çubuğu 3 adım', async ({ page }) => {
  const hatalar = await tilsimTezgahta(page);
  const d = await durum(page);
  expect(d.esya).toBe(null);
  expect(d.dukkan.pencere).toEqual(['koruyucu-tilsim', 'iksir-sisesi', 'buyulu-yuzuk', 'buyulu-pelerin', 'buyulu-kalkan', 'buyulu-pusula', 'buyulu-hancer']);
  await kaymaBitti(page, 'pencere'); // teslimden sonra pencere görünümü
  await esyayiAl(page, 'koruyucu-tilsim');
  expect(await sahne(page, 'Tezgah', 'adimDurumlari')).toEqual(['etkin', 'bekliyor', 'bekliyor']);
  const fis = await sahne(page, 'Tezgah', 'fisYazilari');
  expect(fis[0]).toBe('Koruyucu tılsım');
  expect(fis[1]).toContain('Rünleri soldu, artık beni korumuyor.'); // + rastgele müşterinin ton başı / titizlik cümlesi
  expect(hatalar).toEqual([]);
});

test('tılsım alınınca rün köşesine yönlendirir, köşeye tıklamak Rün ekranını açar', async ({ page }) => {
  await tilsimTezgahta(page);
  await esyayiAl(page, 'koruyucu-tilsim');
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').iletiYazisi.text))
    .toBe('Koruyucu tılsım gelen tepsisinde: büyü ve rün köşesine tıkla');
  await koseyeGir(page, 'run');
  await sahneyeGec(page, 'Run');
  expect((await durum(page)).adim).toBe(2);
  expect(await sahne(page, 'Run', 'adimDurumlari')).toEqual(['bitti', 'etkin', 'bekliyor']);
  expect(await dugmeYazilari(page, 'Run')).toEqual(['‹ Gelen', 'Hazır tepsisine ›']);
});

test('tılsımın küçük resmi pencerede bronz; kristal kürede açık mavi', async ({ page }) => {
  await tilsimTezgahta(page);
  const e = await sahne(page, 'Tezgah', 'pencereEsyaKutusu');
  const orta = { x: e.x + e.w / 2, y: e.y + e.h / 2 };
  expect(['192,128,64', '224,160,96', '138,90,48']).toContain(String(await gorunenRenk(page, orta)));
});

test('rün köşesi açık: tıklayınca kilitli demez, köşe ahşap ve aletleri çizili', async ({ page }) => {
  await ac(page, '/');
  await bakisaGec(page, 'tezgah');
  const koseler = await sahne(page, 'Tezgah', 'koseKutulari');
  const k = koseler[1].kutu;
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h - 12 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(50);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').iletiYazisi.text)).not.toContain('kilitli');
  expect(['138,90,48', '122,78,40']).toContain(String(await gorunenRenk(page, { x: k.x + 6, y: k.y + k.h - 10 })));
  const isaret = await sahne(page, 'Tezgah', 'runAletIsareti');
  expect(String(await gorunenRenk(page, isaret))).toBe('127,232,255'); // ışık mürekkebi #7fe8ff
});

test('tılsım teslimde: mutlu söz ve satırlar tılsımdan; dükkân boşalınca müşteriler yeniden gelir', async ({ page }) => {
  const hatalar = await ac(page, '/?ekran=run');
  await sahneyeGec(page, 'Run');
  await page.evaluate(() => window.__oyun.scene.getScene('Run').scene.start('Teslim'));
  await sahneyeGec(page, 'Teslim');
  await page.waitForTimeout(100);
  expect(await sahne(page, 'Teslim', 'adimDurumlari')).toEqual(['bitti', 'bitti', 'etkin']);
  expect(await dugmeYazilari(page, 'Teslim')).toEqual([null, 'Pencereye dön ›']); // teslim edildi: geri yok
<<<<<<< HEAD
  expect(await sahne(page, 'Teslim', 'balonYazisi')).toBe('Hm. Tam olması gerektiği gibi. Rünler yine parlıyor. Bu gece rahat uyurum.'); // kısayol müşterisi İnsan · Cadı (gizemli)
=======
  expect(await sahne(page, 'Teslim', 'balonYazisi')).toBe('Bora: Kehanet doğru çıktı… Rünler yine parlıyor! Kendimi şimdiden güvende hissediyorum.'); // kısayol müşterisi İnsan · Cadı (gizemli)
>>>>>>> origin/main
  expect(await sahne(page, 'Teslim', 'panelYazilari')).toEqual(['TESLİM', '✓ Koruma rünü yandı', '✓ Işık rünü yandı', '✓ Bağ rünü yandı', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Tezgah');
  // Kısayolda kristal küre, iksir şişesi, yüzük ve pelerin pencerede bekliyordu: tılsım teslim edilince onlar kalır
  expect((await durum(page)).esya).toBe(null);
  expect((await durum(page)).dukkan.pencere).toEqual(['kristal-kure', 'iksir-sisesi', 'buyulu-yuzuk', 'buyulu-pelerin', 'buyulu-kalkan', 'buyulu-pusula', 'buyulu-hancer']);
  expect(hatalar).toEqual([]);
});
