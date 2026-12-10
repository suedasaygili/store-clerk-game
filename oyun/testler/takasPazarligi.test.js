// Mini oyun 11: Takas pazarlığı (2026-12-09).
import { test, expect } from 'vitest';
import { TAKAS, yeniOyun, fiyatDegis, teklifEt, oyunBittiMi, oyunOdulu } from '../src/miniOyun/takasPazarligi/takasPazarligiKurallari.js';

const oyun = (sinir, fiyat = 16) => ({ sinir, fiyat, teklifler: [], hal: 'pazarlik' });

test('ayarlar ve yeni oyun: sınır 6-24 çift', () => {
  expect(TAKAS).toMatchObject({ enAzSinir: 6, enCokSinir: 24, teklif: 3, yakin: 4, adim: 2, enAzFiyat: 2, enCokFiyat: 30 });
  expect(yeniOyun(() => 0)).toEqual({ sinir: 6, fiyat: 16, teklifler: [], hal: 'pazarlik' });
  expect(yeniOyun(() => 0.999).sinir).toBe(24);
  for (let i = 0; i < 10; i++) expect(yeniOyun(() => i / 10).sinir % 2).toBe(0);
});

test('fiyat 2-30 arasında 2şer değişir; pazarlık bitince değişmez', () => {
  expect(fiyatDegis(oyun(10), 1).fiyat).toBe(18);
  expect(fiyatDegis(oyun(10), -1).fiyat).toBe(14);
  expect(fiyatDegis(oyun(10, 30), 1).fiyat).toBe(30);
  expect(fiyatDegis(oyun(10, 2), -1).fiyat).toBe(2);
  const bitti = { ...oyun(10), hal: 'anlasma' };
  expect(fiyatDegis(bitti, 1)).toBe(bitti);
});

test('teklif: sınırı aşmayan fiyat anlaşma; aşan yakın/uzak tepki; 3 retle gider', () => {
  const a = teklifEt(oyun(18, 18));
  expect(a).toMatchObject({ hal: 'anlasma', teklifler: [{ fiyat: 18, tepki: 'kabul' }] });
  expect(oyunOdulu(a)).toBe(18);
  const y = teklifEt(oyun(18, 22));
  expect(y).toMatchObject({ hal: 'pazarlik', teklifler: [{ fiyat: 22, tepki: 'yakin' }] });
  expect(teklifEt(oyun(18, 24)).teklifler[0].tepki).toBe('uzak');
  let o = oyun(6, 30);
  for (let i = 0; i < 3; i++) o = teklifEt(o);
  expect(o.hal).toBe('gitti');
  expect(oyunBittiMi(o)).toBe(true);
  expect(oyunOdulu(o)).toBe(0);
  expect(teklifEt(o)).toBe(o);
  expect(oyunOdulu(oyun(6))).toBeNull();
});
