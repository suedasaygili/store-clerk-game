// Açılış ekranı (Sueda 2026-12-17): imza (çatlayıp dikilen logo) → ana menü; Yeni oyun, kilitli Devam et, Ayarlar,
// Emeği geçenler, TR | EN, fare küreye gelince çatlak parlar. Diğer testler açılışı atlar (temel.js).
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec, etkinSahne } from './yardimci.js';

const bilgi = (page) => page.evaluate(() => {
  const b = window.__oyun.scene.getScene('Acilis').bilgi;
  return JSON.parse(JSON.stringify(b));
});
const tikla = async (page, kutu) => {
  const p = await oyunNoktasi(page, { x: kutu.x + kutu.w / 2, y: kutu.y + kutu.h / 2 });
  await page.mouse.click(p.x, p.y);
};
const acilisiAc = async (page, adres = '/') => {
  await page.addInitScript(() => { window.__acilisiAtla = false; });
  await oyunuAc(page, adres);
  await sahneyeGec(page, 'Acilis');
};
const menuyuAc = async (page) => {
  await acilisiAc(page);
  await page.keyboard.press('Enter'); // imzayı geç
  await expect.poll(async () => (await bilgi(page)).asama).toBe('menu');
};

test('düz adres açılışla başlar: imza belirir, çatlar, dikilir, sonra menü gelir', async ({ page }) => {
  await acilisiAc(page);
  const gorulen = new Set();
  await expect.poll(async () => { const b = await bilgi(page); gorulen.add(b.evre); return b.asama; }, { timeout: 8000, intervals: [100] }).toBe('menu');
  for (const evre of ['butun', 'catlak', 'dikili']) expect(gorulen).toContain(evre);
});

test('tıklama imzayı geçer', async ({ page }) => {
  await acilisiAc(page);
  await tikla(page, { x: 600, y: 300, w: 10, h: 10 });
  await expect.poll(async () => (await bilgi(page)).asama).toBe('menu');
});

test('kısayol adresleri açılışı atlar; ?ekran=acilis doğrudan menüyü açar', async ({ page }) => {
  await page.addInitScript(() => { window.__acilisiAtla = false; });
  await oyunuAc(page, '/?dalga=1');
  expect(await etkinSahne(page)).toBe('Tezgah');
  await oyunuAc(page, '/?ekran=acilis');
  await sahneyeGec(page, 'Acilis');
  expect((await bilgi(page)).asama).toBe('menu');
});

test('Yeni oyun tezgâhı yeni oyunla açar (ilk gün rehberi)', async ({ page }) => {
  await menuyuAc(page);
  await tikla(page, (await bilgi(page)).kutular.menu[0]);
  await sahneyeGec(page, 'Tezgah');
  const d = await page.evaluate(() => window.__oyun.registry.get('durum'));
  expect(d.dukkan.sikke ?? 0).toBe(0);
});

test('Devam et kilitli: tıklanınca nedenini söyler, ekran değişmez', async ({ page }) => {
  await menuyuAc(page);
  await tikla(page, (await bilgi(page)).kutular.menu[1]);
  const b = await bilgi(page);
  expect(b.ileti).toContain('kayıtlı oyun yok');
  expect(await etkinSahne(page)).toBe('Acilis');
});

test('Ayarlar: ses açılıp kapanır, Kapat paneli kapatır', async ({ page }) => {
  await menuyuAc(page);
  await tikla(page, (await bilgi(page)).kutular.menu[2]);
  expect((await bilgi(page)).panel).toBe('ayarlar');
  const once = await page.evaluate(() => window.__ses.acikMi());
  await tikla(page, (await bilgi(page)).kutular.panel.ses);
  await expect.poll(() => page.evaluate(() => window.__ses.acikMi())).toBe(!once);
  await tikla(page, (await bilgi(page)).kutular.panel.kapat);
  expect((await bilgi(page)).panel).toBe(null);
});

test('Emeği geçenler açılır; panel açıkken menü tıklanmaz, Esc kapatır', async ({ page }) => {
  await menuyuAc(page);
  await tikla(page, (await bilgi(page)).kutular.menu[3]);
  expect((await bilgi(page)).panel).toBe('emek');
  await tikla(page, (await bilgi(page)).kutular.menu[0]); // panelin arkasında: geçmez
  expect(await etkinSahne(page)).toBe('Acilis');
  await page.keyboard.press('Escape');
  expect((await bilgi(page)).panel).toBe(null);
});

test('ok tuşları ve Enter: aşağı inip Ayarlar açılır', async ({ page }) => {
  await menuyuAc(page);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  expect((await bilgi(page)).secili).toBe(2);
  await page.keyboard.press('Enter');
  expect((await bilgi(page)).panel).toBe('ayarlar');
});

test('fare küreye gelince çatlak parlar, çekilince söner', async ({ page }) => {
  test.skip(process.env.DOKUNMATIK === '1', 'dokunmatikte üstüne gelme yok');
  await menuyuAc(page);
  const k = (await bilgi(page)).kutular.kure;
  let p = await oyunNoktasi(page, { x: k.x, y: k.y });
  await page.mouse.move(p.x, p.y);
  await expect.poll(async () => (await bilgi(page)).kureParliyor).toBe(true);
  p = await oyunNoktasi(page, { x: k.x - k.r - 20, y: k.y });
  await page.mouse.move(p.x, p.y);
  await expect.poll(async () => (await bilgi(page)).kureParliyor).toBe(false);
});

test('EN menüyü İngilizceye çevirir, imza baştan oynamaz', async ({ page }) => {
  await menuyuAc(page);
  await tikla(page, (await bilgi(page)).kutular.en);
  await page.waitForFunction(() => window.__dil.etkin() === 'en');
  const b = await bilgi(page);
  expect(b.asama).toBe('menu');
  const yazilar = await page.evaluate(() => window.__oyun.scene.getScene('Acilis').children.list.filter((o) => o.type === 'Text').map((o) => o.text));
  expect(yazilar).toContain('New game');
  expect(await page.evaluate(() => window.__dil.eksikler())).toEqual([]);
});
