// Büyülü pelerin: kâğıt ve kumaş köşesinin ilk eşyası, tek adımı Dikiş (Sueda yokken Claude'un önerisi).
import { it, expect } from 'vitest';
import { BUYULU_PELERIN, BUYULU_YUZUK, KRISTAL_KURE, KORUYUCU_TILSIM, MUSTERILER, siradakiEsya } from '../src/veri/esyalar.js';
import { EKRANLAR, ekranEsyasi, hazirDurum, adrestenEkran } from '../src/durum/hazirDurumlar.js';
import { aletHedefi, koseHedefi } from '../src/tezgah/dukkan.js';
import { KOSELER } from '../src/tezgah/tezgahKurallari.js';

it('pelerin verisi: kâğıt ve kumaş köşesi, Gelen › Dikiş › Hazır, kusursuz', () => {
  expect(BUYULU_PELERIN).toMatchObject({
    id: 'buyulu-pelerin', ad: 'Büyülü pelerin', adDe: 'Büyülü pelerinde', kose: 'kagit', cizim: 'pelerin',
    musteriSozu: '"Yırtıldı, görünmezlik yarım çalışıyor."', kusurlar: [],
  });
  expect(BUYULU_PELERIN.akis.map((a) => a.sahne)).toEqual(['Tezgah', 'Dikis', 'Teslim']);
  expect(BUYULU_PELERIN.akis.map((a) => a.ad)).toEqual(['Gelen', 'Dikiş', 'Hazır']);
  expect(BUYULU_PELERIN.teslimSatirlari).toEqual(['✓ İğneye iplik geçti', '✓ Yırtık zikzak dikildi']);
});

it('beşinci müşteri; yüzükten sonra pelerin, pelerinden sonra baştan', () => {
  expect(MUSTERILER).toHaveLength(5);
  expect(MUSTERILER[4]).toBe(BUYULU_PELERIN);
  expect(siradakiEsya(BUYULU_YUZUK)).toBe(BUYULU_PELERIN);
  expect(siradakiEsya(BUYULU_PELERIN)).toBe(KRISTAL_KURE);
});

it('kâğıt ve kumaş köşesi açık; mekanik hâlâ kilitli', () => {
  expect(KOSELER.filter((k) => k.acik).map((k) => k.id)).toEqual(['cam', 'run', 'kagit']);
});

it('kısayol ?ekran=dikis pelerinle, iplik geçmemiş açılır; Teslim kısayolu dikilmiş getirir', () => {
  expect(EKRANLAR.dikis).toBe('Dikis');
  expect(adrestenEkran('?ekran=dikis', '')).toBe('dikis');
  expect(ekranEsyasi('dikis')).toBe(BUYULU_PELERIN);
  expect(hazirDurum('dikis', BUYULU_PELERIN).dikis).toEqual({ iplik: false, dikilenler: [] });
  expect(hazirDurum('teslim', BUYULU_PELERIN).dikis).toEqual({ iplik: true, dikilenler: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] });
});

it('iğne başka eşyada kullanılmaz; pelerin tepsideyken kâğıt köşesi açılır', () => {
  expect(aletHedefi(hazirDurum('run', KORUYUCU_TILSIM), 'run', 'Dikis').ileti).toBe('Koruyucu tılsımda iğne kullanılmaz');
  expect(koseHedefi(hazirDurum('dikis', BUYULU_PELERIN), 'kagit')).toEqual({ sahne: 'Dikis' });
});
