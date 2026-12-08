// Oyuncunun koyduğu yer (dukkan.yerlesim) Tezgâh'ta kullanılır (Sueda, 2026-12-07: "oyuncu kendi dizsin").
import { test, expect } from './temel.js';
import { oyunuAc, sahneyeGec, gorunenRenk } from './yardimci.js';
import { testRengi } from '../../src/tezgah/susCiz.js';

const s = (page, alan) => page.evaluate((a) => window.__oyun.scene.getScene('Tezgah')[a], alan);
const renkler = (id) => [[16, 8, 0].map((b) => (testRengi(id) >> b) & 255).join(',')];

test('süs oyuncunun koyduğu yerde (dukkan.yerlesim) çizilir', async ({ page }) => {
  await oyunuAc(page);
  await sahneyeGec(page, 'Tezgah');
  const ac = (yerlesim) => page.evaluate(async (y) => {
    const d = window.__oyun.registry.get('durum');
    window.__oyun.registry.set('durum', { ...d, dukkan: { ...d.dukkan, susler: ['kaktus'], yerlesim: y } });
    window.__oyun.scene.getScene('Tezgah').scene.restart({});
  }, yerlesim);
  await ac({ kaktus: { x: 212, y: 106 } });
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.susKutulari?.kaktus);
  const once = (await s(page, 'susKutulari')).kaktus;
  await ac({ kaktus: { x: 240, y: 106 } });
  await page.waitForFunction((x0) => window.__oyun.scene.getScene('Tezgah')?.susKutulari?.kaktus?.x !== x0, once.x);
  const sonra = (await s(page, 'susKutulari')).kaktus;
  expect(sonra.x - once.x).toBe((240 - 212) * 4);
  expect(sonra.y).toBe(once.y);
  expect(renkler('kaktus')).toContain(String(await gorunenRenk(page, sonra.test)));
});
