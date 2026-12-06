// Görev 1 (iksir şişesi planı): küreye özel kimlikler yerine kusur bayrakları.
import { describe, test, expect } from 'vitest';
import { catlakParcalari, onarilacaklar, alevUygula, onarBittiMi, ilerlemeSatirlari } from '../src/aletler/onar/onarKurallari.js';
import { buyumusKusurlar } from '../src/aletler/sabitle/sabitleKurallari.js';
import { kusurKonumu } from '../src/mekanik/dondurme.js';
import { KRISTAL_KURE } from '../src/veri/esyalar.js';

// Eksik parçası olmayan, iki onarılır çatlaklı uydurma eşya
const KURE = { x: 420, y: 280, r: 148 };
const A = { id: 'a', kisaAd: 'Boyun çatlağı', boylam: 0, enlem: 20, r: 36, onarilir: true, sikincaBuyur: true };
const B = { id: 'b', kisaAd: 'Arka çatlak', boylam: 170, enlem: -10, r: 30, onarilir: true };
const KUSURLAR = [A, B];
const hepsi = (k) => catlakParcalari(k, KURE).map((_, i) => i);

describe('kusur bayrakları', () => {
  test('kristal kürede onarılacaklar yine büyük ve dal çatlak', () => {
    expect(onarilacaklar(KRISTAL_KURE.kusurlar).map((k) => k.id)).toEqual(['buyuk-catlak', 'dal-catlak']);
  });
  test('onarilir bayrağı olanlar onarılır', () => {
    expect(onarilacaklar(KUSURLAR).map((k) => k.id)).toEqual(['a', 'b']);
  });
  test('eksik parça yoksa iş parçasız biter', () => {
    expect(onarBittiMi({ kusurlar: KUSURLAR, eriyenler: { a: hepsi(A), b: hepsi(B) }, kure: KURE })).toBe(true);
  });
  test('eksik parça yoksa alev parçasız eritir', () => {
    const k = kusurKonumu(A, 0, KURE);
    const r = alevUygula({ eriyenler: {}, kusurlar: KUSURLAR, aci: 0, kure: KURE, onceki: null, simdiki: k, isi: 0.5, sikildi: true, parcaTakili: false });
    expect(r.ileti).toBeNull();
    expect(r.eriyenler.a?.length).toBeGreaterThan(0);
  });
  test('yalnız sikincaBuyur olan çatlak büyür', () => {
    expect(buyumusKusurlar(KUSURLAR, ['catlak-buyudu']).map((k) => k.r)).toEqual([45, 30]);
  });
  test('ilerleme satırları kısa adlardan, parça satırı yok', () => {
    expect(ilerlemeSatirlari({ kusurlar: KUSURLAR, eriyenler: { a: [0] }, parcaTakili: false, kure: KURE }))
      .toEqual(['… Boyun çatlağı eriyor', '○ Arka çatlak']);
  });
});
