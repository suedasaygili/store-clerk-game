// Alet yükseltmesi Görev 6: ipek bez (sürtünme artışı 0,0025 → 0,0015 / px).
import { test, expect } from 'vitest';
import { PARLAT, BOLGELER, yeniParlat, ov } from '../src/aletler/parlat/parlatKurallari.js';
import { KRISTAL_KURE } from '../src/veri/esyalar.js';
import { aletAyari } from '../src/veri/yukseltmeler.js';

const K = KRISTAL_KURE.kure;
const p = { ...yeniParlat(), toz: Object.fromEntries(BOLGELER.map((b) => [b.id, 1])) };
const ovEnCok = (ayar) => {
  const s = ov({ parlat: p, surtunme: {}, kusurlar: [], aci: 0, kure: K, onceki: { x: K.x - 40, y: K.y }, simdiki: { x: K.x + 40, y: K.y }, ...(ayar ? { ayar } : {}) });
  return Math.max(...Object.values(s.surtunme));
};

test('aynı 80 px ovma: ipek bezde sürtünme 0,0015/px birikir, sıradan bezde 0,0025/px', () => {
  expect(ovEnCok()).toBeCloseTo(80 * PARLAT.surtunmeArtis);
  expect(ovEnCok(PARLAT)).toBeCloseTo(80 * 0.0025);
  expect(ovEnCok(aletAyari({ yukseltmeler: ['ipek-bez'] }, 'parlat', PARLAT))).toBeCloseTo(80 * 0.0015);
});
