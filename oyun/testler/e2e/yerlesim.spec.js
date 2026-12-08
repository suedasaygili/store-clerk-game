// Oyuncunun koyduğu yer (dukkan.yerlesim) Tezgâh'ta kullanılır (Sueda, 2026-12-07: "oyuncu kendi dizsin").
import { test, expect } from './temel.js';
import { oyunuAc, sahneyeGec, gorunenRenk } from './yardimci.js';
import { SUS_RENKLERI } from '../../src/tezgah/susCiz.js';

const s = (page, alan) => page.evaluate((a) => window.__oyun.scene.getScene('Tezgah')[a], alan);
const renkler = (id) => Object.values(SUS_RENKLERI[id]).map((h) => [16, 8, 0].map((b) => (h >> b) & 255).join(','));

test('yerlesim varsa süs oyuncunun koyduğu yerde çizilir, yoksa varsayılan yerinde', async ({ page }) => {
  await oyunuAc(page);
  await sahneyeGec(page, 'Tezgah');
  const ac = (yerlesim) => page.evaluate(async (y) => {
    const d = window.__oyun.registry.get('durum');
    window.__oyun.registry.set('durum', { ...d, dukkan: { ...d.dukkan, susler: ['saksi'], yerlesim: y } });
    window.__oyun.scene.getScene('Tezgah').scene.restart({});
  }, yerlesim);
  await ac(undefined);
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.susKutulari?.saksi);
  const once = (await s(page, 'susKutulari')).saksi;
  await ac({ saksi: { x: 228, y: 98 } });
  await page.waitForFunction((x0) => window.__oyun.scene.getScene('Tezgah')?.susKutulari?.saksi?.x !== x0, once.x);
  const sonra = (await s(page, 'susKutulari')).saksi;
  expect(sonra.x - once.x).toBe((228 - 104) * 4);
  expect(sonra.y).toBe(once.y);
  expect(renkler('saksi')).toContain(String(await gorunenRenk(page, sonra.test)));
});
