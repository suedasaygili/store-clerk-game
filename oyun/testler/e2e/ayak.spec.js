import { test, expect } from '@playwright/test';
import { oyunNoktasi, durum, sahneyeGec, gorunenRenk, dugmeyeTikla, musteriyeTikla, musteriyeVer } from './yardimci.js';
import { KRISTAL_KURE } from '../../src/veri/esyalar.js';
import { ALAN, PANEL, GENISLIK } from '../../src/ayarlar.js';
import { catlakCizgileri } from '../../src/aletler/incele/catlakSekli.js';
import { ayakOdagi, ayakParcalari, buyut } from '../../src/aletler/ayak/ayakKurallari.js';

const KURE = KRISTAL_KURE.kure;
const KILCAL = KRISTAL_KURE.kusurlar.find((k) => k.id === 'kilcal-catlak');
const ODAK = ayakOdagi(KURE);
const PARCALAR = ayakParcalari(KILCAL, KURE);
const renk = (h) => String([1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const oyunda = (a) => ({ x: ALAN.x + a.x, y: ALAN.y + a.y });
const TUTKAL = renk('#f0c060');
const CATLAK = renk('#140a05');

async function ayagaGit(page) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await page.goto('/?ekran=ayak');
  await page.waitForFunction(() => window.__oyun?.isBooted === true && window.__oyun.scene.getScenes(true).length > 0);
  await sahneyeGec(page, 'Ayak');
  await page.waitForTimeout(100);
  return hatalar;
}
const sahne = (page, alan) => page.evaluate((a) => window.__oyun.scene.getScene('Ayak')[a], alan);
const ciz = (page, alan) => page.evaluate((a) => window.__oyun.scene.getScene('Ayak').ayak[a], alan);
async function git(page, n, steps = 1) { const p = await oyunNoktasi(page, n); await page.mouse.move(p.x, p.y, { steps }); }
async function tikla(page, n) { const p = await oyunNoktasi(page, n); await page.mouse.click(p.x, p.y); await page.waitForTimeout(30); }
const orta = (k) => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 });
async function kalemiAl(page) { await tikla(page, orta(await ciz(page, 'kalemKutusu'))); }
async function basiliYol(page, noktalar) {
  await git(page, noktalar[0]);
  await page.mouse.down();
  for (const n of noktalar.slice(1)) await git(page, n, 6);
  await page.mouse.up();
  await page.waitForTimeout(50);
}
/** Çatlağın her kolu boyunca (büyütülmüş, oyun koordinatı) bir sürüş. */
const kollar = () => catlakCizgileri(KILCAL, 0, KURE).map(([a, b]) => [oyunda(buyut(a, ODAK)), oyunda(buyut(b, ODAK))]);

test('Ayak açılınca adım 6, İleri kapalı, ‹ Parlat / Hazır tepsisine ›, TUTKAL %0, ileti, konsol temiz', async ({ page }) => {
  const hatalar = await ayagaGit(page);
  expect((await durum(page)).adim).toBe(6);
  expect(await sahne(page, 'adimDurumlari')).toEqual(['bitti', 'bitti', 'bitti', 'bitti', 'bitti', 'etkin', 'bekliyor']);
  expect(await sahne(page, 'ileriAcik')).toBe(false);
  const yazilar = await page.evaluate(() => ['geri', 'ileri'].map((h) => window.__oyun.scene.getScene('Ayak').dugmeler[h].yazi.text));
  expect(yazilar).toEqual(['‹ Parlat', 'Hazır tepsisine ›']);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Ayak').tutkalBasligi.text)).toBe('TUTKAL');
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Ayak').yuzdeYazisi.text)).toBe('%0');
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Ayak').iletiYazisi.text)).toBe('Tutkal kalemine tıkla, sonra çatlağın üstünden geç');
  expect(hatalar).toEqual([]);
});

test('ayak büyütülmüş çizilir: çatlak koyu, çatlağın yanı ahşap', async ({ page }) => {
  await ayagaGit(page);
  const m = oyunda(PARCALAR[0]);
  expect(await gorunenRenk(page, { x: m.x + 1, y: m.y + 1 })).toEqual(CATLAK.split(',').map(Number));
  const yan = await gorunenRenk(page, { x: m.x, y: m.y + 40 });
  expect([renk('#5a3820'), renk('#7a4e2c'), renk('#3b2416'), renk('#2a180e')]).toContain(String(yan));
});

test('eli boşken ayakta sürmek doldurmaz, ileti kalemi gösterir', async ({ page }) => {
  await ayagaGit(page);
  const [a, b] = kollar()[0];
  await basiliYol(page, [a, b]);
  expect((await durum(page)).ayak.dolanlar).toEqual([]);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Ayak').iletiYazisi.text)).toBe('Önce tutkal kalemini al');
});

