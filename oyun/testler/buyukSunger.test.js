// Alet yükseltmesi Görev 5: büyük sünger (yarıçap 30 → 42 px, bir parça 150 → 100 px ovmada silinir).
import { test, expect } from 'vitest';
import { SIL, silSur } from '../src/aletler/sil/silKurallari.js';
import { aletAyari } from '../src/veri/yukseltmeler.js';

const hucreler = [{ x: 200, y: 200 }];
const git = { a: { x: 160, y: 200 }, b: { x: 240, y: 200 } }; // parçanın üstünden 80 px
const ovIki = (ayar) => {
  let s = silSur([0], hucreler, git.a, git.b, ayar);
  s = silSur(s, hucreler, git.b, git.a, ayar);
  return s[0];
};

test('iki gidiş-geliş: sıradan süngerle parça bitmez, büyük süngerle silinir', () => {
  expect(ovIki()).toBeCloseTo(0.8);
  expect(ovIki(SIL)).toBeCloseTo(0.8);
  expect(ovIki(aletAyari({ yukseltmeler: ['buyuk-sunger'] }, 'sil', SIL))).toBe(1);
});

test('büyük sünger daha uzaktan değer: 36 px yandan geçen ovma', () => {
  const a = { x: 160, y: 236 };
  const b = { x: 240, y: 236 };
  expect(silSur([0], hucreler, a, b)[0]).toBe(0);
  expect(silSur([0], hucreler, a, b, aletAyari({ yukseltmeler: ['buyuk-sunger'] }, 'sil', SIL))[0]).toBeGreaterThan(0);
});
