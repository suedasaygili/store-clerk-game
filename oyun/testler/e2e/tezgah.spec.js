import { test, expect } from '@playwright/test';
import { oyunuAc, oyunNoktasi, durum, sahneyeGec, gorunenRenk, dugmeyeTikla, esyayiAl } from './yardimci.js';
import { ALAN, PANEL, GENISLIK } from '../../src/ayarlar.js';

const sahne = (page, a) => page.evaluate((x) => window.__oyun.scene.getScene('Tezgah')[x], a);
const ileti = (page) => page.evaluate(() => window.__oyun.scene.getScene('Tezgah').iletiYazisi.text);
async function tikla(page, n) { const p = await oyunNoktasi(page, n); await page.mouse.click(p.x, p.y); await page.waitForTimeout(40); }
const orta = (k) => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 });

test('Tezgâh: müşteri pencerede eşyayı uzatıyor, İleri kapalı, ileti yönlendirir, konsol temiz', async ({ page }) => {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await oyunuAc(page);
  expect((await durum(page)).gelen.alindi).toBe(false);
  expect(await sahne(page, 'ileriAcik')).toBe(false);
  expect(await ileti(page)).toBe('Müşteri pencerede bekliyor: uzattığı eşyaya tıkla');
  const e = await sahne(page, 'esyaKutusu');
  const p = await sahne(page, 'pencereKutusu');
  expect(e.x + e.w / 2).toBeGreaterThan(p.x);
  expect(e.x + e.w / 2).toBeLessThan(p.x + p.w);
  expect(hatalar).toEqual([]);
});

test('eşyaya tıklayınca gelen tepsisine geçer, İleri açılır ve İncele’ye götürür', async ({ page }) => {
  await oyunuAc(page);
  await esyayiAl(page);
  const e = await sahne(page, 'esyaKutusu');
  const t = await sahne(page, 'gelenTepsisi');
  expect(e.x + e.w / 2).toBeGreaterThanOrEqual(t.x);
  expect(e.x + e.w / 2).toBeLessThanOrEqual(t.x + t.w);
  expect(await sahne(page, 'ileriAcik')).toBe(true);
  expect(await ileti(page)).toBe('Kristal küre gelen tepsisinde: İncele’ye geç');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Incele');
});

test('eşyanın dışına (duvara, tezgâha) tıklamak eşyayı almaz', async ({ page }) => {
  await oyunuAc(page);
  await tikla(page, { x: ALAN.x + 40, y: ALAN.y + 40 });
  await tikla(page, { x: ALAN.x + 100, y: ALAN.y + 400 });
  expect((await durum(page)).gelen.alindi).toBe(false);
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
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Incele');
  await dugmeyeTikla(page, 'geri');
  await sahneyeGec(page, 'Tezgah');
  expect(await sahne(page, 'ileriAcik')).toBe(true);
  const e = await sahne(page, 'esyaKutusu');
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
