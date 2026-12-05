import { describe, test, expect } from 'vitest';
import { alanIcindeMi, parcaKusurdanGeciyorMu, mercegiUygula, bittiMi } from '../src/aletler/incele/inceleKurallari.js';
import { ALAN } from '../src/ayarlar.js';

const K1 = { id: 'buyuk-catlak', ad: 'Büyük çatlak (üstte)', x: 400, y: 150, r: 40 };
const K2 = { id: 'dal-catlak', ad: 'Dal çatlak (sağa)', x: 430, y: 150, r: 20 }; // K1 ile üst üste biner
const K3 = { id: 'uzak', ad: 'Uzak', x: 700, y: 500, r: 20 };

describe('mercegiUygula', () => {
  test('mercek kusurun içindeyse kusur bulunur', () => {
    const s = mercegiUygula([], [K1], null, { x: 400, y: 150 });
    expect(s.bulunanlar).toEqual(['buyuk-catlak']);
    expect(s.yeniler).toEqual([K1]);
  });

  test('kusurun kenarı dahil: tam r uzaklıkta bulunur', () => {
    expect(mercegiUygula([], [K1], null, { x: 440, y: 150 }).bulunanlar).toEqual(['buyuk-catlak']);
  });

  test('r+1 uzaklıkta bulunmaz', () => {
    expect(mercegiUygula([], [K1], null, { x: 441, y: 150 }).bulunanlar).toEqual([]);
  });

  test('kusurdan uzaktaysa hiçbir şey bulunmaz', () => {
    const s = mercegiUygula([], [K1], null, { x: 0, y: 0 });
    expect(s.bulunanlar).toEqual([]);
    expect(s.yeniler).toEqual([]);
  });

  test('aynı kusur iki kez sayılmaz', () => {
    const ilk = mercegiUygula([], [K1], null, { x: 400, y: 150 });
    const ikinci = mercegiUygula(ilk.bulunanlar, [K1], { x: 400, y: 150 }, { x: 401, y: 150 });
    expect(ikinci.bulunanlar).toEqual(['buyuk-catlak']);
    expect(ikinci.yeniler).toEqual([]);
  });

  test('hızlı harekette iki fare konumu arasında kalan kusur bulunur', () => {
    const s = mercegiUygula([], [K1], { x: 300, y: 150 }, { x: 500, y: 150 });
    expect(s.bulunanlar).toEqual(['buyuk-catlak']);
  });

  test('üst üste binen iki kusur aynı anda bulunur', () => {
    const s = mercegiUygula([], [K1, K2, K3], null, { x: 420, y: 150 });
    expect(s.bulunanlar).toEqual(['buyuk-catlak', 'dal-catlak']);
    expect(s.yeniler.map((k) => k.id)).toEqual(['buyuk-catlak', 'dal-catlak']);
  });

  test('verilen bulunanlar dizisi değiştirilmez', () => {
    const once = [];
    mercegiUygula(once, [K1], null, { x: 400, y: 150 });
    expect(once).toEqual([]);
  });
});

describe('parcaKusurdanGeciyorMu', () => {
  test('parça kusurdan geçmiyorsa false', () => {
    expect(parcaKusurdanGeciyorMu({ x: 300, y: 300 }, { x: 500, y: 300 }, K1)).toBe(false);
  });

  test('parçanın uzantısı kusura değse de parçanın kendisi değmiyorsa false', () => {
    expect(parcaKusurdanGeciyorMu({ x: 200, y: 150 }, { x: 300, y: 150 }, K1)).toBe(false);
  });

  test('iki uç aynı noktaysa nokta uzaklığına bakılır', () => {
    expect(parcaKusurdanGeciyorMu({ x: 410, y: 150 }, { x: 410, y: 150 }, K1)).toBe(true);
  });
});

describe('alanIcindeMi', () => {
  test('alanın sağ alt köşesi dahil', () => {
    expect(alanIcindeMi({ x: 800, y: 632 }, ALAN)).toBe(true);
  });

  test('sağ paneldeki nokta alanın dışında', () => {
    expect(alanIcindeMi({ x: 801, y: 300 }, ALAN)).toBe(false);
  });

  test('adım çubuğundaki nokta alanın dışında', () => {
    expect(alanIcindeMi({ x: 100, y: 71 }, ALAN)).toBe(false);
  });
});

describe('bittiMi', () => {
  test('bir kusur eksikse bitmedi', () => {
    expect(bittiMi(['buyuk-catlak'], [K1, K2])).toBe(false);
  });

  test('bütün kusurlar bulunduysa bitti', () => {
    expect(bittiMi(['dal-catlak', 'buyuk-catlak'], [K1, K2])).toBe(true);
  });

  test('kusursuz eşyada hemen bitti', () => {
    expect(bittiMi([], [])).toBe(true);
  });
});
