// Mini oyun 3: Kristal hafıza (2026-12-09).
import { test, expect } from 'vitest';
import { HAFIZA, RENKLER, yeniMasa, kartKutusu, kartCevir, kapat, bulunanCift, masaBittiMi, masaSonucu } from '../src/miniOyun/kristalHafiza/kristalHafizaKurallari.js';

const tohum = (n) => { let x = n; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
// Elle kurulmuş masa: çiftler yan yana (0-1 mor, 2-3 mavi, ...)
const masa = () => ({ kartlar: RENKLER.flatMap((r) => [r, r]), bulunan: Array(12).fill(false), secili: [], hata: 0 });

test('6 renk, 12 kart; her renkten iki; kartlar alanda ve çakışmıyor', () => {
  expect(RENKLER).toEqual(['mor', 'mavi', 'yesil', 'kirmizi', 'altin', 'pembe']);
  expect(HAFIZA.hak).toBe(6);
  for (let n = 1; n <= 5; n++) {
    const m = yeniMasa(tohum(n));
    expect([...m.kartlar].sort()).toEqual(RENKLER.flatMap((r) => [r, r]).sort());
    expect(m).toMatchObject({ secili: [], hata: 0 });
    expect(m.bulunan.every((b) => !b)).toBe(true);
  }
  expect(yeniMasa(tohum(1)).kartlar).not.toEqual(yeniMasa(tohum(2)).kartlar);
  const k = Array.from({ length: 12 }, (_, i) => kartKutusu(i));
  for (const b of k) { expect(b.x).toBeGreaterThan(0); expect(b.x + b.w).toBeLessThan(800); expect(b.y).toBeGreaterThan(0); expect(b.y + b.h).toBeLessThan(560); }
  expect(k[1].x).toBeGreaterThan(k[0].x + k[0].w);
  expect(k[4].y).toBeGreaterThan(k[0].y + k[0].h);
});

test('eş iki kart: bulundu, açık kalır; girdi değişmez', () => {
  const m0 = masa();
  let m = kartCevir(m0, 0);
  expect(m.secili).toEqual([0]);
  m = kartCevir(m, 1);
  expect(m.bulunan[0] && m.bulunan[1]).toBe(true);
  expect(m.secili).toEqual([]);
  expect(m.hata).toBe(0);
  expect(bulunanCift(m)).toBe(1);
  expect(m0.secili).toEqual([]);
  expect(kartCevir(m, 0)).toBe(m); // bulunmuş kart dönmez
});

test('farklı iki kart: çatlak; ikisi açık bekler, kapat ya da üçüncü tık kapatır', () => {
  let m = kartCevir(kartCevir(masa(), 0), 2);
  expect(m.hata).toBe(1);
  expect(m.secili).toEqual([0, 2]);
  expect(kapat(m).secili).toEqual([]);
  const ucuncu = kartCevir(m, 4);
  expect(ucuncu.secili).toEqual([4]);
  expect(ucuncu.hata).toBe(1);
  expect(kartCevir(m, 2).secili).toEqual([2]); // bekleyen yanlış çiftin kartına tık: çift kapanır, o kart yeniden döner
  expect(kartCevir(kartCevir(masa(), 3), 3).secili).toEqual([3]); // aynı karta ikinci tık bir şey yapmaz
});

test('sonuç: hepsi bulundu kazandı; hak bitti 3+ çift berabere, azı kaybetti; bitince kart dönmez', () => {
  let m = masa();
  expect(masaSonucu(m)).toBeNull();
  for (let i = 0; i < 12; i += 2) m = kartCevir(kartCevir(m, i), i + 1);
  expect(masaBittiMi(m)).toBe(true);
  expect(masaSonucu(m)).toBe('kazandi');
  const hatali = (cift) => {
    let x = masa();
    for (let i = 0; i < cift * 2; i += 2) x = kartCevir(kartCevir(x, i), i + 1);
    for (let h = 0; h < HAFIZA.hak; h++) x = kapat(kartCevir(kartCevir(x, 10), 8));
    return x;
  };
  expect(masaBittiMi(hatali(3))).toBe(true);
  expect(masaSonucu(hatali(3))).toBe('berabere');
  expect(masaSonucu(hatali(2))).toBe('kaybetti');
  const biten = hatali(2);
  expect(kartCevir(biten, 4)).toBe(biten); // bitince değişmez
});
