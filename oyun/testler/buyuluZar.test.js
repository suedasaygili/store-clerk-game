// Mini oyun 5: Büyülü zar (2026-12-09).
import { test, expect } from 'vitest';
import { ZAR, EL_SIRASI, elBul, yeniTur, tut, at, dur, ziyaretciOyna, turSonucu } from '../src/miniOyun/buyuluZar/buyuluZarKurallari.js';

const sirali = (dizi) => { let i = 0; return () => dizi[i++ % dizi.length]; };
const yuz = (...d) => sirali(d.map((v) => (v - 1) / 6 + 0.01)); // zar değerlerini sırayla veren rastgele

test('el bulma: sıra ve örnekler', () => {
  expect(EL_SIRASI).toEqual(['bos', 'cift', 'ikiCift', 'uclu', 'seri', 'full', 'dortlu', 'besli']);
  expect(elBul([3, 3, 3, 3, 3])).toBe('besli');
  expect(elBul([2, 3, 3, 3, 3])).toBe('dortlu');
  expect(elBul([2, 2, 5, 5, 5])).toBe('full');
  expect(elBul([5, 3, 1, 2, 4])).toBe('seri');
  expect(elBul([6, 3, 5, 2, 4])).toBe('seri');
  expect(elBul([1, 3, 4, 5, 6])).toBe('bos');
  expect(elBul([1, 4, 4, 4, 6])).toBe('uclu');
  expect(elBul([1, 4, 4, 6, 6])).toBe('ikiCift');
  expect(elBul([1, 2, 4, 6, 6])).toBe('cift');
});

test('yeni tur: 5 zar atılmış, 1. atış; tut aç/kapa; at yalnız tutulmayanları değiştirir', () => {
  const t = yeniTur(yuz(1, 2, 3, 4, 5));
  expect(ZAR).toMatchObject({ adet: 5, atis: 3 });
  expect(t).toMatchObject({ zarlar: [1, 2, 3, 4, 5], tutulan: [false, false, false, false, false], atis: 1, hal: 'oyuncu' });
  const t2 = tut(tut(t, 0), 4);
  expect(t2.tutulan).toEqual([true, false, false, false, true]);
  expect(tut(t2, 0).tutulan[0]).toBe(false);
  expect(t.tutulan[0]).toBe(false); // girdi değişmez
  const t3 = at(t2, yuz(6, 6, 6));
  expect(t3.zarlar).toEqual([1, 6, 6, 6, 5]);
  expect(t3.atis).toBe(2);
});

test('3. atıştan sonra tur biter, ziyaretçi oynar; bitince at ve tut bir şey yapmaz', () => {
  let t = yeniTur(yuz(1, 2, 3, 4, 5));
  t = at(t, yuz(2, 2, 2, 2, 2));
  expect(t.hal).toBe('oyuncu');
  t = at(t, yuz(3, 3, 3, 3, 3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1));
  expect(t.atis).toBe(3);
  expect(t.hal).toBe('bitti');
  expect(t.zarlar).toEqual([3, 3, 3, 3, 3]);
  expect(t.ziyaretci.length).toBe(5);
  expect(at(t, yuz(1))).toBe(t);
  expect(tut(t, 0)).toBe(t);
});

test('ziyaretçi en çok çıkan değeri tutar (eşitse büyüğü)', () => {
  // ilk atış 2 2 5 5 1 → 5'leri tutar; sonra 5 5 5 gelir → beşli
  expect(ziyaretciOyna(yuz(2, 2, 5, 5, 1, 5, 5, 5))).toEqual([5, 5, 5, 5, 5]);
  // ilk atış 6 1 2 3 4 → hepsi bir kez: 6'yı tutar; 6 6 6 1 gelir; sonra kalan 1 atılır, 6 gelir
  expect(ziyaretciOyna(yuz(6, 1, 2, 3, 4, 6, 6, 6, 1, 6))).toEqual([6, 6, 6, 6, 6]);
  // en çok çıkan değer değişirse tutulan da değişir: 6 1 1 2 3 → 1'ler; 1 4 5 → üç 1
  expect(ziyaretciOyna(yuz(6, 1, 1, 2, 3, 1, 4, 5, 2, 2)).filter((v) => v === 1).length).toBe(3);
});

test('sonuç: yüksek el kazanır, aynı el berabere; Dur erken bitirir', () => {
  expect(turSonucu({ hal: 'oyuncu' })).toBeNull();
  expect(turSonucu({ hal: 'bitti', zarlar: [4, 4, 4, 1, 2], ziyaretci: [1, 1, 3, 4, 6] })).toBe('kazandi');
  expect(turSonucu({ hal: 'bitti', zarlar: [4, 4, 1, 2, 3], ziyaretci: [6, 6, 2, 3, 5] })).toBe('berabere');
  expect(turSonucu({ hal: 'bitti', zarlar: [4, 4, 1, 2, 3], ziyaretci: [1, 2, 3, 4, 5] })).toBe('kaybetti');
  const t = dur(yeniTur(yuz(6, 6, 6, 6, 6)), yuz(1, 2, 3, 4, 6));
  expect(t.hal).toBe('bitti');
  expect(t.atis).toBe(1);
  expect(turSonucu(t)).toBe('kazandi');
});
