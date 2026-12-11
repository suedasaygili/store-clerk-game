import { test, expect } from './temel.js';
import { oyunuAc } from './yardimci.js';

const sahne = (page, a) => page.evaluate((x) => window.__oyun.scene.getScene('Tezgah')[x], a);

test('hatırlama: geri gelen müşterinin fişi adıyla başlar ve geçen tamiri anar; fiş kâğıda sığar', async ({ page }) => {
  await oyunuAc(page, '/?ekran=donen-musteri');
  await page.waitForFunction(() => window.__oyun?.scene.getScene('Tezgah')?.fisYazilari);
  const fis = await sahne(page, 'fisYazilari');
  expect(fis[0]).toBe('Kristal küre');
  expect(fis[1]).toMatch(/^Nirel: Ben geldim! İksir şişesi hâlâ pırıl pırıl\./);
  const sigiyor = await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Tezgah');
    const k = s.dk.fisKutusu;
    const yazi = s.dunya.list.find((o) => o.text === s.fisYazilari[1]);
    return yazi.y + yazi.height <= k.y + k.h;
  });
  expect(sigiyor).toBe(true);
});

test('hatırlama: en uzun ad + en uzun baş + titizlik cümlesi bile her eşyanın fişine sığar', async ({ page }) => {
  await oyunuAc(page, '/?ekran=donen-musteri');
  await page.waitForFunction(() => window.__oyun?.scene.getScene('Tezgah')?.fisYazilari);
  const tasanlar = await page.evaluate(async () => {
    const { MUSTERILER, OZEL_ESYALAR } = await import('/src/veri/esyalar.js');
    const { YENI_ESYALAR } = await import('/src/veri/yeniEsyalar.js');
    const { ISIMLER, hatirlamaSozu } = await import('/src/musteri/hatirlama.js');
    const { TONLAR, tonSozleri } = await import('/src/veri/musteriTipleri.js');
    const s = window.__oyun.scene.getScene('Tezgah');
    const k = s.dk.fisKutusu;
    const sozYazisi = s.dunya.list.find((o) => o.text === s.fisYazilari[1]);
    const enUzun = (l) => l.reduce((a, b) => (b.length > a.length ? b : a), '');
    const ad = enUzun(Object.values(ISIMLER).flat());
    const baslar = [...TONLAR.map((t) => tonSozleri(t).fisBasi), ...['mutlu', 'memnun', 'uzgun'].flatMap((ruh) => [false, true].map((paket) => hatirlamaSozu({ esya: 'koruyucu-tilsim', ruh, iz: 0, paket })))];
    const bas = enUzun(baslar);
    const olc = s.add.text(0, 0, '', { fontFamily: sozYazisi.style.fontFamily, fontSize: sozYazisi.style.fontSize, wordWrap: { width: k.w - 20 }, lineSpacing: 1 });
    const sinir = k.y + k.h - sozYazisi.y;
    const sonuc = [];
    for (const e of [...MUSTERILER, ...OZEL_ESYALAR, ...YENI_ESYALAR]) {
      olc.setText([`${ad}: ${bas}`, e.musteriSozu, 'Bir çizik bile olmasın, ona göre.'].filter(Boolean).join(' '));
      if (olc.height > sinir) sonuc.push(`${e.id} ${olc.height}>${sinir}`);
    }
    // Özel müşteriler: kendi sözü + titizlik (ad öneki ve hatırlama eki fişte yok, Teslim balonunda)
    const { OZEL_MUSTERILER } = await import('/src/veri/ozelMusteriler.js');
    for (const o of OZEL_MUSTERILER) o.fisSozleri.forEach((soz, i) => {
      olc.setText([soz, 'Bir çizik bile olmasın, ona göre.'].join(' '));
      if (olc.height > sinir) sonuc.push(`${o.id} ${i + 1}. ziyaret ${olc.height}>${sinir}`);
    });
    olc.destroy();
    return sonuc;
  });
  expect(tasanlar).toEqual([]);
});
