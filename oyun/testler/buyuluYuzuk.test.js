// Büyülü yüzük: rün köşesinin ikinci eşyası, tek adımı Taş yuvası (Sueda onayladı).
import { it, expect } from 'vitest';
import { BUYULU_YUZUK, MUSTERILER, IKSIR_SISESI, KRISTAL_KURE, siradakiEsya } from '../src/veri/esyalar.js';
import { EKRANLAR, ekranEsyasi, hazirDurum, adrestenEkran } from '../src/durum/hazirDurumlar.js';
import { aletHedefi } from '../src/tezgah/dukkan.js';
import { hazirDurum as hd } from '../src/durum/hazirDurumlar.js';
import { KORUYUCU_TILSIM } from '../src/veri/esyalar.js';

it('yüzük verisi: rün köşesi, Gelen › Taş yuvası › Hazır, kusursuz', () => {
  expect(BUYULU_YUZUK).toMatchObject({
    id: 'buyulu-yuzuk', ad: 'Büyülü yüzük', adDe: 'Büyülü yüzükte', kose: 'run', cizim: 'yuzuk',
    musteriSozu: '"Taş yerinden çıktı."', kusurlar: [],
  });
  expect(BUYULU_YUZUK.akis.map((a) => a.sahne)).toEqual(['Tezgah', 'Tas', 'Teslim']);
  expect(BUYULU_YUZUK.akis.map((a) => a.ad)).toEqual(['Gelen', 'Taş yuvası', 'Hazır']);
  expect(BUYULU_YUZUK.teslimSatirlari).toEqual(['✓ Taş yuvaya oturdu', '✓ Tırnaklar karşılıklı kapandı']);
});

it('dördüncü müşteri; şişeden sonra yüzük, yüzükten sonra baştan', () => {
  expect(MUSTERILER).toHaveLength(4);
  expect(MUSTERILER[3]).toBe(BUYULU_YUZUK);
  expect(siradakiEsya(IKSIR_SISESI)).toBe(BUYULU_YUZUK);
  expect(siradakiEsya(BUYULU_YUZUK)).toBe(KRISTAL_KURE);
});

it('kısayol ?ekran=tas yüzükle, taş yuvada değil açılır', () => {
  expect(EKRANLAR.tas).toBe('Tas');
  expect(adrestenEkran('?ekran=tas', '')).toBe('tas');
  expect(ekranEsyasi('tas')).toBe(BUYULU_YUZUK);
  const d = hazirDurum('tas', BUYULU_YUZUK);
  expect(d.tas).toEqual({ yuvada: false, kapali: [] });
  expect(d.dukkan.pencere).toEqual(['kristal-kure', 'koruyucu-tilsim', 'iksir-sisesi']);
});

it('Teslim kısayolu yüzükte taşı oturmuş, tırnakları karşılıklı kapalı getirir', () => {
  expect(hazirDurum('teslim', BUYULU_YUZUK).tas).toEqual({ yuvada: true, kapali: [0, 2, 1, 3] });
});

it('kuyumcu pensesi tılsımda kullanılmaz', () => {
  const d = hd('run', KORUYUCU_TILSIM);
  expect(aletHedefi(d, 'run', 'Tas').ileti).toBe('Koruyucu tılsımda kuyumcu pensesi kullanılmaz');
});
