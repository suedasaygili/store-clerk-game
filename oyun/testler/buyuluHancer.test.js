// Büyülü hançer: metal köşesinin üçüncü eşyası, tek adımı Bile (Sueda kartta seçti, 2026-12-07).
import { it, expect } from 'vitest';
import { BUYULU_HANCER, BUYULU_PUSULA, KRISTAL_KURE, KORUYUCU_TILSIM, MUSTERILER, siradakiEsya, esyaBul } from '../src/veri/esyalar.js';
import { EKRANLAR, ekranEsyasi, hazirDurum, adrestenEkran } from '../src/durum/hazirDurumlar.js';
import { aletHedefi, koseHedefi } from '../src/tezgah/dukkan.js';
import { yeniOyunDurumu, bileGuncelle } from '../src/durum/oyunDurumu.js';

it('hançer verisi: metal köşesi, Gelen › Bile › Hazır, kusursuz', () => {
  expect(BUYULU_HANCER).toMatchObject({
    id: 'buyulu-hancer', ad: 'Büyülü hançer', adDe: 'Büyülü hançerde', kose: 'mekanik', cizim: 'hancer',
    musteriSozu: '"Ucu kırıldı."', kusurlar: [],
  });
  expect(BUYULU_HANCER.akis.map((a) => a.sahne)).toEqual(['Tezgah', 'Bile', 'Teslim']);
  expect(BUYULU_HANCER.akis.map((a) => a.ad)).toEqual(['Gelen', 'Bile', 'Hazır']);
  expect(BUYULU_HANCER.teslimSatirlari).toEqual(['✓ Ağız bilendi', '✓ Uç yeniden sivri']);
});

it('sekizinci müşteri: pusuladan sonra hançer, hançerden sonra baştan', () => {
  expect(MUSTERILER).toHaveLength(8);
  expect(MUSTERILER[7]).toBe(BUYULU_HANCER);
  expect(siradakiEsya(BUYULU_PUSULA)).toBe(BUYULU_HANCER);
  expect(siradakiEsya(BUYULU_HANCER)).toBe(KRISTAL_KURE);
  expect(esyaBul('buyulu-hancer')).toBe(BUYULU_HANCER);
});

it('durum: bilenen yok', () => {
  const d = yeniOyunDurumu(BUYULU_HANCER);
  expect(d.bile).toEqual({ yol: 0, bilenen: 0, cizildi: false });
  expect(bileGuncelle(d, { bilenen: 2 }).bile).toEqual({ yol: 0, bilenen: 2, cizildi: false });
});

it('kısayol ?ekran=bile hançerle açılır; Teslim kısayolu bilenmiş getirir', () => {
  expect(EKRANLAR.bile).toBe('Bile');
  expect(adrestenEkran('?ekran=bile', '')).toBe('bile');
  expect(ekranEsyasi('bile')).toBe(BUYULU_HANCER);
  expect(hazirDurum('bile', BUYULU_HANCER).bile).toEqual({ yol: 0, bilenen: 0, cizildi: false });
  expect(hazirDurum('teslim', BUYULU_HANCER).bile).toEqual({ yol: 0, bilenen: 6, cizildi: false });
});

it('bileği taşı başka eşyada kullanılmaz; hançer tepsideyken metal köşesi Bile’yi açar', () => {
  expect(aletHedefi(hazirDurum('run', KORUYUCU_TILSIM), 'run', 'Bile').ileti).toBe('Koruyucu tılsımda bileği taşı kullanılmaz');
  expect(aletHedefi(hazirDurum('bile', BUYULU_HANCER), 'mekanik', 'Halka').ileti).toBe('Büyülü hançerde halka anahtarı kullanılmaz');
  expect(koseHedefi(hazirDurum('bile', BUYULU_HANCER), 'mekanik')).toEqual({ sahne: 'Bile' });
});
