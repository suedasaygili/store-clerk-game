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

// Kurbağa yatağı (Görev 10): aynı süs, kurbağa sahiplenilince nilüfer yaprağı görünür (sığ su birikintisinde, pembe
// çiçekli). Yuvarlak ve yassı: her yandan aynı. Minderle aynı boy (yerleşim kutusu değişmez).
const SU = 0x3c8cb0; const SU_ACIK = 0x74c0dc;
const YAPRAK = 0x4caa48; const YAPRAK_ACIK = 0x82d46c; const YAPRAK_KOYU = 0x2c7a34;
const CICEK = 0xf08cb8; const CICEK_ACIK = 0xffcce2; const CICEK_ORTA = 0xf8d848;
const NILUFER = sekilCizimi(22, 12, [
  { elips: [11, 8.5, 11, 3.5], renk: SU }, // birikinti
  { kutu: [2, 10, 3, 1], renk: SU_ACIK }, { kutu: [17, 6, 3, 1], renk: SU_ACIK }, // su parıltısı
  { elips: [11, 7.6, 8.5, 2.8], renk: YAPRAK_KOYU }, // yaprak (kenarı koyu)
  { elips: [11, 7.2, 8, 2.4], renk: YAPRAK },
  { elips: [9, 6.6, 5, 1.4], renk: YAPRAK_ACIK }, // ışık alan üst
  { kutu: [15, 7, 5, 1], renk: SU }, { kutu: [17, 8, 2, 1], renk: SU }, // yaprağın çentiği
  { kutu: [6, 8, 4, 1], renk: YAPRAK_KOYU }, { kutu: [12, 8, 3, 1], renk: YAPRAK_KOYU }, // damarlar
  { elips: [5, 3.5, 2.5, 2.5], renk: CICEK }, // arka solda çiçek
  { kutu: [3, 1, 1, 2], renk: CICEK_ACIK }, { kutu: [6, 1, 1, 2], renk: CICEK_ACIK }, { nokta: [4, 0], renk: CICEK_ACIK },
  { nokta: [5, 3], renk: CICEK_ORTA }, { kutu: [4, 5, 3, 1], renk: YAPRAK_KOYU },
], [11, 7]);

/** Yatağın hayvan türüne göre görünümü (her yöne aynı); listede olmayan türde minder. */
export const PET_TURE_GORE = { 'pet-yatagi': { kurbaga: NILUFER } };
