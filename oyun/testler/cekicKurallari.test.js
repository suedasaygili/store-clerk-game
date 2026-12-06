// Çekiç (Büyülü kalkan): basılı tut, güç dolsun, yeşil bantta bırak; göçüğün kenarındaki 6 noktayı düzelt.
import { describe, it, expect } from 'vitest';
import { CEKIC, NOKTA_SAYISI, gucHesapla, vur, cekicBittiMi } from '../src/aletler/cekic/cekicKurallari.js';
import { yeniOyunDurumu, cekicGuncelle } from '../src/durum/oyunDurumu.js';
import { musteriTepkisi } from '../src/aletler/teslim/teslimKurallari.js';

const c = (duzelenler = []) => ({ duzelenler });

describe('güç', () => {
  it('1 saniyede dolar, en çok 1; bant %45–70', () => {
    expect(CEKIC).toEqual({ dolma: 1, bant: { alt: 0.45, ust: 0.7 } });
    expect(NOKTA_SAYISI).toBe(6);
    expect(gucHesapla(0)).toBe(0);
    expect(gucHesapla(0.5)).toBeCloseTo(0.5);
    expect(gucHesapla(3)).toBe(1);
  });
});

describe('vur', () => {
  it('hafif vuruş düzeltmez, ileti yönlendirir (ceza yok)', () => {
    expect(vur(c(), 0, 0.3)).toEqual({ cekic: c(), hasar: null, ileti: 'Hafif kaldı: biraz daha uzun tut' });
  });
  it('bantta vuruş noktayı düzeltir', () => {
    expect(vur(c(), 2, 0.5)).toEqual({ cekic: c([2]), hasar: null, ileti: null });
    expect(vur(c([2]), 4, 0.45).cekic).toEqual(c([2, 4]));
    expect(vur(c(), 1, 0.7).hasar).toBe(null);
  });
  it('sert vuruş düzeltir ama kalıcı çekiç izi bırakır', () => {
    expect(vur(c(), 3, 0.9)).toEqual({ cekic: c([3]), hasar: { tur: 'cekic-izi' }, ileti: 'Çok sert: göçük düzeldi ama çekiç izi kaldı' });
  });
  it('düzelmiş noktaya vurmak bir şey değiştirmez (sert de olsa iz yok)', () => {
    expect(vur(c([1]), 1, 0.95)).toEqual({ cekic: c([1]), hasar: null, ileti: 'Bu nokta düzeldi, başka noktaya vur' });
  });
});

describe('bitiş, durum, teslim', () => {
  it('6 nokta düzelince biter', () => {
    expect(cekicBittiMi(c([0, 1, 2, 3, 4, 5]))).toBe(true);
    expect(cekicBittiMi(c([0, 1, 2, 3, 4]))).toBe(false);
  });
  it('yeni durumda düzelen yok', () => {
    const d = yeniOyunDurumu(null);
    expect(d.cekic).toEqual({ duzelenler: [] });
    expect(cekicGuncelle(d, { duzelenler: [1] }).cekic).toEqual({ duzelenler: [1] });
  });
  it('çekiç izini müşteri fark eder', () => {
    expect(musteriTepkisi([{ tur: 'cekic-izi' }], { mutluSoz: 'x' }).sozler).toContain('Kalkanda çekiç izleri var.');
  });
});
