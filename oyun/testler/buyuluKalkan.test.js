// Büyülü kalkan: metal ve mekanik köşesinin ilk eşyası, tek adımı Çekiç (Sueda yokken Claude'un önerisi).
import { it, expect } from 'vitest';
import { BUYULU_KALKAN, BUYULU_PELERIN, KRISTAL_KURE, KORUYUCU_TILSIM, MUSTERILER, siradakiEsya } from '../src/veri/esyalar.js';
import { EKRANLAR, ekranEsyasi, hazirDurum, adrestenEkran } from '../src/durum/hazirDurumlar.js';
import { aletHedefi, koseHedefi } from '../src/tezgah/dukkan.js';
import { KOSELER, koseIletisi } from '../src/tezgah/tezgahKurallari.js';

it('kalkan verisi: metal ve mekanik köşesi, Gelen › Çekiç › Hazır, kusursuz', () => {
  expect(BUYULU_KALKAN).toMatchObject({
    id: 'buyulu-kalkan', ad: 'Büyülü kalkan', adDe: 'Büyülü kalkanda', kose: 'mekanik', cizim: 'kalkan',
    musteriSozu: '"Ortası göçtü."', kusurlar: [],
  });
  expect(BUYULU_KALKAN.akis.map((a) => a.sahne)).toEqual(['Tezgah', 'Cekic', 'Teslim']);
  expect(BUYULU_KALKAN.akis.map((a) => a.ad)).toEqual(['Gelen', 'Çekiç', 'Hazır']);
  expect(BUYULU_KALKAN.teslimSatirlari).toEqual(['✓ Göçük düzeldi', '✓ Kalkan yine yuvarlak']);
});

it('altıncı müşteri; pelerinden sonra kalkan, kalkandan sonra baştan', () => {
  expect(MUSTERILER).toHaveLength(6);
  expect(MUSTERILER[5]).toBe(BUYULU_KALKAN);
  expect(siradakiEsya(BUYULU_PELERIN)).toBe(BUYULU_KALKAN);
  expect(siradakiEsya(BUYULU_KALKAN)).toBe(KRISTAL_KURE);
});

it('dört köşe de açık; köşe adı "Metal ve mekanik"', () => {
  expect(KOSELER.every((k) => k.acik)).toBe(true);
  expect(KOSELER[3].ad).toBe('Metal ve mekanik');
  expect(koseIletisi(KOSELER[3])).toBe(null);
});

it('kısayol ?ekran=cekic kalkanla açılır; Teslim kısayolu düzelmiş getirir', () => {
  expect(EKRANLAR.cekic).toBe('Cekic');
  expect(adrestenEkran('?ekran=cekic', '')).toBe('cekic');
  expect(ekranEsyasi('cekic')).toBe(BUYULU_KALKAN);
  expect(hazirDurum('cekic', BUYULU_KALKAN).cekic).toEqual({ duzelenler: [] });
  expect(hazirDurum('teslim', BUYULU_KALKAN).cekic).toEqual({ duzelenler: [0, 1, 2, 3, 4, 5] });
});

it('çekiç başka eşyada kullanılmaz; kalkan tepsideyken metal köşesi Çekiç’i açar', () => {
  expect(aletHedefi(hazirDurum('run', KORUYUCU_TILSIM), 'run', 'Cekic').ileti).toBe('Koruyucu tılsımda çekiç kullanılmaz');
  expect(koseHedefi(hazirDurum('cekic', BUYULU_KALKAN), 'mekanik')).toEqual({ sahne: 'Cekic' });
});
