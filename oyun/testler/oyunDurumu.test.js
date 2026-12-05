import { test, expect } from 'vitest';
import { yeniOyunDurumu, adimaGec } from '../src/durum/oyunDurumu.js';
import { KRISTAL_KURE } from '../src/veri/esyalar.js';

test('yeni oyun İncele adımında, bulgu olmadan başlar', () => {
  const d = yeniOyunDurumu(KRISTAL_KURE);
  expect(d).toEqual({ esya: KRISTAL_KURE, adim: 2, bulunanlar: [] });
});

test('adım değişince bulunanlar korunur', () => {
  const d = { ...yeniOyunDurumu(KRISTAL_KURE), bulunanlar: ['buyuk-catlak'] };
  const sonra = adimaGec(d, 3);
  expect(sonra.adim).toBe(3);
  expect(sonra.bulunanlar).toEqual(['buyuk-catlak']);
});

test('adimaGec eski durumu değiştirmez', () => {
  const d = yeniOyunDurumu(KRISTAL_KURE);
  adimaGec(d, 3);
  expect(d.adim).toBe(2);
});

test('kristal kürenin tasarımdaki 4 kusuru var, sırası ve kimlikleri doğru', () => {
  expect(KRISTAL_KURE.ad).toBe('Kristal küre');
  expect(KRISTAL_KURE.kusurlar.map((k) => k.id)).toEqual(['buyuk-catlak', 'dal-catlak', 'buyu-sizintisi', 'kilcal-catlak']);
});

test('kusurların hepsi çalışma alanının içinde (800×560)', () => {
  for (const k of KRISTAL_KURE.kusurlar) {
    expect(k.x - k.r).toBeGreaterThanOrEqual(0);
    expect(k.y - k.r).toBeGreaterThanOrEqual(0);
    expect(k.x + k.r).toBeLessThanOrEqual(800);
    expect(k.y + k.r).toBeLessThanOrEqual(560);
  }
});
