// Evcil hayvan eşyaları (Sueda 2026-12-09; tasarım docs/superpowers/specs/2026-12-09-evcil-hayvan-design.md).
// Zemin süsü, Katalog'da Sevimli (G) sekmesinde. Yatak alınınca hayvan gelir (tezgah/dukkan.js satinAl).
// Zemin süsleri 4 yönlü döner (PR 36): yatağın yan/arka çizimi PET_DONUS'ta, kap her yandan aynı (susCiz HER_YANDAN_AYNI).
import { sekilCizimi } from '../../pet/pikselSekil.js';

export const PET_SUSLERI = [
  { id: 'pet-yatagi', ad: 'Evcil hayvan yatağı', fiyat: null, yer: ['zemin'], boy: 'orta', kategori: 'G' },
  { id: 'mama-kabi', ad: 'Mama kabı', fiyat: null, yer: ['zemin'], boy: 'kucuk', kategori: 'G' },
];

// Yatak: arkası yükseltilmiş yuvarlak minder (erik rengi kenar, krem minder)
const KENAR_ACIK = 0xc8709a; const KENAR_ORTA = 0x9c4870; const KENAR_KOYU = 0x6a2c4a;
const MINDER = 0xf0e0b8; const MINDER_GOLGE = 0xc8b48c;
// Kap: mavi seramik, içinde mama
const KAP = 0x4c7cc8; const KAP_ACIK = 0x78a8e8; const KAP_KOYU = 0x2c4c8c; const MAMA = 0xb07040; const MAMA_ACIK = 0xd89860;

const YATAK_ON = sekilCizimi(22, 12, [
  { elips: [11, 5.5, 11, 5.5], renk: KENAR_ORTA }, // arka kenar (yüksek)
  { elips: [11, 3.5, 8, 2.5], renk: KENAR_ACIK },
  { kutu: [0, 6, 22, 4], renk: KENAR_ORTA }, // yanlar düz insin
  { elips: [11, 7.5, 8.5, 3], renk: MINDER_GOLGE }, // minder, arkası gölgede
  { elips: [11, 8.2, 7.5, 2.2], renk: MINDER },
  { elips: [11, 10, 11, 2], renk: KENAR_ORTA }, // ön kenar (alçak)
  { kutu: [1, 11, 20, 1], renk: KENAR_KOYU },
], [11, 8]);

const YATAK_YAN = sekilCizimi(16, 12, [
  { elips: [8, 9, 8, 3], renk: KENAR_ORTA }, // taban
  { kutu: [0, 9, 16, 2], renk: KENAR_ORTA },
  { kutu: [1, 11, 14, 1], renk: KENAR_KOYU },
  { elips: [9, 7.2, 4.5, 1.4], renk: MINDER }, // yandan minderin üstü
  { elips: [13.5, 8, 2.5, 3], renk: KENAR_ORTA }, // alçak ön kenar sağda
  { elips: [13.3, 7, 1.2, 1.5], renk: KENAR_ACIK },
  { elips: [3.5, 6, 3.5, 6], renk: KENAR_ORTA }, // yüksek arka kenar solda
  { elips: [3.2, 4.5, 1.6, 3], renk: KENAR_ACIK },
], [3, 4]);

const YATAK_ARKA = sekilCizimi(22, 12, [
  { elips: [11, 5.5, 11, 5.5], renk: KENAR_ORTA }, // arkadan yalnız yüksek kenar görünür
  { elips: [11, 3.5, 8, 2.5], renk: KENAR_ACIK },
  { kutu: [0, 6, 22, 4], renk: KENAR_ORTA },
  { elips: [11, 10, 11, 2], renk: KENAR_ORTA },
  { kutu: [3, 7, 16, 1], renk: KENAR_KOYU }, // dikiş
  { kutu: [1, 11, 20, 1], renk: KENAR_KOYU },
], [11, 4]);

const KAP_CIZIM = sekilCizimi(10, 6, [
  { kutu: [0, 1, 10, 3], renk: KAP },
  { kutu: [1, 4, 8, 2], renk: KAP },
  { kutu: [2, 4, 7, 1], renk: KAP_KOYU },
  { elips: [5, 1.5, 5, 1.5], renk: KAP_ACIK }, // ağız
  { elips: [5, 1.6, 3.6, 1], renk: MAMA },
  { nokta: [4, 1], renk: MAMA_ACIK },
], [2, 3]);

export const PET_CIZIMLERI = { 'pet-yatagi': YATAK_ON, 'mama-kabi': KAP_CIZIM };

/** Yatağın sağ yan ve arka görünümü (sol yan oyunda yanın aynası; DONUS_CIZIM ile aynı biçim). */
export const PET_DONUS = { 'pet-yatagi': { yan: YATAK_YAN, arka: YATAK_ARKA } };
