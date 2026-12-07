// Altın sikke (Sueda, 2026-12-07): Teslim'de ödeme görünür, Tezgâh'ta sağ üstte sikke sayacı.
import { test, expect } from './temel.js';
import { durum, sahneyeGec, gorunenRenk, dugmeyeTikla, oyunuAc, bakisaGec } from './yardimci.js';
import { SIKKE_RENKLERI } from '../../src/tezgah/sikkeCiz.js';

const renkler = Object.values(SIKKE_RENKLERI).map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(','));

async function teslimeGit(page, hasarlar = null) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await oyunuAc(page, '/?ekran=teslim');
  await sahneyeGec(page, 'Teslim');
  if (hasarlar) {
    await page.evaluate((h) => {
      const s = window.__oyun.scene.getScene('Teslim');
      s.registry.set('durum', { ...s.registry.get('durum'), hasarlar: h });
      s.scene.restart();
    }, hasarlar);
    await page.waitForTimeout(200);
    await sahneyeGec(page, 'Teslim');
  }
  await page.waitForTimeout(100);
  return hatalar;
}
const teslim = (page, alan) => page.evaluate((a) => window.__oyun.scene.getScene('Teslim')[a], alan);
const tezgah = (page, alan) => page.evaluate((a) => window.__oyun.scene.getScene('Tezgah')[a], alan);

test('Teslim: izsiz işte müşteri 10 sikke öder, panelde "Ödeme: +10" ve sikke resmi', async ({ page }) => {
  const hatalar = await teslimeGit(page);
  expect(await teslim(page, 'odeme')).toBe(10);
  const yazilar = await teslim(page, 'panelYazilari');
  expect(yazilar).toContain('Ödeme:');
  expect(yazilar).toContain('+10');
  expect(renkler).toContain(String(await gorunenRenk(page, await teslim(page, 'sikkeTestNoktasi'))));
  expect(hatalar).toEqual([]);
});

test('Teslim: 5 kalıcı izde müşteri üzgün, 3 sikke öder', async ({ page }) => {
  await teslimeGit(page, ['catlak-buyudu', 'a', 'b', 'c', 'd'].map((t) => ({ tur: t === 'catlak-buyudu' ? t : 'cizik', boylam: 0, enlem: 0 })));
  expect(await teslim(page, 'ruh')).toBe('uzgun');
  expect(await teslim(page, 'odeme')).toBe(3);
  expect(await teslim(page, 'panelYazilari')).toContain('+3');
});

test('Pencereye dön: sikke sayaca eklenir; sayaç pencere ve tezgâh bakışında sağ üstte görünür', async ({ page }) => {
  const hatalar = await teslimeGit(page);
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Tezgah');
  expect((await durum(page)).dukkan.sikke).toBe(10);
  expect(await tezgah(page, 'sikkeSayaci')).toBe('10');
  for (const bakis of ['pencere', 'tezgah']) {
    await bakisaGec(page, bakis);
    expect(renkler).toContain(String(await gorunenRenk(page, await tezgah(page, 'sikkeTestNoktasi'))));
  }
  expect(hatalar).toEqual([]);
});

test('Oyun başında sayaç 0', async ({ page }) => {
  await oyunuAc(page, '/');
  await sahneyeGec(page, 'Tezgah');
  expect(await tezgah(page, 'sikkeSayaci')).toBe('0');
});
