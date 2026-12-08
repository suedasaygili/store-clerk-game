// Bile (Büyülü hançer): hançeri al, taşın üstünde basılı tutup sürt; yükseklik = açı.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, durum, sahneyeGec, dugmeyeTikla } from './yardimci.js';

const sahne = (page, a) => page.evaluate((x) => window.__oyun.scene.getScene('Bile')[x], a);
const tas = () => window.__oyun.scene.getScene('Bile').cizim;
async function tikla(page, nokta) {
  const p = await oyunNoktasi(page, nokta);
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(40);
}
async function al(page) {
  const k = await sahne(page, 'hancerKutusu');
  await tikla(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
}
/** Taşın üstünde `aci` derece yükseklikte basılı tutup `yol` px sağa sola sürt (adım 20 px). */
async function surt(page, aci, yol) {
  const { tasUst, tasX } = await page.evaluate(() => { const c = window.__oyun.scene.getScene('Bile').cizim; return { tasUst: c.tasUst, tasX: c.tasX }; });
  const y = tasUst - aci * 4;
  const orta = (tasX[0] + tasX[1]) / 2;
  const noktalar = [];
  let x = orta;
  let yon = 1;
  for (let s = 0; s < yol; s += 20) {
    if (Math.abs(x + yon * 20 - orta) > 200) yon = -yon;
    x += yon * 20;
    noktalar.push(await oyunNoktasi(page, { x, y }));
  }
  const p0 = await oyunNoktasi(page, { x: orta, y });
  await page.mouse.move(p0.x, p0.y);
  await page.mouse.down();
  for (const p of noktalar) await page.mouse.move(p.x, p.y);
  await page.mouse.up();
  await page.waitForTimeout(40);
}
async function ac(page) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await oyunuAc(page, '/?ekran=bile');
  await sahneyeGec(page, 'Bile');
  await page.waitForTimeout(100);
  return hatalar;
}

test('kısayol hançerle açılır: bilenen 0, adım 2/3, İleri kapalı, konsol temiz', async ({ page }) => {
  const hatalar = await ac(page);
  const d = await durum(page);
  expect(d.esya.id).toBe('buyulu-hancer');
  expect(d.bile).toEqual({ yol: 0, bilenen: 0, cizildi: false });
  expect(await sahne(page, 'adimDurumlari')).toEqual(['bitti', 'etkin', 'bekliyor']);
  expect(await sahne(page, 'ileriAcik')).toBe(false);
  expect(hatalar).toEqual([]);
});

test('hançer elde değilken taşta sürtmek bir şey yapmaz', async ({ page }) => {
  await ac(page);
  await surt(page, 20, 200);
  expect((await durum(page)).bile.bilenen).toBe(0);
  expect(await sahne(page, 'eldeki')).toBe('bos');
});

test('yatık açı ilerletmez; doğru açı biler; dik açı çentik açar', async ({ page }) => {
  await ac(page);
  await al(page);
  expect(await sahne(page, 'eldeki')).toBe('hancer');
  await surt(page, 8, 200);
  expect((await durum(page)).bile).toMatchObject({ bilenen: 0, yol: 0 });
  expect(await sahne(page, 'ileti')).toBe('Çok yatık: ağız taşa değmiyor');
  await surt(page, 22, 220);
  expect((await durum(page)).bile.bilenen).toBe(1);
  expect((await durum(page)).hasarlar).toEqual([]);
  await surt(page, 40, 60);
  expect((await durum(page)).hasarlar).toEqual([{ tur: 'centik' }]);
  expect(await sahne(page, 'ileti')).toBe('Çok dik: ağızda çentik açıldı');
});

test('6 bölüm bilenince İleri hazır tepsisine götürür', async ({ page }) => {
  const hatalar = await ac(page);
  await al(page);
  await surt(page, 22, 1260);
  expect((await durum(page)).bile.bilenen).toBe(6);
  expect(await sahne(page, 'ileriAcik')).toBe(true);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Bile').dugmeler.ileri.yazi.text)).toBe('Hazır tepsisine ›');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Tezgah');
  expect((await durum(page)).gelen.hazir).toBe(true);
  expect(hatalar).toEqual([]);
});

test('taşın dışına tıklamak hançeri bırakır; yeniden girince durum korunur', async ({ page }) => {
  const hatalar = await ac(page);
  await al(page);
  await surt(page, 22, 220);
  await tikla(page, { x: 400, y: 160 });
  expect(await sahne(page, 'eldeki')).toBe('bos');
  await page.evaluate(() => window.__oyun.scene.getScene('Bile').scene.restart());
  await sahneyeGec(page, 'Bile');
  await page.waitForTimeout(150);
  expect((await durum(page)).bile.bilenen).toBe(1);
  expect(hatalar).toEqual([]);
});

test('Teslim: bilenmiş hançer, mutlu söz; çentik varsa müşteri fark eder', async ({ page }) => {
  const hatalar = await ac(page);
  await page.evaluate(() => window.__oyun.scene.getScene('Bile').scene.start('Teslim'));
  await sahneyeGec(page, 'Teslim');
  await page.waitForTimeout(100);
  const t = (a) => page.evaluate((x) => window.__oyun.scene.getScene('Teslim')[x], a);
  expect(await t('balonYazisi')).toContain('Jilet gibi! Ay ışığını bile keser.');
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ Ağız bilendi', '✓ Uç yeniden sivri', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  expect(await page.evaluate(() => window.__oyun.textures.exists('teslim-bile-hancer'))).toBe(true);
  await page.evaluate(() => {
    const o = window.__oyun;
    o.registry.set('durum', { ...o.registry.get('durum'), hasarlar: [{ tur: 'centik' }] });
    o.scene.getScene('Teslim').scene.restart();
  });
  await page.waitForTimeout(150);
  expect(await t('balonYazisi')).toContain('Ağızda küçük çentikler var.');
  expect(hatalar).toEqual([]);
});
