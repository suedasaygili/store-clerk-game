// Halka hizala (Büyülü pusula): halkayı sürükleyip çevir, işaret kuzey çentiğine ±6° yakınken bırak.
import { describe, it, expect } from 'vitest';
import { HALKA, farkAci, hizaliMi, dondur, birak, halkaBittiMi } from '../src/aletler/halka/halkaKurallari.js';
import { musteriTepkisi } from '../src/aletler/teslim/teslimKurallari.js';

const h = (acilar = [130, -100], kilitli = []) => ({ acilar, kilitli });

describe('açılar', () => {
  it('sabitler: ±6°, 540°/s, iki halka, başlangıç 130 / -100', () => {
    expect(HALKA).toEqual({ tolerans: 6, hizSiniri: 540, sayi: 2, baslangic: [130, -100] });
  });
  it('farkAci en kısa yönü verir (-180, 180]', () => {
    expect(farkAci(10, 0)).toBe(10);
    expect(farkAci(359, 0)).toBe(-1);
    expect(farkAci(-350, 0)).toBe(10);
    expect(farkAci(180, 0)).toBe(180);
    expect(farkAci(-180, 0)).toBe(180);
  });
  it('hizaliMi: 6° içeride, 6,1° dışarıda; 360 katları da hizalı', () => {
    expect(hizaliMi(6)).toBe(true);
    expect(hizaliMi(-6)).toBe(true);
    expect(hizaliMi(6.1)).toBe(false);
    expect(hizaliMi(363)).toBe(true);
    expect(hizaliMi(-353)).toBe(false);
  });
});

describe('dondur', () => {
  it('dış halka yavaş döner, iz yok', () => {
    expect(dondur(h(), 0, 90, 200, [])).toEqual({ halka: h([90, -100]), hasar: null, ileti: null });
  });
  it('iç halka dış halka kilitlenmeden dönmez (ceza yok, yönlendirme)', () => {
    expect(dondur(h(), 1, 0, 100, [])).toEqual({ halka: h(), hasar: null, ileti: 'Önce dış halkayı hizala' });
    expect(dondur(h([0, -100], [0]), 1, -50, 100, []).halka).toEqual(h([0, -50], [0]));
  });
  it('kilitli halka dönmez', () => {
    expect(dondur(h([0, -100], [0]), 0, 40, 100, [])).toEqual({ halka: h([0, -100], [0]), hasar: null, ileti: 'Bu halka yerine oturdu' });
  });
  it('çok hızlı çevirmek kasayı çizer (kalıcı), halka yine döner; halka başına bir çizik', () => {
    expect(dondur(h(), 0, 60, 541, [])).toEqual({ halka: h([60, -100]), hasar: { tur: 'kasa-cizik', halka: 0 }, ileti: 'Çok hızlı çevirdin: halka kasayı çizdi' });
    expect(dondur(h(), 0, 60, 540, []).hasar).toBe(null);
    expect(dondur(h(), 0, 60, 900, [{ tur: 'kasa-cizik', halka: 0 }])).toEqual({ halka: h([60, -100]), hasar: null, ileti: null });
    expect(dondur(h([0, -100], [0]), 1, 0, 900, [{ tur: 'kasa-cizik', halka: 0 }]).hasar).toEqual({ tur: 'kasa-cizik', halka: 1 });
  });
});

describe('birak', () => {
  it('çentiğe yakınsa tık: açı 0 olur, halka kilitlenir', () => {
    expect(birak(h([5, -100]), 0)).toEqual({ halka: h([0, -100], [0]), ileti: null });
    expect(birak(h([0, 358], [0]), 1)).toEqual({ halka: h([0, 0], [0, 1]), ileti: null });
  });
  it('uzaksa olduğu yerde kalır, ileti yönlendirir', () => {
    expect(birak(h([20, -100]), 0)).toEqual({ halka: h([20, -100]), ileti: 'Biraz daha: işaret çentiğe gelmeli' });
  });
  it('iç halka dış halkadan önce kilitlenmez', () => {
    expect(birak(h([130, 2]), 1)).toEqual({ halka: h([130, 2]), ileti: 'Önce dış halkayı hizala' });
  });
  it('iki halka kilitlenince biter', () => {
    expect(halkaBittiMi(h([0, 0], [0, 1]))).toBe(true);
    expect(halkaBittiMi(h([0, -100], [0]))).toBe(false);
  });
  it('kasa çiziğini müşteri fark eder', () => {
    expect(musteriTepkisi([{ tur: 'kasa-cizik', halka: 0 }], { mutluSoz: 'x' }).sozler).toContain('Pusulanın kasası çizilmiş.');
  });
});
