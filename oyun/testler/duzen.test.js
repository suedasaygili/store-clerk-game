import { test, expect } from 'vitest';
import { dugmeKutulari, PANEL_IC } from '../src/kalip/duzen.js';
import { PANEL } from '../src/ayarlar.js';

test('panelin içi 20 px boşluklu', () => {
  expect(PANEL_IC).toEqual({ x: PANEL.x + 20, y: PANEL.y + 20, w: PANEL.w - 40, h: PANEL.h - 40 });
});

test('Geri ve İleri panelin en altında, 48 px yüksek, aralarında 10 px', () => {
  const { geri, ileri } = dugmeKutulari();
  expect(geri.h).toBe(48);
  expect(ileri.h).toBe(48);
  expect(geri.y + geri.h).toBe(PANEL_IC.y + PANEL_IC.h);
  expect(ileri.y).toBe(geri.y);
  expect(ileri.x - (geri.x + geri.w)).toBe(10);
});

test('iki düğme eşit genişlikte ve panelin içini doldurur', () => {
  const { geri, ileri } = dugmeKutulari();
  expect(geri.w).toBe(ileri.w);
  expect(geri.x).toBe(PANEL_IC.x);
  expect(ileri.x + ileri.w).toBe(PANEL_IC.x + PANEL_IC.w);
});

test('Tezgâh düğmesi adım çubuğunun sağında, panelin sağ kenarıyla hizalı, dokunmaya yetecek büyüklükte', () => {
  const { tezgah } = dugmeKutulari();
  expect(tezgah.x + tezgah.w).toBe(PANEL_IC.x + PANEL_IC.w);
  expect(tezgah.h).toBeGreaterThanOrEqual(44);
  expect(tezgah.y + tezgah.h).toBeLessThanOrEqual(64); // adım çubuğunun alt çizgisinin üstünde
});
