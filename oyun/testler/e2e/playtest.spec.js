// Playtest sürümü (Sueda 2026-12-08: "play test yapması için başkasına da atayım"): oyun hep baştan başlar,
// adres kısayolları ve "Deneme kısayolları" düğmesi yok; Katalog ve Düzenle durur.
import { test, expect } from './temel.js';
import { oyunuAc, sahneyeGec } from './yardimci.js';

test('playtest: ?ekran ve ?dalga yok sayılır, Tezgâh baştan; kısayol düğmesi yok, Katalog ve Düzenle var', async ({ page }) => {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  await page.addInitScript(() => { window.OYUN_PLAYTEST = true; });
  for (const adres of ['/?ekran=parlat', '/?dalga=7']) {
    await oyunuAc(page, adres);
    await sahneyeGec(page, 'Tezgah');
    const t = await page.evaluate(() => {
      const s = window.__oyun.scene.getScene('Tezgah');
      const metinler = s.children.list.filter((o) => o.type === 'Text').map((o) => o.text);
      return { dalga: s.durum.dukkan.hikaye?.dalga ?? null, kisayol: s.kisayollar.length, metinler, katalog: s.katalogDugmesi, duzenle: s.duzenleDugmesi, bakis: s.bakisDugmesi.kutu };
    });
    expect(t.kisayol).toBe(0);
    expect(t.metinler.some((m) => m.includes('Deneme kısayolları'))).toBe(false);
    expect(t.metinler).toContain('Katalog');
    expect(t.metinler).toContain('Düzenle');
    expect(t.katalog.x + t.katalog.w).toBeLessThanOrEqual(t.bakis.x);
    expect(t.dalga === null || t.dalga === 1).toBe(true);
  }
  expect(hatalar).toEqual([]);
});
