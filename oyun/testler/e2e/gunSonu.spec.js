// Gün sonu özeti (Sueda 2026-12-11). Tasarım: docs/superpowers/specs/2026-12-11-gun-sonu-design.md
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, dugmeyeTikla, sahneyeGec, durum } from './yardimci.js';

const kart = (page) => page.evaluate(() => window.__oyun.scene.getScene('Tezgah').gunSonu?.bilgi());
const tikla = async (page, kutu) => {
  const p = await oyunNoktasi(page, { x: kutu.x + kutu.w / 2, y: kutu.y + kutu.h / 2 });
  await page.mouse.click(p.x, p.y);
};

test('günün son teslimi: Pencereye dön › sonrası gün sonu kartı açılır, sayılar doğru', async ({ page }) => {
  await oyunuAc(page, '/?ekran=teslim');
  await sahneyeGec(page, 'Teslim');
  // Bu teslim günün sonuncusu: pencere ve raf boş, gün içinde 3 tamir 20 sikke yapılmış, biri geri gelmiş
  await page.evaluate(() => {
    const d = window.__oyun.registry.get('durum');
    const gun = { tamir: 3, sikke: 20, donenler: [{ ad: 'Borka', esya: 'iksir-sisesi' }] };
    window.__oyun.registry.set('durum', { ...d, dukkan: { ...d.dukkan, pencere: [], raf: [], gun, hikaye: { dalga: 2, kehanet: null, hatiralar: [] } } });
  });
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Tezgah');
  // (Tezgâh açılışta bir kez kurulmuş olabilir: eski kartı değil, yenisini bekle)
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah').gunSonu?.bilgi().gorunur, null, { timeout: 3000 });
  const b = await kart(page);
  expect(b.baslik).toBe('2. gün bitti');
  expect(b.tamir).toBe('4'); // bu teslim de sayıldı
  expect(b.sikke).toBe('+30'); // izsiz teslim: 10 sikke
  expect(b.donenler).toBe('Borka (iksir şişesi)');
  expect((await durum(page)).dukkan.hikaye.dalga).toBe(3);
});

test('kart açıkken tezgâha tıklama geçmez; Yeni güne başla › kartı kapatır, bir daha açılmaz', async ({ page }) => {
  await oyunuAc(page, '/?ekran=gun-sonu');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.gunSonu);
  let b = await kart(page);
  expect(b.gorunur).toBe(true);
  expect(b.baslik).toBe('3. gün bitti');
  expect(b.sikke).toBe('+38');
  expect(b.donenler).toBe('Nirel (iksir şişesi), Borka (koruyucu tılsım)');
  // pencere eşyasına tıklamak (kart altında) bir şey almaz
  const pencereEsya = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').pencereEsyaKutusu);
  const rafOnce = (await durum(page)).dukkan.raf.length;
  if (pencereEsya) await tikla(page, pencereEsya);
  await page.waitForTimeout(200);
  expect((await durum(page)).dukkan.raf.length).toBe(rafOnce);
  // düğme kapatır
  await tikla(page, b.dugme);
  await page.waitForFunction(() => !window.__oyun.scene.getScene('Tezgah').gunSonu?.bilgi().gorunur);
  expect((await durum(page)).dukkan.gunSonu).toBeUndefined();
  // kapandıktan sonra pencere eşyası alınabilir
  const k = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').pencereEsyaKutusu);
  await tikla(page, k);
  await page.waitForFunction((n) => window.__oyun.registry.get('durum').dukkan.raf.length > n, rafOnce);
});

test('kart yazıları kartın içinde kalır (uzun dönen listesi alt alta kayar)', async ({ page }) => {
  await oyunuAc(page, '/?ekran=gun-sonu');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.gunSonu);
  const tasan = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').gunSonu.tasanlar());
  expect(tasan).toEqual([]);
});
