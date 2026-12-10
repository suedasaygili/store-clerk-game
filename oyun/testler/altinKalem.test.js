// Alet yükseltmesi Görev 4: altın rün kalemi (kalem ucu 22 → 30 px).
import { test, expect } from 'vitest';
import { RUN, RUNLER, runParcalari, runSur, yanlisYerdeMi } from '../src/aletler/run/runKurallari.js';
import { aletAyari } from '../src/veri/yukseltmeler.js';

const parcalar = runParcalari(RUNLER);
const ilk = parcalar[0];
const uzak = { x: ilk.x, y: ilk.y - 26 }; // ilk noktadan 26 px yukarıda

test('26 px uzaktan basış: sıradan kalemle başlamaz, altın kalemle başlar', () => {
  expect(runSur([], parcalar, uzak, uzak)).toEqual([]);
  expect(runSur([], parcalar, uzak, uzak, { ayar: RUN })).toEqual([]);
  const altin = aletAyari({ yukseltmeler: ['altin-kalem'] }, 'run', RUN);
  expect(runSur([], parcalar, uzak, uzak, { ayar: altin })).toContain(0);
});

test('yanlisYerdeMi de kalemin ayarına bakar', () => {
  const altin = aletAyari({ yukseltmeler: ['altin-kalem'] }, 'run', RUN);
  // sıradaki uca 26 px uzakta: altın kalemle "doğru yerde" sayılır (false)
  expect(yanlisYerdeMi([], parcalar, uzak, altin)).toBe(false);
});
