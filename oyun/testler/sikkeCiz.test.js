import { test, expect } from 'vitest';
import { SIKKE, SIKKE_RENKLERI, sikkePikselleri } from '../src/tezgah/sikkeCiz.js';

test('sikke çizimi: kare ızgara, ortası dolu altın, köşeleri boş (yuvarlak), yalnız sikke renkleri', () => {
  const p = sikkePikselleri();
  expect(p.length).toBe(SIKKE.boy);
  expect(p.every((s) => s.length === SIKKE.boy)).toBe(true);
  const o = Math.floor(SIKKE.boy / 2);
  expect(p[o][o]).not.toBe(null);
  expect([p[0][0], p[0][SIKKE.boy - 1], p[SIKKE.boy - 1][0], p[SIKKE.boy - 1][SIKKE.boy - 1]]).toEqual([null, null, null, null]);
  const kullanilan = new Set(p.flat().filter(Boolean));
  for (const r of kullanilan) expect(Object.values(SIKKE_RENKLERI)).toContain(r);
  expect(kullanilan.size).toBeGreaterThanOrEqual(3);
});

test('sikke test noktası ortada ve altın', () => {
  const p = sikkePikselleri();
  const { x, y } = SIKKE.testPikseli;
  expect(p[y][x]).toBe(SIKKE_RENKLERI.altin);
});