test('kalem alınınca elde görünür; keçeye tıklayınca tıklanan yere bırakılır', async ({ page }) => {
  await ayagaGit(page);
  await kalemiAl(page);
  expect(await sahne(page, 'eldeki')).toBe('kalem');
  await git(page, { x: 200, y: 600 });
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Ayak').ayak.el.visible)).toBe(true);
  const hedef = { x: 120, y: 570 };
  await tikla(page, hedef);
  expect(await sahne(page, 'eldeki')).toBe('bos');
  const k = await ciz(page, 'kalemKutusu');
  expect(Math.abs(k.x + k.w / 2 - hedef.x)).toBeLessThanOrEqual(8);
  expect(Math.abs(k.y + k.h / 2 - hedef.y)).toBeLessThanOrEqual(8);
});

test('kalem eldeyken basmadan geçmek doldurmaz (yalnızca basılıyken sürer)', async ({ page }) => {
  await ayagaGit(page);
  await kalemiAl(page);
  for (const [a, b] of kollar()) { await git(page, a); await git(page, b, 6); }
  expect((await durum(page)).ayak.dolanlar).toEqual([]);
});

test('çatlaktan uzakta sürmek iz bırakmaz (Sueda: taşınca iz kalmasın)', async ({ page }) => {
  await ayagaGit(page);
  const m = oyunda(PARCALAR[0]);
  const yer = { x: m.x - 200, y: m.y + 70 };
  const once = await gorunenRenk(page, yer);
  await kalemiAl(page);
  await basiliYol(page, [{ x: yer.x - 30, y: yer.y }, { x: yer.x + 30, y: yer.y }]);
  expect((await durum(page)).ayak.dolanlar).toEqual([]);
  expect(await gorunenRenk(page, yer)).toEqual(once);
});

test('her kolun üstünden basılı geçince çatlak dolar: %100, tutkal görünür, küre hazır tepsisine gider, müşteriye tıklayınca Teslim', async ({ page }) => {
  await ayagaGit(page);
  await kalemiAl(page);
  for (const [a, b] of kollar()) await basiliYol(page, [a, b]);
  expect((await durum(page)).ayak.dolanlar).toEqual(PARCALAR.map((_, i) => i));
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Ayak').yuzdeYazisi.text)).toBe('%100');
  expect(await gorunenRenk(page, oyunda(PARCALAR[0]))).toEqual(TUTKAL.split(',').map(Number));
  expect(await sahne(page, 'ileriAcik')).toBe(true);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Ayak').iletiYazisi.text)).toBe('Ayak sağlam: hazır tepsisine koy');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Tezgah');
  await page.waitForTimeout(80);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').iletiYazisi.text)).toBe('Kristal küre hazır: tepsiden al, müşteriye ver');
  await musteriyeVer(page);
  await sahneyeGec(page, 'Teslim');
});

test('Parlat’a dönüp gelince dolan parçalar korunur', async ({ page }) => {
  await ayagaGit(page);
  await kalemiAl(page);
  const [a, b] = kollar()[0];
  await basiliYol(page, [a, b]);
  const once = (await durum(page)).ayak.dolanlar;
  expect(once.length).toBeGreaterThan(0);
  await dugmeyeTikla(page, 'geri');
  await sahneyeGec(page, 'Parlat');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Ayak');
  expect((await durum(page)).ayak.dolanlar).toEqual(once);
});

test('fare alandan çıkınca sürme biter; basılı geri gelmek doldurmaz', async ({ page }) => {
  await ayagaGit(page);
  await kalemiAl(page);
  const [a, b] = kollar()[1];
  const m = oyunda(PARCALAR[0]);
  await git(page, { x: m.x - 200, y: m.y + 70 }); // ahşapta, çatlaktan uzak
  await page.mouse.down();
  await git(page, { x: PANEL.x + 100, y: 600 }, 3);
  await git(page, a, 3);
  await git(page, b, 6);
  await page.mouse.up();
  expect((await durum(page)).ayak.dolanlar).toEqual([]);
});

test('panel ve adım çubuğu taşmıyor', async ({ page }) => {
  await ayagaGit(page);
  const kutular = await page.evaluate(() => window.__oyun.scene.getScene('Ayak').children.list
    .filter((c) => c.type === 'Text' && c.text).map((c) => { const b = c.getBounds(); return { t: c.text, x: b.x, r: b.right }; }));
  for (const k of kutular) expect(k.r, k.t).toBeLessThanOrEqual(GENISLIK);
  const panelde = kutular.filter((k) => k.x >= PANEL.x);
  for (const k of panelde) expect(k.r, k.t).toBeLessThanOrEqual(PANEL.x + PANEL.w);
});
