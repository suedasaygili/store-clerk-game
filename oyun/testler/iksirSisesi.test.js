// Görev 2: iksir şişesinin verisi ve gövde çizimi (küre camı + seviyenin altında iksir, sis/yıldız yok).
import { describe, test, expect } from 'vitest';
import { kureyiBoya, RENK_NO } from '../src/aletler/incele/pikselSanat.js';
import { IKSIR_SISESI, MUSTERILER, KRISTAL_KURE } from '../src/veri/esyalar.js';
import { onarilacaklar } from '../src/aletler/onar/onarKurallari.js';
import { akisAdlari } from '../src/kalip/adimCubugu.js';

const R = IKSIR_SISESI.kure.r / 4;
const boyut = 2 * R + 3;
const c = R + 1;
const renk = (d, x, y) => d[y * boyut + x];
const IKSIR = ['iksir0', 'iksir1', 'iksir2', 'iksir3', 'iksir4', 'iksirYuzey'].map((a) => RENK_NO[a]);
const SIS = ['sis0', 'sis1', 'sis2', 'yildiz'].map((a) => RENK_NO[a]);

describe('iksir şişesi verisi', () => {
  test('cam köşesinde, şişe çizimiyle, yarısı boş', () => {
    expect(IKSIR_SISESI).toMatchObject({ id: 'iksir-sisesi', ad: 'İksir şişesi', kose: 'cam', cizim: 'sise', seviye: 0.5 });
    expect(IKSIR_SISESI.musteriSozu).toBe('"Sızdırıyor, yarısı gitti."');
  });
  test('gövde ölçüleri sanat pikseline hizalı', () => {
    for (const v of Object.values(IKSIR_SISESI.kure)) expect(v % 4).toBe(0);
  });
  test('iki onarılır çatlak, eksik parça yok; arkadaki çatlak arkada', () => {
    expect(onarilacaklar(IKSIR_SISESI.kusurlar).map((k) => k.id)).toEqual(['boyun-catlak', 'arka-catlak']);
    expect(IKSIR_SISESI.kusurlar.some((k) => k.eksikParca)).toBe(false);
    expect(Math.abs(IKSIR_SISESI.kusurlar.find((k) => k.id === 'arka-catlak').boylam)).toBeGreaterThan(120);
  });
  test('akış: Gelen › İncele › Sabitle › Onar › Doldur › Hazır', () => {
    expect(akisAdlari(IKSIR_SISESI)).toEqual(['Gelen', 'İncele', 'Sabitle', 'Onar', 'Doldur', 'Hazır']);
  });
  test('müşteriler: küre, tılsım, iksir şişesi (sonra yüzük, pelerin)', () => {
    expect(MUSTERILER.map((e) => e.id)).toEqual(['kristal-kure', 'koruyucu-tilsim', 'iksir-sisesi', 'buyulu-yuzuk', 'buyulu-pelerin', 'buyulu-kalkan']);
  });
});

describe('kureyiBoya şişe seçeneği', () => {
  const d = kureyiBoya(R, 0, { sise: { seviye: 0.5 } });
  test('alt yarıda iksir, üst yarıda yok', () => {
    expect(IKSIR).toContain(renk(d, c, c + Math.round(R * 0.6)));
    expect(IKSIR).not.toContain(renk(d, c + 3, c - Math.round(R * 0.3)));
  });
  test('sis ve yıldız yok', () => {
    expect([...d].some((v) => SIS.includes(v))).toBe(false);
  });
  test('seviye 0,9 iken üstte de iksir', () => {
    const dolu = kureyiBoya(R, 0, { sise: { seviye: 0.9 } });
    expect(IKSIR).toContain(renk(dolu, c + 3, c - Math.round(R * 0.6)));
  });
  test('iksirin yüzeyi dönmez: açı değişince aynı satır', () => {
    const a = kureyiBoya(R, 0, { sise: { seviye: 0.5 } });
    const b = kureyiBoya(R, 120, { sise: { seviye: 0.5 } });
    const satir = (x) => [...x.slice((c + 2) * boyut, (c + 3) * boyut)].map((v) => IKSIR.includes(v));
    expect(satir(a)).toEqual(satir(b));
  });
  test('seçenek yoksa küre eskisi gibi (sis var, iksir yok)', () => {
    const k = kureyiBoya(KRISTAL_KURE.kure.r / 4, 0);
    expect([...k].some((v) => SIS.includes(v))).toBe(true);
    expect([...k].some((v) => IKSIR.includes(v))).toBe(false);
  });
});
