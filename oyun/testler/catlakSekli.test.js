import { describe, test, expect } from 'vitest';
import { catlakCizgileri } from '../src/aletler/incele/catlakSekli.js';
import { kusurKonumu } from '../src/mekanik/dondurme.js';

const KURE = { x: 420, y: 250, r: 164 };
const ON = { id: 'on', ad: 'Ön', boylam: 0, enlem: 0, r: 40 };
const kureIcinde = (p) => Math.hypot(p.x - KURE.x, p.y - KURE.y) <= KURE.r + 0.5;
const genislik = (cizgiler) => {
  const xs = cizgiler.flat().map((p) => p.x);
  return Math.max(...xs) - Math.min(...xs);
};

describe('catlakCizgileri', () => {
  test('üç kollu çatlak: üç çizgi, hepsi kusurun merkezinden çıkar', () => {
    const c = catlakCizgileri(ON, 0, KURE);
    const merkez = kusurKonumu(ON, 0, KURE);
    expect(c).toHaveLength(3);
    for (const [bas] of c) {
      expect(bas.x).toBeCloseTo(merkez.x);
      expect(bas.y).toBeCloseTo(merkez.y);
    }
  });

  test('öndeyken bütün çizgiler kürenin içinde', () => {
    expect(catlakCizgileri(ON, 0, KURE).flat().every(kureIcinde)).toBe(true);
  });

  test('kenara yaklaşınca da kürenin dışına taşmaz (Sueda: "garip duruyor")', () => {
    for (const aci of [70, 75, 78, -70, -78]) {
      expect(catlakCizgileri(ON, aci, KURE).flat().every(kureIcinde), `açı ${aci}`).toBe(true);
    }
  });

  test('kenara yaklaşınca yatayda daralır (yüzeye yapışık görünür)', () => {
    expect(genislik(catlakCizgileri(ON, 75, KURE))).toBeLessThan(genislik(catlakCizgileri(ON, 0, KURE)) * 0.5);
  });

  test('ayaktaki (sabit) çatlak eski düz şekliyle çizilir', () => {
    const c = catlakCizgileri({ id: 'a', ad: 'A', x: 430, y: 440, r: 25 }, 90, KURE);
    expect(c[0][0]).toEqual({ x: 430, y: 440 });
    expect(c[0][1].x).toBeCloseTo(430 - 20);
  });
});
