// Taş yuvası (Büyülü yüzük): taşı yuvaya oturt, 4 tırnağı karşılıklı sırayla kapat (Sueda onayladı).
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, durum, sahneyeGec, dugmeyeTikla, etkinSahne } from './yardimci.js';

const sahne = (page, a) => page.evaluate((x) => window.__oyun.scene.getScene('Tas')[x], a);
const orta = (k) => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 });
async function tikla(page, nokta) {
  const p = await oyunNoktasi(page, nokta);
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(40);
}
const kutuya = async (page, ad) => tikla(page, orta(await sahne(page, ad)));
const tirnaga = async (page, i) => tikla(page, orta((await sahne(page, 'tirnakKutulari'))[i]));
async function ac(page) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await oyunuAc(page, '/?ekran=tas');
  await sahneyeGec(page, 'Tas');
  await page.waitForTimeout(100);
  return hatalar;
}
async function oturt(page) {
  await kutuya(page, 'tasKutusu');
  await kutuya(page, 'yuvaKutusu');
}

test('kısayol yüzükle açılır: taş masada, adım 2/3, İleri kapalı, konsol temiz', async ({ page }) => {
  const hatalar = await ac(page);
  const d = await durum(page);
  expect(d.esya.id).toBe('buyulu-yuzuk');
  expect(d.tas).toEqual({ yuvada: false, kapali: [] });
  expect(await sahne(page, 'adimDurumlari')).toEqual(['bitti', 'etkin', 'bekliyor']);
  expect(await sahne(page, 'ileriAcik')).toBe(false);
  expect(await sahne(page, 'tirnakKutulari')).toHaveLength(4);
  expect(hatalar).toEqual([]);
});

test('taş yuvada değilken tırnak kapanmaz, ileti yönlendirir', async ({ page }) => {
  await ac(page);
  await tirnaga(page, 0);
  expect((await durum(page)).tas.kapali).toEqual([]);
  expect(await sahne(page, 'ileti')).toBe('Önce taşı yuvaya oturt');
});

test('taşı al, yuvaya oturt; karşılıklı kapatınca iz yok, İleri hazır tepsisine götürür', async ({ page }) => {
  await ac(page);
  await kutuya(page, 'tasKutusu');
  expect(await sahne(page, 'eldeki')).toBe('tas');
  await kutuya(page, 'yuvaKutusu');
  expect(await sahne(page, 'eldeki')).toBe('bos');
  expect((await durum(page)).tas.yuvada).toBe(true);
  for (const i of [0, 2, 1, 3]) await tirnaga(page, i);
  const d = await durum(page);
  expect(d.tas.kapali).toEqual([0, 2, 1, 3]);
  expect(d.hasarlar).toEqual([]);
  expect(await sahne(page, 'ileriAcik')).toBe(true);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tas').dugmeler.ileri.yazi.text)).toBe('Hazır tepsisine ›');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Tezgah');
  expect((await durum(page)).gelen.hazir).toBe(true);
});

test('yan yana kapatınca taş eğri oturur: bir kalıcı iz, yine de bitirilebilir', async ({ page }) => {
  await ac(page);
  await oturt(page);
  await tirnaga(page, 0);
  await tirnaga(page, 1);
  expect((await durum(page)).hasarlar).toEqual([{ tur: 'egri' }]);
  expect(await sahne(page, 'ileti')).toBe('Taş eğri oturdu, tırnakları karşılıklı kapatmak lazımdı');
  await tirnaga(page, 2);
  await tirnaga(page, 3);
  await tirnaga(page, 3); // kapalıya yeniden tıklamak bir şey değiştirmez
  expect((await durum(page)).hasarlar).toEqual([{ tur: 'egri' }]);
  expect(await sahne(page, 'ileriAcik')).toBe(true);
});

test('tırnak kapanmadan taş yuvadan geri alınır; kapandıktan sonra kilitli', async ({ page }) => {
  await ac(page);
  await oturt(page);
  await kutuya(page, 'tasKutusu'); // yuvadan geri al
  expect(await sahne(page, 'eldeki')).toBe('tas');
  expect((await durum(page)).tas.yuvada).toBe(false);
  await kutuya(page, 'yuvaKutusu');
  await tirnaga(page, 0);
  await kutuya(page, 'tasKutusu');
  expect(await sahne(page, 'eldeki')).toBe('bos');
  expect((await durum(page)).tas.yuvada).toBe(true);
});

test('elde taş varken keçeye tıklamak taşı oraya bırakır', async ({ page }) => {
  await ac(page);
  await kutuya(page, 'tasKutusu');
  await tikla(page, { x: 640, y: 560 });
  expect(await sahne(page, 'eldeki')).toBe('bos');
  expect((await durum(page)).tas.yuvada).toBe(false);
  const k = await sahne(page, 'tasKutusu');
  expect(Math.abs(k.x + k.w / 2 - 640)).toBeLessThan(2);
});

test('Geri Tezgâh\'a döner', async ({ page }) => {
  await ac(page);
  await dugmeyeTikla(page, 'geri');
  await sahneyeGec(page, 'Tezgah');
  expect(await etkinSahne(page)).toBe('Tezgah');
});

test('Teslim: taşlı yüzük, mutlu söz ve iki satır; eğriyse müşteri fark eder', async ({ page }) => {
  const hatalar = await ac(page);
  await page.evaluate(() => window.__oyun.scene.getScene('Tas').scene.start('Teslim'));
  await sahneyeGec(page, 'Teslim');
  await page.waitForTimeout(100);
  const t = (a) => page.evaluate((x) => window.__oyun.scene.getScene('Teslim')[x], a);
  expect(await t('balonYazisi')).toContain('Taş yerinde, ışıl ışıl! Tam parmağıma göre.'); // başta müşterinin tonu olabilir
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ Taş yuvaya oturdu', '✓ Tırnaklar karşılıklı kapandı', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  expect(await page.evaluate(() => window.__oyun.textures.exists('teslim-tas-ust'))).toBe(true); // yüzük çizildi
  await page.evaluate(() => {
    const o = window.__oyun;
    o.registry.set('durum', { ...o.registry.get('durum'), hasarlar: [{ tur: 'egri' }] });
    o.scene.getScene('Teslim').scene.restart();
  });
  await page.waitForTimeout(150);
  expect(await t('ruh')).toBe('memnun');
  expect(await t('balonYazisi')).toContain('Taş biraz eğri oturmuş.');
  expect(hatalar).toEqual([]);
});
