import { test, expect } from '@playwright/test';
import { oyunuAc, oyunNoktasi, durum, sahneyeGec, gorunenRenk, dugmeyeTikla, esyayiAl, penceredenAl, raftanSec, musteriyeTikla, koseyeGir } from './yardimci.js';
import { ALAN, PANEL, GENISLIK } from '../../src/ayarlar.js';

const sahne = (page, a) => page.evaluate((x) => window.__oyun.scene.getScene('Tezgah')[x], a);
const ileti = (page) => page.evaluate(() => window.__oyun.scene.getScene('Tezgah').iletiYazisi.text);
async function tikla(page, n) { const p = await oyunNoktasi(page, n); await page.mouse.click(p.x, p.y); await page.waitForTimeout(60); }
const orta = (k) => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 });

test('Tezgâh: müşteri pencerede eşyasını uzatıyor, raf ve tepsi boş, İleri kapalı, konsol temiz', async ({ page }) => {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await oyunuAc(page);
  const d = await durum(page);
  expect(d.esya).toBe(null);
  expect(d.dukkan).toEqual({ pencere: ['kristal-kure', 'koruyucu-tilsim'], raf: [] });
  expect(await ileti(page)).toBe('Müşteri pencerede bekliyor: uzattığı eşyaya tıkla, eşya rafa konur');
  expect(await sahne(page, 'fisYazilari')).toEqual(['MÜŞTERİ FİŞİ', 'Tepsi boş', 'Raftan bir eşya seç.']);
  const e = await sahne(page, 'pencereEsyaKutusu');
  const p = await sahne(page, 'pencereKutusu');
  expect(e.x + e.w / 2).toBeGreaterThan(p.x);
  expect(e.x + e.w / 2).toBeLessThan(p.x + p.w);
  expect(await sahne(page, 'rafKutulari')).toEqual([]);
  expect(hatalar).toEqual([]);
});

test('penceredeki eşyaya tıklayınca rafa konur, sıradaki müşteri gelir; ikisi de alınınca pencere boş', async ({ page }) => {
  await oyunuAc(page);
  await penceredenAl(page);
  expect((await durum(page)).dukkan).toEqual({ pencere: ['koruyucu-tilsim'], raf: ['kristal-kure'] });
  await penceredenAl(page);
  expect((await durum(page)).dukkan).toEqual({ pencere: [], raf: ['kristal-kure', 'koruyucu-tilsim'] });
  expect(await sahne(page, 'pencereEsyaKutusu')).toBe(null);
  expect((await sahne(page, 'rafKutulari')).map((r) => r.id)).toEqual(['kristal-kure', 'koruyucu-tilsim']);
  expect(await ileti(page)).toBe('Raftan bir eşya seç: gelen tepsisine konur');
});

test('raftaki tılsım bronz, küre açık mavi görünür', async ({ page }) => {
  await oyunuAc(page);
  await penceredenAl(page);
  await penceredenAl(page);
  const raf = await sahne(page, 'rafKutulari');
  const kure = await gorunenRenk(page, orta(raf[0].kutu));
  expect(['159,208,240', '74,122,168']).toContain(String(kure));
  const tilsim = await gorunenRenk(page, orta(raf[1].kutu));
  expect(['192,128,64', '224,160,96', '138,90,48']).toContain(String(tilsim));
});

test('raftan seçilen eşya gelen tepsisine geçer; kendi köşesine tıklayınca işi açılır (Sueda: istasyona tıklayıp gir)', async ({ page }) => {
  await oyunuAc(page);
  await esyayiAl(page, 'koruyucu-tilsim');
  const d = await durum(page);
  expect(d.esya.id).toBe('koruyucu-tilsim');
  expect(d.dukkan.raf).toEqual(['kristal-kure']);
  const e = await sahne(page, 'tepsiKutusu');
  const t = await sahne(page, 'gelenTepsisi');
  expect(e.x + e.w / 2).toBeGreaterThanOrEqual(t.x);
  expect(e.x + e.w / 2).toBeLessThanOrEqual(t.x + t.w);
  expect(await sahne(page, 'adimDurumlari')).toEqual(['etkin', 'bekliyor', 'bekliyor']);
  expect(await ileti(page)).toBe('Koruyucu tılsım gelen tepsisinde: büyü ve rün köşesine tıkla');
  expect(await sahne(page, 'dugmeler')).toEqual({ geri: null, ileri: null }); // İleri düğmesi yok: istasyona tıklanır
  await koseyeGir(page, 'cam');
  await page.waitForTimeout(80);
  expect(await ileti(page)).toBe('Koruyucu tılsım büyü ve rün köşesinde onarılır');
  await koseyeGir(page, 'run');
  await sahneyeGec(page, 'Run');
});

