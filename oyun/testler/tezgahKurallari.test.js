import { test, expect } from 'vitest';
import { KOSELER, koseIletisi, tezgahIletisi } from '../src/tezgah/tezgahKurallari.js';

test('dört tamir köşesi sırayla; yalnızca cam ve kristal açık (Sueda: köşeler 1-2-3-4 sırasıyla açılır)', () => {
  expect(KOSELER.map((k) => k.id)).toEqual(['cam', 'run', 'kagit', 'mekanik']);
  expect(KOSELER.filter((k) => k.acik).map((k) => k.id)).toEqual(['cam']);
});

test('kilitli köşeye tıklamak yönlendirir, açık köşe sessiz', () => {
  expect(koseIletisi(KOSELER[1])).toBe('Büyü ve rün köşesi henüz kilitli');
  expect(koseIletisi(KOSELER[3])).toBe('Mekanik köşesi henüz kilitli');
  expect(koseIletisi(KOSELER[0])).toBe(null);
});

test('tezgâh iletisi: eşya alınmadıysa müşteriyi gösterir, alındıysa İncele’yi', () => {
  expect(tezgahIletisi(false, 'Kristal küre')).toBe('Müşteri pencerede bekliyor: uzattığı eşyaya tıkla');
  expect(tezgahIletisi(true, 'Kristal küre')).toBe('Kristal küre gelen tepsisinde: İncele’ye geç');
});
