import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi } from './yardimci.js';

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

test('pencere balonu: eşyasını uzatan müşterinin sözü pencerenin solunda balonda; duvarda kalır, raflara taşmaz', async ({ page }) => {
  await oyunuAc(page);
  const b = await sahne(page, 'pencereBalonu');
  const fisSoz = await page.evaluate(async () => {
    const { penceredekiSoz } = await import('/src/tezgah/dukkan.js');
    const s = window.__oyun.scene.getScene('Tezgah');
    return penceredekiSoz(s.durum, s.durum.dukkan.pencere[0]);
  });
  expect(b.yazi).toBe(fisSoz);
  const p = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').dk.pencereKutusu); // dünya koordinatı (balon da)
  expect(b.kutu.x + b.kutu.w).toBeLessThanOrEqual(p.x); // pencerenin solunda
  expect(b.kutu.x).toBeGreaterThanOrEqual(280); // sol raflara binmez
  expect(b.kutu.y).toBeGreaterThanOrEqual(p.y); // pencere kemerinin altında
  expect(b.kutu.y + b.kutu.h).toBeLessThanOrEqual(p.y + p.h); // pencere pervazının üstünde biter
});

test('pencere balonu: en uzun söz (özel müşteri + titizlik) bile balona ve duvara sığar', async ({ page }) => {
  await oyunuAc(page);
  const tasan = await page.evaluate(async () => {
    const { OZEL_MUSTERILER } = await import('/src/veri/ozelMusteriler.js');
    const s = window.__oyun.scene.getScene('Tezgah');
    const p = s.dk.pencereKutusu;
    const sonuc = [];
    for (const o of OZEL_MUSTERILER) for (const soz of o.fisSozleri) {
      const k = s.pencereBalonuOlc(`${soz} İz istemem, lütfen dikkatli ol!`);
      if (k.y + k.h > p.y + p.h) sonuc.push(`${o.id} ${k.h}`);
    }
    return sonuc;
  });
  expect(tasan).toEqual([]);
});

test('pencere balonu: eşya hazırken bekleyen sahibinde ve boş pencerede balon yok', async ({ page }) => {
  await oyunuAc(page, '/?ekran=paket');
  await page.waitForFunction(() => window.__oyun?.scene.getScene('Tezgah')?.dk);
  expect(await sahne(page, 'pencereBalonu')).toBe(null);
});

test('pencere balonu: müşteri gelince birkaç saniye görünür, sonra kaybolur (duvardaki süsler kapanmasın); müşterinin üstüne gelince yine görünür', async ({ page }) => {
  await oyunuAc(page);
  const gorunur = () => page.evaluate(() => window.__oyun.scene.getScene('Tezgah').pencereBalonu.gorunur);
  expect(await gorunur()).toBe(true);
  await page.evaluate(() => { window.__oyun.scene.getScene('Tezgah').pencereBalonuBitis = 0; }); // süre doldu
  await page.waitForTimeout(400);
  expect(await gorunur()).toBe(false);
  // Aynı müşteri dururken ekran yeniden çizilince balon kendiliğinden açılmaz
  await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').scene.restart({}));
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.pencereBalonu);
  await page.waitForTimeout(300);
  expect(await gorunur()).toBe(false);
  // Fare müşterinin üstüne gelince görünür
  const m = await page.evaluate(() => { const s = window.__oyun.scene.getScene('Tezgah'); const k = s.ek(s.dk.musteriKutusu); return { x: k.x + k.w / 2, y: k.y + 60 }; }); // ekran koordinatı
  const p = await oyunNoktasi(page, m);
  await page.mouse.move(p.x, p.y);
  await page.waitForTimeout(400);
  expect(await gorunur()).toBe(true);
});
