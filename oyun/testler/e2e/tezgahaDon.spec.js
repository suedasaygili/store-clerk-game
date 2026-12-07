// Sueda: "Herhangi bir istasyonun içinden direkt tezgâha dönülebilsin" (adımları tek tek geri gitmeden).
import { test, expect } from './temel.js';
import { oyunuAc, etkinSahne, durum, dugmeyeTikla, sahneyeGec } from './yardimci.js';

for (const [ekran, sahne] of [['incele', 'Incele'], ['sabitle', 'Sabitle'], ['onar', 'Onar'], ['parlat', 'Parlat'], ['ayak', 'Ayak'], ['run', 'Run'], ['doldur', 'Doldur'], ['tas', 'Tas'], ['dikis', 'Dikis'], ['cekic', 'Cekic']]) {
  test(`${sahne}: Tezgâh düğmesi tek tıkla tezgâha döndürür, iş kaldığı yerde kalır`, async ({ page }) => {
    await oyunuAc(page, `/?ekran=${ekran}`);
    await sahneyeGec(page, sahne);
    await dugmeyeTikla(page, 'tezgah');
    await sahneyeGec(page, 'Tezgah');
    const d = await durum(page);
    expect(d.esya).not.toBeNull(); // eşya tepside kalır
    expect(d.gelen.sonSahne).toBe(sahne); // köşeye tıklayınca buradan sürer
    expect(d.gelen.hazir ?? false).toBe(false); // hazır tepsisine konmaz
    // Sueda: "Tezgâha basınca pencereye dönüyor" → kamera tezgâh görünümünde açılmalı
    expect(d.bakis).toBe('tezgah');
    await expect.poll(() => page.evaluate(() => window.__oyun.scene.getScene('Tezgah').cameras.main.scrollY)).toBe(520);
  });
}

test('Teslim ekranında Tezgâh düğmesi yok (orada "Pencereye dön" var)', async ({ page }) => {
  await oyunuAc(page, '/?ekran=teslim');
  await sahneyeGec(page, 'Teslim');
  expect(await page.evaluate(() => window.__oyun.scene.getScenes(true)[0].dugmeler.tezgah)).toBeNull();
});

test('Tezgâh ekranının kendisinde Tezgâh düğmesi yok', async ({ page }) => {
  await oyunuAc(page);
  expect(await etkinSahne(page)).toBe('Tezgah');
  expect(await page.evaluate(() => window.__oyun.scene.getScenes(true)[0].dugmeler.tezgah ?? null)).toBeNull();
});
