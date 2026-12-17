// Bütün tarayıcı testlerinin `test`'i: açılış ekranı atlanır (acilis.spec.js açar), fareyle etrafa bakma kapalı açılır. Yoksa fare bir kutuya giderken kamera yana
// kayar ve tıklama ıskalar. Bakmayı sınayan testler `bakmayiAc(page)` ile açar.
// DOKUNMATIK=1 (Sueda 2026-12-10: "tüm mekanikler telefonda da oluyor mu?"): `page.mouse` parmağa çevrilir; basılı
// değilken gezinme (hover) olmaz, sağ tık ve teker yoktur. Böylece bütün e2e testleri telefondaki gibi koşar.
import { appendFileSync } from 'node:fs';
import { test as temel, expect } from '@playwright/test';

const DOKUNMATIK = process.env.DOKUNMATIK === '1';
const DIL_TARAMA = process.env.DIL_TARAMA === '1';
const DIL_TARAMA_DOSYASI = process.env.DIL_TARAMA_DOSYASI ?? 'test-results/dil-eksikler.txt';

function parmak(page, cdp) {
  let konum = { x: 0, y: 0 };
  let basili = false;
  const gonder = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: konum.x, y: konum.y }] });
  const sagYok = (s) => { if (s?.button === 'right') throw new Error('Dokunmatikte sağ tık yok'); };
  return {
    async move(x, y, { steps = 1 } = {}) {
      const bas = konum;
      for (let i = 1; i <= steps; i++) {
        konum = { x: bas.x + ((x - bas.x) * i) / steps, y: bas.y + ((y - bas.y) * i) / steps };
        if (basili) await gonder('touchMove');
      }
    },
    async down(s) { sagYok(s); basili = true; await gonder('touchStart'); },
    async up(s) { sagYok(s); basili = false; await gonder('touchEnd'); },
    async click(x, y, s) {
      sagYok(s);
      konum = { x, y };
      await gonder('touchStart');
      if (s?.delay) await page.waitForTimeout(s.delay);
      await gonder('touchEnd');
    },
    async dblclick(x, y, s) { await this.click(x, y, s); await this.click(x, y, s); },
    async wheel() { throw new Error('Dokunmatikte fare tekeri yok'); },
  };
}

export const test = temel.extend({
  ...(DOKUNMATIK ? { hasTouch: true } : {}),
  page: async ({ page }, use) => {
    await page.addInitScript(() => { window.__fareBakisiKapali = true; window.__sesMotoruKapali = true; window.__acilisiAtla = true; });
    // DIL_TARAMA=1: bütün testler İngilizce koşar, her testte ekrana çıkıp çevrilemeyen yazılar dosyaya eklenir
    // (yazı denetleyen testler bu kipte kırılır; amaç oynanış sırasında çıkan iletileri yakalamak).
    if (DIL_TARAMA) await page.addInitScript(() => { try { localStorage.setItem('dil', 'en'); } catch { /* yok */ } });
    if (DOKUNMATIK) {
      const cdp = await page.context().newCDPSession(page);
      Object.defineProperty(page, 'mouse', { value: parmak(page, cdp), configurable: true });
    }
    await use(page);
    if (DIL_TARAMA) {
      const eksik = await page.evaluate(() => window.__dil?.eksikler() ?? []).catch(() => []);
      if (eksik.length) appendFileSync(DIL_TARAMA_DOSYASI, `${eksik.map((e) => JSON.stringify(e)).join('\n')}\n`);
    }
  },
});

export { expect };

export async function bakmayiAc(page) {
  await page.evaluate(() => { window.__fareBakisiKapali = false; });
}