test('başlanmamış eşya tepsideyken başka eşya seçilirse eskisi rafa döner', async ({ page }) => {
  await oyunuAc(page);
  await penceredenAl(page);
  await penceredenAl(page);
  await esyayiAl(page, 'kristal-kure');
  await raftanSec(page, 'koruyucu-tilsim');
  await page.waitForFunction(() => window.__oyun.registry.get('durum').esya?.id === 'koruyucu-tilsim');
  expect((await durum(page)).dukkan.raf).toEqual(['kristal-kure']);
});

test('tepsideki eşyaya başlandıysa raftan başka eşya alınmaz, ileti yönlendirir', async ({ page }) => {
  await oyunuAc(page);
  await penceredenAl(page);
  await penceredenAl(page);
  await esyayiAl(page, 'kristal-kure');
  await koseyeGir(page);
  await sahneyeGec(page, 'Incele');
  await dugmeyeTikla(page, 'geri');
  await sahneyeGec(page, 'Tezgah');
  await page.waitForTimeout(100);
  await raftanSec(page, 'koruyucu-tilsim');
  expect((await durum(page)).esya.id).toBe('kristal-kure');
  expect(await ileti(page)).toBe('Önce tepsideki Kristal küre bitsin, sonra raftan yenisini al');
});

test('eşyanın dışına (duvara, tezgâha) tıklamak hiçbir şey almaz', async ({ page }) => {
  await oyunuAc(page);
  await tikla(page, { x: ALAN.x + 400, y: ALAN.y + 40 });
  await tikla(page, { x: ALAN.x + 100, y: ALAN.y + 400 });
  expect((await durum(page)).dukkan.raf).toEqual([]);
});

test('kilitli köşeye tıklayınca hangi köşe olduğu söylenir', async ({ page }) => {
  await oyunuAc(page);
  const koseler = await sahne(page, 'koseKutulari');
  expect(koseler.map((k) => k.id)).toEqual(['cam', 'run', 'kagit', 'mekanik']);
  await tikla(page, orta(koseler[2].kutu));
  expect(await ileti(page)).toBe('Kâğıt ve kumaş köşesi henüz kilitli');
  await tikla(page, orta(koseler[3].kutu));
  expect(await ileti(page)).toBe('Mekanik köşesi henüz kilitli');
});

test('sahne çizili: pencerede gece göğü, tezgâhın cam köşesi ahşap', async ({ page }) => {
  await oyunuAc(page);
  const p = await sahne(page, 'pencereKutusu');
  const gok = await gorunenRenk(page, { x: p.x + 10, y: p.y + p.h - 30 });
  expect(['47,90,138', '38,72,112']).toContain(String(gok));
  const cam = (await sahne(page, 'koseKutulari'))[0].kutu;
  const ahsap = await gorunenRenk(page, { x: cam.x + 6, y: cam.y + cam.h - 10 });
  expect(['138,90,48', '122,78,40']).toContain(String(ahsap));
});

test('Geri dönüp gelince eşya tepside kalır', async ({ page }) => {
  await oyunuAc(page);
  await esyayiAl(page);
  await koseyeGir(page);
  await sahneyeGec(page, 'Incele');
  await dugmeyeTikla(page, 'geri');
  await sahneyeGec(page, 'Tezgah');
  const e = await sahne(page, 'tepsiKutusu');
  const t = await sahne(page, 'gelenTepsisi');
  expect(e.x + e.w / 2).toBeGreaterThanOrEqual(t.x);
  expect(e.x + e.w / 2).toBeLessThanOrEqual(t.x + t.w);
});

