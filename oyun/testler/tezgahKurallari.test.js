import { test, expect } from 'vitest';
import { KOSELER, koseIletisi } from '../src/tezgah/tezgahKurallari.js';

test('dört tamir köşesi sırayla; cam, rün ve kâğıt açık (Sueda: köşeler 1-2-3-4 sırasıyla açılır)', () => {
  expect(KOSELER.map((k) => k.id)).toEqual(['cam', 'run', 'kagit', 'mekanik']);
  expect(KOSELER.filter((k) => k.acik).map((k) => k.id)).toEqual(['cam', 'run', 'kagit']);
});

test('kilitli köşeye tıklamak yönlendirir, açık köşe sessiz', () => {
  expect(koseIletisi(KOSELER[2])).toBe(null); // pelerinle açıldı
  expect(koseIletisi(KOSELER[1])).toBe(null);
  expect(koseIletisi(KOSELER[3])).toBe('Mekanik köşesi henüz kilitli');
  expect(koseIletisi(KOSELER[0])).toBe(null);
});
