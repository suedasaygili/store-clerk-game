// Büyülü pusula: metal ve mekanik köşesinin ikinci eşyası, tek adımı Halka hizala (Sueda kartta seçti, 2026-12-07).
import { it, expect } from 'vitest';
import { BUYULU_PUSULA, BUYULU_KALKAN, KRISTAL_KURE, KORUYUCU_TILSIM, MUSTERILER, siradakiEsya, esyaBul } from '../src/veri/esyalar.js';
import { EKRANLAR, ekranEsyasi, hazirDurum, adrestenEkran } from '../src/durum/hazirDurumlar.js';
import { aletHedefi, koseHedefi } from '../src/tezgah/dukkan.js';
import { yeniOyunDurumu, halkaGuncelle } from '../src/durum/oyunDurumu.js';

it('pusula verisi: metal köşesi, Gelen › Halka › Hazır, kusursuz', () => {
  expect(BUYULU_PUSULA).toMatchObject({
    id: 'buyulu-pusula', ad: 'Büyülü pusula', adDe: 'Büyülü pusulada', kose: 'mekanik', cizim: 'pusula',
    musteriSozu: '"Hep yanlış yönü gösteriyor."', kusurlar: [],
  });
  expect(BUYULU_PUSULA.akis.map((a) => a.sahne)).toEqual(['Tezgah', 'Halka', 'Teslim']);
  expect(BUYULU_PUSULA.akis.map((a) => a.ad)).toEqual(['Gelen', 'Halka', 'Hazır']);
  expect(BUYULU_PUSULA.teslimSatirlari).toEqual(['✓ Dış halka hizalandı', '✓ İç halka hizalandı', '✓ İğne kuzeyi gösteriyor']);
});

it('yedinci müşteri: kalkandan sonra pusula, pusuladan sonra baştan', () => {
  expect(MUSTERILER).toHaveLength(7);
  expect(MUSTERILER[6]).toBe(BUYULU_PUSULA);
  expect(siradakiEsya(BUYULU_KALKAN)).toBe(BUYULU_PUSULA);
  expect(siradakiEsya(BUYULU_PUSULA)).toBe(KRISTAL_KURE);
  expect(esyaBul('buyulu-pusula')).toBe(BUYULU_PUSULA);
});

it('durum: halkalar başta 130 / -100, kilitli yok', () => {
  const d = yeniOyunDurumu(BUYULU_PUSULA);
  expect(d.halka).toEqual({ acilar: [130, -100], kilitli: [] });
  expect(halkaGuncelle(d, { kilitli: [0] }).halka).toEqual({ acilar: [130, -100], kilitli: [0] });
});

it('kısayol ?ekran=halka pusulayla açılır; Teslim kısayolu hizalı getirir', () => {
  expect(EKRANLAR.halka).toBe('Halka');
  expect(adrestenEkran('?ekran=halka', '')).toBe('halka');
  expect(ekranEsyasi('halka')).toBe(BUYULU_PUSULA);
  expect(hazirDurum('halka', BUYULU_PUSULA).halka).toEqual({ acilar: [130, -100], kilitli: [] });
  expect(hazirDurum('teslim', BUYULU_PUSULA).halka).toEqual({ acilar: [0, 0], kilitli: [0, 1] });
});

it('halka anahtarı başka eşyada kullanılmaz; pusula tepsideyken metal köşesi Halka’yı açar', () => {
  expect(aletHedefi(hazirDurum('run', KORUYUCU_TILSIM), 'run', 'Halka').ileti).toBe('Koruyucu tılsımda halka anahtarı kullanılmaz');
  expect(aletHedefi(hazirDurum('halka', BUYULU_PUSULA), 'mekanik', 'Cekic').ileti).toBe('Büyülü pusulada çekiç kullanılmaz');
  expect(koseHedefi(hazirDurum('halka', BUYULU_PUSULA), 'mekanik')).toEqual({ sahne: 'Halka' });
});
