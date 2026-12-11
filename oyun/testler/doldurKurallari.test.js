// Görev 3: Doldur kuralları (huni + iksir kabı). Phaser yok.
import { describe, test, expect } from 'vitest';
import { DOLDUR, dok, bantta, doldurBittiMi } from '../src/aletler/doldur/doldurKurallari.js';
import { yeniOyunDurumu, doldurGuncelle } from '../src/durum/oyunDurumu.js';
import { musteriTepkisi } from '../src/aletler/teslim/teslimKurallari.js';
import { IKSIR_SISESI, KRISTAL_KURE } from '../src/veri/esyalar.js';

describe('dok', () => {
  test('hız: huni takılı, akarken 1 saniyede +0,2', () => {
    expect(DOLDUR.hiz).toBe(0.2);
    const r = dok(0.5, { akiyor: true, huni: true }, 1);
    expect(r.seviye).toBeCloseTo(0.7);
    expect(r.tasti).toBe(false);
  });
  test('huni yoksa ya da akmıyorsa seviye değişmez', () => {
    expect(dok(0.5, { akiyor: true, huni: false }, 1)).toEqual({ seviye: 0.5, tasti: false });
    expect(dok(0.5, { akiyor: false, huni: true }, 1)).toEqual({ seviye: 0.5, tasti: false });
  });
  test('1’e ulaşınca taşar, seviye 0,88’e iner (taşan kısım dökülür)', () => {
    const r = dok(0.95, { akiyor: true, huni: true }, 1);
    expect(r).toEqual({ seviye: DOLDUR.tasmaSonrasi, tasti: true });
    expect(DOLDUR.tasmaSonrasi).toBe(0.88);
  });
  test('uzun bir karede bile tek taşma sayılır', () => {
    expect(dok(0.5, { akiyor: true, huni: true }, 10)).toEqual({ seviye: 0.88, tasti: true });
  });
});

describe('bant ve bitiş', () => {
  test('bant 0,80–0,90, sınırlar dahil', () => {
    expect(DOLDUR.bant).toEqual({ alt: 0.8, ust: 0.9 });
    expect(bantta(0.8)).toBe(true);
    expect(bantta(0.9)).toBe(true);
    expect(bantta(0.79)).toBe(false);
    expect(bantta(0.91)).toBe(false);
  });
  test('bitti: huni takılı ve seviye bantta', () => {
    expect(doldurBittiMi({ seviye: 0.85, huni: true })).toBe(true);
    expect(doldurBittiMi({ seviye: 0.85, huni: false })).toBe(false);
    expect(doldurBittiMi({ seviye: 0.6, huni: true })).toBe(false);
  });
});

describe('durum', () => {
  test('yeni oyunda doldur alanı: şişenin kendi seviyesi, huni yok', () => {
    expect(yeniOyunDurumu(IKSIR_SISESI).doldur).toEqual({ seviye: 0.5, huni: false });
    expect(yeniOyunDurumu(KRISTAL_KURE).doldur).toEqual({ seviye: 1, huni: false });
  });
  test('doldurGuncelle yeni nesne döner', () => {
    const d = yeniOyunDurumu(IKSIR_SISESI);
    const y = doldurGuncelle(d, { huni: true });
    expect(y.doldur).toEqual({ seviye: 0.5, huni: true });
    expect(d.doldur.huni).toBe(false);
  });
});

test('Teslim: taşma izi müşterinin gözünden kaçmaz', () => {
  const t = musteriTepkisi([{ tur: 'tasma' }], IKSIR_SISESI);
  expect(t.ruh).toBe('memnun');
  expect(t.sozler).toContain('Şişenin dışı yapış yapış olmuş.');
});

// Sueda: "%91'e geldi ama hazır tepsisine geçemiyorum" → bandın üstü ile taşma arası çıkışsız kalıyordu.
describe('birakinca: bandın üstünde bırakmak', () => {
  test('bandın üstünde bırakınca tıpa takılırken taşar: seviye 0,88, bir kalıcı iz', async () => {
    const { birakinca } = await import('../src/aletler/doldur/doldurKurallari.js');
    expect(birakinca(0.91)).toEqual({ seviye: 0.88, tasti: true });
    expect(birakinca(0.99)).toEqual({ seviye: 0.88, tasti: true });
  });
  test('bantta ya da altında bırakmak bir şey değiştirmez', async () => {
    const { birakinca } = await import('../src/aletler/doldur/doldurKurallari.js');
    expect(birakinca(0.9)).toEqual({ seviye: 0.9, tasti: false });
    expect(birakinca(0.6)).toEqual({ seviye: 0.6, tasti: false });
  });
});
