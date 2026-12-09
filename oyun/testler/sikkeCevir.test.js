// Mini oyun 8: Sikke çevir (2026-12-09).
import { test, expect } from 'vitest';
import { SIKKE_CEVIR, yeniOyun, cevir, keseyiAl, oyunBittiMi, oyunOdulu } from '../src/miniOyun/sikkeCevir/sikkeCevirKurallari.js';
import { sikkeEkle } from '../src/miniOyun/ziyaretciKurallari.js';

const yazi = () => 0.1; const tura = () => 0.9;

test('ayarlar: kese 3, en çok 3 çevirme', () => {
  expect(SIKKE_CEVIR).toMatchObject({ kese: 3, enCok: 3 });
  expect(yeniOyun()).toEqual({ kese: 3, cevirme: 0, hal: 'sec', son: null });
});

test('bilirsen kese katlanır; bilemezsen 0 ve biter; girdi değişmez', () => {
  const o0 = yeniOyun();
  const o = cevir(o0, 'yazi', yazi);
  expect(o).toMatchObject({ kese: 6, cevirme: 1, hal: 'sec', son: { tahmin: 'yazi', yuz: 'yazi', dogru: true } });
  expect(o0.kese).toBe(3);
  const k = cevir(o, 'yazi', tura);
  expect(k).toMatchObject({ kese: 0, cevirme: 2, hal: 'bitti', son: { yuz: 'tura', dogru: false } });
  expect(oyunOdulu(k)).toBe(0);
  expect(cevir(k, 'tura', tura)).toBe(k);
  expect(cevir(o, 'yan', yazi)).toBe(o);
});

test('keseyi al: o anki kese ödül; 3. doğru çevirmede 24 kendiliğinden alınır', () => {
  expect(oyunOdulu(yeniOyun())).toBeNull();
  const al = keseyiAl(cevir(yeniOyun(), 'tura', tura));
  expect(oyunBittiMi(al)).toBe(true);
  expect(oyunOdulu(al)).toBe(6);
  expect(keseyiAl(al)).toBe(al);
  let o = yeniOyun();
  for (let i = 0; i < 3; i++) o = cevir(o, 'yazi', yazi);
  expect(o).toMatchObject({ kese: 24, hal: 'bitti' });
  expect(oyunOdulu(o)).toBe(24);
  expect(oyunOdulu(keseyiAl(yeniOyun()))).toBe(3); // hiç çevirmeden de alınabilir
});

test('sikkeEkle: dükkâna sikke ekler, 0 eklemek değiştirmez', () => {
  const d = { dukkan: { sikke: 20 } };
  expect(sikkeEkle(d, 12).dukkan.sikke).toBe(32);
  expect(sikkeEkle(d, 0).dukkan.sikke).toBe(20);
  expect(d.dukkan.sikke).toBe(20);
});
