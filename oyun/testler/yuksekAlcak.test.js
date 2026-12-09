// Mini oyun 6: Yüksek mi alçak mı (2026-12-09).
import { test, expect } from 'vitest';
import { YA, yeniOyun, acikKart, tahminEt, dogruSayisi, oyunBittiMi, oyunSonucu } from '../src/miniOyun/yuksekAlcak/yuksekAlcakKurallari.js';

const tohum = (n) => { let x = n; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
const oyun = (deste) => ({ deste, sira: 0, tahminler: [] });

test('deste: 0-21 her biri bir kez, karışık; ayarlar', () => {
  expect(YA).toMatchObject({ tahmin: 6, kazan: 5, berabere: 4, deste: 22 });
  const o = yeniOyun(tohum(3));
  expect([...o.deste].sort((a, b) => a - b)).toEqual(Array.from({ length: 22 }, (_, i) => i));
  expect(yeniOyun(tohum(4)).deste).not.toEqual(o.deste);
  expect(acikKart(o)).toBe(o.deste[0]);
  expect(o.tahminler).toEqual([]);
});

test('tahmin: yüksek/alçak doğru ya da yanlış; sıra ilerler; girdi değişmez', () => {
  const o0 = oyun([10, 15, 3, 4, 20, 1, 0]);
  let o = tahminEt(o0, 'yuksek');
  expect(o.tahminler).toEqual([{ secim: 'yuksek', dogru: true, onceki: 10, gelen: 15 }]);
  expect(acikKart(o)).toBe(15);
  o = tahminEt(o, 'yuksek');
  expect(o.tahminler[1].dogru).toBe(false);
  o = tahminEt(o, 'alcak');
  expect(o.tahminler[2].dogru).toBe(false);
  expect(dogruSayisi(o)).toBe(1);
  expect(o0.tahminler).toEqual([]);
  expect(tahminEt(o, 'yana')).toBe(o); // geçersiz seçim
});

test('6 tahminde biter; sonuç 5+ kazandı, 4 berabere, azı kaybetti; bitince tahmin yok', () => {
  const oyna = (secimler) => secimler.reduce((x, s) => tahminEt(x, s), oyun([0, 1, 2, 3, 4, 5, 6, 7]));
  const y = (n) => [...Array(n).fill('yuksek'), ...Array(6 - n).fill('alcak')];
  expect(oyunSonucu(oyna(y(5).slice(0, 5)))).toBeNull();
  expect(oyunBittiMi(oyna(y(6)))).toBe(true);
  expect(oyunSonucu(oyna(y(6)))).toBe('kazandi');
  expect(oyunSonucu(oyna(y(5)))).toBe('kazandi');
  expect(oyunSonucu(oyna(y(4)))).toBe('berabere');
  expect(oyunSonucu(oyna(y(3)))).toBe('kaybetti');
  const son = oyna(y(6));
  expect(tahminEt(son, 'yuksek')).toBe(son);
});
