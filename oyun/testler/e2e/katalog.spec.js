// Sikke harcama, 2. adım (Sueda, 2026-12-07): alt şeritte Katalog; sikkeyle süs alınır, dükkânda görünür.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec, durum, gorunenRenk, bakisaGec } from './yardimci.js';
import { testRengi } from '../../src/tezgah/susCiz.js';
import { SUSLER } from '../../src/veri/susler.js';

const s = (page, alan) => page.evaluate((a) => window.__oyun.scene.getScene('Tezgah')[a], alan);
async function tikla(page, k) {
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(80);
}
async function ac(page, sikke = 0, susler = []) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await oyunuAc(page);
  await sahneyeGec(page, 'Tezgah');
  await page.evaluate(({ sikke, susler }) => {
    const d = window.__oyun.registry.get('durum');
    window.__oyun.registry.set('durum', { ...d, dukkan: { ...d.dukkan, sikke, susler } });
    window.__oyun.scene.getScene('Tezgah').scene.restart({});
  }, { sikke, susler });
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.sys.isActive() && window.__oyun.scene.getScene('Tezgah').katalogDugmesi);
  await page.waitForTimeout(100);
  return hatalar;
}
const kart = async (page, id) => (await s(page, 'katalog')).kartlar.find((k) => k.id === id);

const bitkiler = SUSLER.filter((x) => x.kategori === 'A');

test('Katalog düğmesi paneli açar: 7 kategori + Alet sekmesi, Bitki sekmesinde ilk dört süs, ad ve fiyat; Kapat kapatır', async ({ page }) => {
  const hatalar = await ac(page, 0);
  expect((await s(page, 'katalog')).acik).toBe(false);
  await tikla(page, await s(page, 'katalogDugmesi'));
  const k = await s(page, 'katalog');
  expect(k.acik).toBe(true);
  expect(k.sekmeler.map((x) => x.ad)).toEqual(['Bitki', 'Işık', 'Duvar', 'Mobilya', 'Kafe', 'Büyücü', 'Sevimli', 'Alet']);
  expect(k.kategori).toBe('A');
  expect(k.kartlar.map((c) => [c.ad, c.fiyat, c.hal])).toEqual(bitkiler.slice(0, 4).map((x) => [x.ad, x.fiyat, 'pahali']));
  expect([k.sayfa, k.sayfaSayisi, k.oklarGorunur]).toEqual([0, 2, true]);
  await tikla(page, k.kapat);
  expect((await s(page, 'katalog')).acik).toBe(false);
  expect(hatalar).toEqual([]);
});

test('sekmeye tıklayınca o kategorinin süsleri ilk sayfadan gelir', async ({ page }) => {
  const hatalar = await ac(page, 0);
  await tikla(page, await s(page, 'katalogDugmesi'));
  await tikla(page, (await s(page, 'katalog')).ileri);
  expect((await s(page, 'katalog')).sayfa).toBe(1);
  for (const [i, kat] of ['B', 'C', 'D', 'E', 'F', 'G'].entries()) {
    await tikla(page, (await s(page, 'katalog')).sekmeler[i + 1].kutu);
    const k = await s(page, 'katalog');
    expect(k.kategori).toBe(kat);
    expect(k.sayfa).toBe(0);
    expect(k.kartlar.map((c) => c.id)).toEqual(SUSLER.filter((x) => x.kategori === kat).slice(0, 4).map((x) => x.id));
  }
  expect(hatalar).toEqual([]);
});

test('sikke yetmezse alınmaz, şerit ne kadar lazım olduğunu söyler', async ({ page }) => {
  await ac(page, 15);
  await tikla(page, await s(page, 'katalogDugmesi'));
  await tikla(page, (await kart(page, 'kaktus')).dugme);
  expect((await durum(page)).dukkan).toMatchObject({ sikke: 15, susler: [] });
  expect(await s(page, 'ileti')).toBe('Çiçekli kaktüs için 1 sikke daha lazım');
});

