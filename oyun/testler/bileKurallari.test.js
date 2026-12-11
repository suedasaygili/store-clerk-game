// Bile (Büyülü hançer): taşın üstünde sürt; açı farenin yüksekliğinden; 15–30° biler, dik açı kalıcı çentik açar.
import { describe, it, expect } from 'vitest';
import { BILE, aciHesapla, surt, darbeBitti, bileBittiMi } from '../src/aletler/bile/bileKurallari.js';
import { musteriTepkisi } from '../src/aletler/teslim/teslimKurallari.js';

const b = (yol = 0, bilenen = 0, cizildi = false) => ({ yol, bilenen, cizildi });

describe('açı', () => {
  it('sabitler', () => {
    expect(BILE).toEqual({ bant: { alt: 15, ust: 30 }, enDik: 50, olcek: 4, darbe: 200, bolum: 6 });
  });
  it('yükseklik (px) / 4 = derece, 0–50 arasına kırpılır', () => {
    expect(aciHesapla(0)).toBe(0);
    expect(aciHesapla(80)).toBe(20);
    expect(aciHesapla(-30)).toBe(0);
    expect(aciHesapla(400)).toBe(50);
  });
});

describe('surt', () => {
  it('yatık açı (15°’den az) ilerletmez, ileti yönlendirir', () => {
    expect(surt(b(), 50, 14.9)).toEqual({ bile: b(), hasar: null, ileti: 'Fazla yatık, ağız taşa değmiyor' });
  });
  it('bantta yol birikir; 200 px bir bölüm biler, yol sıfırlanır', () => {
    expect(surt(b(), 120, 15)).toEqual({ bile: b(120), hasar: null, ileti: null });
    expect(surt(b(120), -90, 30)).toEqual({ bile: b(0, 1), hasar: null, ileti: null });
  });
  it('dik açı (30°’den fazla) biler ama darbede bir kez kalıcı çentik açar', () => {
    expect(surt(b(), 50, 31)).toEqual({ bile: b(50, 0, true), hasar: { tur: 'centik' }, ileti: 'Fazla dik tuttun, ağızda çentik açıldı' });
    expect(surt(b(50, 0, true), 50, 40)).toEqual({ bile: b(100, 0, true), hasar: null, ileti: null });
    expect(surt(b(180, 2, true), 30, 40)).toEqual({ bile: b(0, 3, false), hasar: null, ileti: null }); // darbe bitti: yeni darbe
  });
  it('bitince yol birikmez', () => {
    expect(surt(b(0, 6), 300, 20)).toEqual({ bile: b(0, 6), hasar: null, ileti: 'Ağız bilendi' });
  });
  it('darbeBitti ve bileBittiMi', () => {
    expect(darbeBitti(b(199))).toBe(false);
    expect(bileBittiMi(b(0, 6))).toBe(true);
    expect(bileBittiMi(b(0, 5))).toBe(false);
  });
  it('çentiği müşteri fark eder', () => {
    expect(musteriTepkisi([{ tur: 'centik' }], { mutluSoz: 'x' }).sozler).toContain('Ağızda küçük çentikler var.');
  });
});
