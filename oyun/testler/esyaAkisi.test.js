import { test, expect } from 'vitest';
import { KRISTAL_KURE, KORUYUCU_TILSIM, IKSIR_SISESI, BUYULU_YUZUK, BUYULU_PELERIN, BUYULU_KALKAN, MUSTERILER, siradakiEsya } from '../src/veri/esyalar.js';
import { adimDurumlari, akisAdlari, akisKomsulari } from '../src/kalip/adimCubugu.js';

test('kristal kürenin akışı yedi adım, sahneleriyle', () => {
  expect(akisAdlari(KRISTAL_KURE)).toEqual(['Gelen', 'İncele', 'Sabitle', 'Onar', 'Parlat', 'Ayak', 'Hazır']);
  expect(KRISTAL_KURE.akis.map((a) => a.sahne)).toEqual(['Tezgah', 'Incele', 'Sabitle', 'Onar', 'Parlat', 'Ayak', 'Teslim']);
});

test('koruyucu tılsımın akışı üç adım: Gelen › Rün › Hazır', () => {
  expect(akisAdlari(KORUYUCU_TILSIM)).toEqual(['Gelen', 'Rün', 'Hazır']);
  expect(KORUYUCU_TILSIM.akis.map((a) => a.sahne)).toEqual(['Tezgah', 'Run', 'Teslim']);
  expect(KORUYUCU_TILSIM.ad).toBe('Koruyucu tılsım');
  expect(KORUYUCU_TILSIM.kose).toBe('run');
  expect(KRISTAL_KURE.kose).toBe('cam');
});

test('akış komşuları: adım numarası, önceki ve sonraki adım', () => {
  expect(akisKomsulari(KORUYUCU_TILSIM, 'Tezgah')).toEqual({ adim: 1, onceki: null, sonraki: { sahne: 'Run', ad: 'Rün' } });
  expect(akisKomsulari(KORUYUCU_TILSIM, 'Teslim')).toEqual({ adim: 3, onceki: { sahne: 'Run', ad: 'Rün' }, sonraki: null });
  expect(akisKomsulari(KRISTAL_KURE, 'Teslim').onceki).toEqual({ sahne: 'Ayak', ad: 'Ayak' });
  expect(akisKomsulari(KRISTAL_KURE, 'Run')).toBe(null);
});

test('adım durumları adet alır (varsayılan 7)', () => {
  expect(adimDurumlari(2, 3)).toEqual(['bitti', 'etkin', 'bekliyor']);
  expect(adimDurumlari(2)).toHaveLength(7);
});

test('müşteri sırası: küre, tılsım, iksir şişesi, yüzük, pelerin, kalkan, sonra başa döner', () => {
  expect(MUSTERILER.slice(0, 6)).toEqual([KRISTAL_KURE, KORUYUCU_TILSIM, IKSIR_SISESI, BUYULU_YUZUK, BUYULU_PELERIN, BUYULU_KALKAN]); // sonra pusula (buyuluPusula.test.js)
  expect(siradakiEsya(KRISTAL_KURE)).toBe(KORUYUCU_TILSIM);
  expect(siradakiEsya(KORUYUCU_TILSIM)).toBe(IKSIR_SISESI);
  expect(siradakiEsya(IKSIR_SISESI)).toBe(BUYULU_YUZUK);
  expect(siradakiEsya(BUYULU_YUZUK)).toBe(BUYULU_PELERIN);
  expect(siradakiEsya(BUYULU_PELERIN)).toBe(BUYULU_KALKAN);
  expect(siradakiEsya(MUSTERILER.at(-1))).toBe(KRISTAL_KURE);
});
