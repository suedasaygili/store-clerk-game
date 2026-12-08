// Sikke harcama, 2. adım (Sueda, 2026-12-07): alt şeritte Katalog; sikkeyle süs alınır, dükkânda görünür.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec, durum, gorunenRenk, bakisaGec } from './yardimci.js';
import { SUS_RENKLERI } from '../../src/tezgah/susCiz.js';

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

test('Katalog düğmesi paneli açar: üç süs, ad ve fiyat; Kapat kapatır', async ({ page }) => {
  const hatalar = await ac(page, 0);
  expect((await s(page, 'katalog')).acik).toBe(false);
  await tikla(page, await s(page, 'katalogDugmesi'));
  const k = await s(page, 'katalog');
  expect(k.acik).toBe(true);
  expect(k.kartlar.map((c) => [c.ad, c.fiyat, c.hal])).toEqual([['Saksı bitkisi', 20, 'pahali'], ['Mum şamdanı', 40, 'pahali'], ['Yıldız bayrakları', 60, 'pahali']]);
  await tikla(page, k.kapat);
  expect((await s(page, 'katalog')).acik).toBe(false);
  expect(hatalar).toEqual([]);
});

test('sikke yetmezse alınmaz, şerit ne kadar lazım olduğunu söyler', async ({ page }) => {
  await ac(page, 15);
  await tikla(page, await s(page, 'katalogDugmesi'));
  await tikla(page, (await kart(page, 'saksi')).dugme);
  expect((await durum(page)).dukkan).toMatchObject({ sikke: 15, susler: [] });
  expect(await s(page, 'ileti')).toBe('Saksı bitkisi için 5 sikke daha lazım');
});

test('sikke yetince alınır: sayaç düşer, kart "Dükkânda", süs pencere görünümünde çizilir', async ({ page }) => {
  const hatalar = await ac(page, 50);
  expect(await s(page, 'susKutulari')).toEqual({});
  await tikla(page, await s(page, 'katalogDugmesi'));
  expect((await kart(page, 'saksi')).hal).toBe('alinabilir');
  await tikla(page, (await kart(page, 'saksi')).dugme);
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.sys.isActive() && window.__oyun.scene.getScene('Tezgah').katalog?.acik);
  expect((await durum(page)).dukkan).toMatchObject({ sikke: 30, susler: ['saksi'] });
  expect(await s(page, 'sikkeSayaci')).toBe('30');
  expect((await kart(page, 'saksi')).hal).toBe('alindi'); // katalog açık kalır
  await tikla(page, (await s(page, 'katalog')).kapat);
  await bakisaGec(page, 'pencere');
  const kutu = (await s(page, 'susKutulari')).saksi;
  const renkler = Object.values(SUS_RENKLERI.saksi).map((h) => [16, 8, 0].map((b) => (h >> b) & 255).join(','));
  expect(renkler).toContain(String(await gorunenRenk(page, kutu.test)));
  expect(hatalar).toEqual([]);
});

test('alınmış üç süs pencere görünümünde, hatıralarla ve pencereyle çakışmadan', async ({ page }) => {
  await ac(page, 0, ['saksi', 'samdan', 'flama']);
  const k = await s(page, 'susKutulari');
  expect(Object.keys(k).sort()).toEqual(['flama', 'saksi', 'samdan']);
  const p = await s(page, 'pencereKutusu');
  expect(k.saksi.x + k.saksi.w).toBeLessThanOrEqual(p.x);
  expect(k.samdan.x).toBeGreaterThanOrEqual(p.x + p.w);
  expect(k.flama.y).toBeLessThan(p.y); // duvarın en üstünde, pencerenin kemerinden önce başlar
});

test('katalog açıkken dünyaya tıklama boşa gider (müşterinin eşyası rafa gitmez)', async ({ page }) => {
  await ac(page, 0);
  await tikla(page, await s(page, 'katalogDugmesi'));
  const pencereEsya = await s(page, 'pencereEsyaKutusu');
  await tikla(page, pencereEsya);
  expect((await durum(page)).dukkan.raf).toEqual([]);
});

test('3ten fazla süs: Katalog sayfalara bölünür, › ve ‹ sayfa değiştirir; çizimi olmayan süs de kart alır', async ({ page }) => {
  const hatalar = await ac(page, 100);
  await page.evaluate(async () => {
    const { SUSLER } = await import('/src/veri/susler.js');
    for (const id of ['deneme-1', 'deneme-2']) SUSLER.push({ id, ad: `Deneme ${id.at(-1)}`, fiyat: 5, yer: ['yuzey'] });
    window.__oyun.scene.getScene('Tezgah').scene.restart({ katalogAcik: true });
  });
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.katalog?.acik);
  let k = await s(page, 'katalog');
  expect([k.sayfa, k.sayfaSayisi]).toEqual([0, 2]);
  expect(k.kartlar.map((c) => c.id)).toEqual(['saksi', 'samdan', 'flama']);
  await tikla(page, k.ileri);
  k = await s(page, 'katalog');
  expect(k.sayfa).toBe(1);
  expect(k.kartlar.map((c) => c.id)).toEqual(['deneme-1', 'deneme-2']);
  await tikla(page, k.kartlar[0].dugme); // ikinci sayfadan da alınır, katalog o sayfada kalır
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.sys.isActive() && window.__oyun.scene.getScene('Tezgah').katalog?.acik);
  k = await s(page, 'katalog');
  expect(k.sayfa).toBe(1);
  expect(k.kartlar[0].hal).toBe('alindi');
  await tikla(page, k.geri);
  expect((await s(page, 'katalog')).sayfa).toBe(0);
  expect(hatalar).toEqual([]);
});

test('tek sayfada ‹ › okları görünmez', async ({ page }) => {
  await ac(page, 0);
  await tikla(page, await s(page, 'katalogDugmesi'));
  const k = await s(page, 'katalog');
  expect(k.sayfaSayisi).toBe(1);
  expect(k.oklarGorunur).toBe(false);
});
