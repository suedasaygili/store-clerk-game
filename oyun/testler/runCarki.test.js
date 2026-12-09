// Mini oyun 9: Rün çarkı (2026-12-09).
import { test, expect } from 'vitest';
import { CARK, dilimAt, yeniOyun, cevirmeyeBasla, durdur, oyunBittiMi, oyunOdulu } from '../src/miniOyun/runCarki/runCarkiKurallari.js';

// Ok tepede; dilim i çarkta [i*45, (i+1)*45) derece. Çark saat yönünde a derece dönünce okun altındaki dilim değişir.
test('dilimler ve okun altındaki dilim', () => {
  expect(CARK).toMatchObject({ dilimler: [2, 12, 4, 24, 6, 16, 3, 'tekrar'], durmaAcisi: 540 });
  expect(dilimAt(0)).toBe(0);
  expect(dilimAt(10)).toBe(7); // 10° dönünce ok, son dilimin içine düşer
  expect(dilimAt(-10)).toBe(0);
  expect(dilimAt(360 - 3 * 45 - 1)).toBe(3);
  expect(dilimAt(360 * 5 + 1)).toBe(7);
});

test('akış: hazır → dönüyor → durdur; dur açısı = basış + 540; değer ödül', () => {
  const o0 = yeniOyun();
  expect(o0).toEqual({ cevirme: 0, hal: 'hazir', odul: 0, son: null });
  expect(durdur(o0, 0)).toBe(o0); // dönmeden durmaz
  const d = cevirmeyeBasla(o0);
  expect(d.hal).toBe('donuyor');
  expect(cevirmeyeBasla(d)).toBe(d);
  // 24 (dilim 3) için durma açısı: 360 - 3*45 - 20 = 205 → basış 205 - 540
  const o = durdur(d, 205 - 540);
  expect(o).toMatchObject({ hal: 'bitti', cevirme: 1, odul: 24, son: { dilim: 3, aci: 205 } });
  expect(oyunOdulu(o)).toBe(24);
  expect(oyunOdulu(d)).toBeNull();
  expect(o0.hal).toBe('hazir');
});

test('Tekrar: bir çevirme daha; 3. çevirmede Tekrar 0; bitince çevrilmez', () => {
  const tekrarAci = 20 - 540; // dilim 7
  let o = durdur(cevirmeyeBasla(yeniOyun()), tekrarAci);
  expect(o).toMatchObject({ hal: 'hazir', cevirme: 1, odul: 0 });
  o = durdur(cevirmeyeBasla(o), tekrarAci);
  expect(o).toMatchObject({ hal: 'hazir', cevirme: 2 });
  o = durdur(cevirmeyeBasla(o), tekrarAci);
  expect(o).toMatchObject({ hal: 'bitti', cevirme: 3, odul: 0 });
  expect(oyunBittiMi(o)).toBe(true);
  expect(cevirmeyeBasla(o)).toBe(o);
  const iki = durdur(cevirmeyeBasla(durdur(cevirmeyeBasla(yeniOyun()), tekrarAci)), 0 - 540 + 360 - 10);
  expect(iki).toMatchObject({ hal: 'bitti', odul: 2, cevirme: 2 });
});