test('sikke yetince alınır: sayaç düşer, kart "Dükkânda", süs ilk boş yerde pencere görünümünde çizilir', async ({ page }) => {
  const hatalar = await ac(page, 50);
  expect(await s(page, 'susKutulari')).toEqual({});
  await tikla(page, await s(page, 'katalogDugmesi'));
  expect((await kart(page, 'kaktus')).hal).toBe('alinabilir');
  await tikla(page, (await kart(page, 'kaktus')).dugme);
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.sys.isActive() && window.__oyun.scene.getScene('Tezgah').katalog?.acik);
  expect((await durum(page)).dukkan).toMatchObject({ sikke: 34, susler: ['kaktus'] });
  expect((await durum(page)).dukkan.yerlesim.kaktus).toBeTruthy();
  expect(await s(page, 'sikkeSayaci')).toBe('34');
  expect((await kart(page, 'kaktus')).hal).toBe('alindi'); // katalog açık kalır
  await tikla(page, (await s(page, 'katalog')).kapat);
  await bakisaGec(page, 'pencere');
  const kutu = (await s(page, 'susKutulari')).kaktus;
  expect(kutu.x).toBe((await durum(page)).dukkan.yerlesim.kaktus.x * 4);
  const rgb = [16, 8, 0].map((b) => (testRengi('kaktus') >> b) & 255).join(',');
  expect(String(await gorunenRenk(page, kutu.test))).toBe(rgb);
  expect(hatalar).toEqual([]);
});

test('yere konan süs arka oda kapalıyken "Yakında": alınmaz, ileti odaya yönlendirir', async ({ page }) => {
  await ac(page, 500);
  await tikla(page, await s(page, 'katalogDugmesi'));
  await tikla(page, (await s(page, 'katalog')).sekmeler[3].kutu);
  const koltuk = await kart(page, 'kabak-koltuk');
  expect(koltuk.hal).toBe('yakinda');
  expect(koltuk.dugmeYazisi).toBe('Yakında');
  await tikla(page, koltuk.dugme);
  expect((await durum(page)).dukkan).toMatchObject({ sikke: 500, susler: [] });
  expect(await s(page, 'ileti')).toBe('Kabak koltuk yere konur; önce arka odayı aç');
});

test('katalog açıkken dünyaya tıklama boşa gider (müşterinin eşyası rafa gitmez)', async ({ page }) => {
  await ac(page, 0);
  await tikla(page, await s(page, 'katalogDugmesi'));
  const pencereEsya = await s(page, 'pencereEsyaKutusu');
  await tikla(page, pencereEsya);
  expect((await durum(page)).dukkan.raf).toEqual([]);
});

test('Büyücü sekmesi sayfalara bölünür; ikinci sayfadan alınır, katalog o sekme ve sayfada kalır', async ({ page }) => {
  const hatalar = await ac(page, 100);
  await tikla(page, await s(page, 'katalogDugmesi'));
  await tikla(page, (await s(page, 'katalog')).sekmeler[5].kutu);
  let k = await s(page, 'katalog');
  const buyucu = SUSLER.filter((x) => x.kategori === 'F');
  expect([k.sayfa, k.sayfaSayisi]).toEqual([0, Math.ceil(buyucu.length / 4)]);
  await tikla(page, k.ileri);
  k = await s(page, 'katalog');
  expect(k.sayfa).toBe(1);
  expect(k.kartlar.map((c) => c.id)).toEqual(buyucu.slice(4, 8).map((x) => x.id));
  await tikla(page, k.kartlar[0].dugme);
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.sys.isActive() && window.__oyun.scene.getScene('Tezgah').katalog?.acik);
  k = await s(page, 'katalog');
  expect([k.kategori, k.sayfa]).toEqual(['F', 1]);
  expect(k.kartlar[0].hal).toBe('alindi');
  await tikla(page, k.geri);
  expect((await s(page, 'katalog')).sayfa).toBe(0);
  expect(hatalar).toEqual([]);
});