test('yazılar taşmıyor', async ({ page }) => {
  await oyunuAc(page);
  const kutular = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').children.list
    .filter((c) => c.type === 'Text' && c.text).map((c) => { const b = c.getBounds(); return { t: c.text, x: b.x, r: b.right }; }));
  for (const k of kutular) expect(k.r, k.t).toBeLessThanOrEqual(GENISLIK);
  for (const k of kutular.filter((q) => q.x >= PANEL.x)) expect(k.r, k.t).toBeLessThanOrEqual(PANEL.x + PANEL.w);
  for (const k of kutular.filter((q) => q.x < PANEL.x)) expect(k.r, k.t).toBeLessThanOrEqual(ALAN.x + ALAN.w);
});

test('tepsi boşken köşeye tıklamak raftan eşya seçmeyi söyler; deneme kısayolları gizli, düğmeyle açılır', async ({ page }) => {
  await oyunuAc(page);
  await koseyeGir(page, 'cam');
  await page.waitForTimeout(80);
  expect(await ileti(page)).toBe('Önce raftan bir eşya seç');
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').kisayollar.every((k) => !k.gorunur()))).toBe(true);
  const d = await sahne(page, 'kisayolDugmesi');
  await tikla(page, orta(d));
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').kisayollar.every((k) => k.gorunur()))).toBe(true);
});

test('alet simgeleri büyük ve köşelere dağınık: kalem ve mürekkep şişesi rün köşesinde', async ({ page }) => {
  await oyunuAc(page);
  const isaret = await sahne(page, 'runAletIsareti');
  const run = (await sahne(page, 'koseKutulari'))[1].kutu;
  expect(isaret.x).toBeGreaterThan(run.x);
  expect(isaret.x).toBeLessThan(run.x + run.w);
  expect(String(await gorunenRenk(page, isaret))).toBe('127,232,255');
});

/** Tılsımı bitmiş (hazır tepsisinde) hâlde Tezgâh'ı açar. */
async function hazirTilsim(page) {
  await page.goto('/?ekran=run');
  await sahneyeGec(page, 'Run');
  await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Run');
    const d = s.registry.get('durum');
    s.registry.set('durum', { ...d, gelen: { ...d.gelen, basladi: true, hazir: true } });
    s.scene.start('Tezgah');
  });
  await sahneyeGec(page, 'Tezgah');
  await page.waitForTimeout(80);
}

test('Sueda: hazır eşya elle alınıp müşteriye verilir; eli boşken müşteriye tıklamak yönlendirir', async ({ page }) => {
  await hazirTilsim(page);
  await musteriyeTikla(page);
  await page.waitForTimeout(80);
  expect(await sahne(page, 'scene').then(() => page.evaluate(() => window.__oyun.scene.getScenes(true)[0].scene.key))).toBe('Tezgah');
  expect(await ileti(page)).toBe('Önce hazır tepsisindeki Koruyucu tılsım’ı al');
  const h = await sahne(page, 'hazirKutusu');
  await tikla(page, orta(h));
  expect(await sahne(page, 'eldeki')).toBe('koruyucu-tilsim');
  expect(await ileti(page)).toBe('Koruyucu tılsım elinde: müşteriye tıkla, ver');
  // El, fareyi izler
  await page.mouse.move(...Object.values(await oyunNoktasi(page, { x: 300, y: 200 })));
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').elResmi.visible)).toBe(true);
  await musteriyeTikla(page);
  await sahneyeGec(page, 'Teslim');
});

test('eldeki hazır eşya tepsiye geri tıklanınca yerine konur', async ({ page }) => {
  await hazirTilsim(page);
  const h = await sahne(page, 'hazirKutusu');
  await tikla(page, orta(h));
  await tikla(page, orta(h));
  expect(await sahne(page, 'eldeki')).toBe(null);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').hazirResmi.visible)).toBe(true);
});
