// Arka oda (dükkân genişletme 1, Oturum 24; Claude'un önerisi, Sueda'nın denemesini bekler): oyuncu sırtını pencereye
// dönünce görünen oda. Sikkeyle açılır; açıkken duvar, tavan ve zemin alanı ekler (yerleşim kurallarına `ekAlanlar`).
// Sanat pikseli, dünya koordinatı (pencere görünümünün sağında, 1600 ekran pikselinde). Phaser içe aktarmaz.
import { DERINLIK_ARASI } from './alanlar.js';
import { zemindeMi } from './yerlesimKurallari.js';


/** Odanın dünyadaki yeri (sanat pikseli): pencere görünümüyle aynı boyda, fareyle bakma payının çok ötesinde. */
export const ODA = { x: 400, y: 0, w: 330, h: 130 };

export { DERINLIK_ARASI };
/** Derin zemin (Sueda 2026-12-09: "biraz depth"): süsün altı arka çizgi (84) ile ön çizgi (124) arasında; önde olan arkadakini örter. */
export const ZEMIN_ARKA = 84;
export const ZEMIN_ON = 124;

/**
 * Tek kaçış noktalı oda (Sueda 2026-12-09: "perspektif biraz kayık, yanlara da duvar"): arka duvar ortada (odanın kendi
 * koordinatında), iki yanda yan duvarlar; zeminin ve tavanın kenarları göz hizasındaki kaçış noktasına gider.
 */
export const ARKA_DUVAR = { x: 40, y: 5, w: 250, h: 75 };
export const KACIS_NOKTASI = { x: ARKA_DUVAR.x + ARKA_DUVAR.w / 2, y: 40 };
const AX = ODA.x + ARKA_DUVAR.x + 2; // süs alanları arka duvarın içinde (iki köşeden 2 piksel pay)
const AW = ARKA_DUVAR.w - 4;

export const ODA_ALANLARI = {
  tavan: [{ x: AX, y: 1, w: AW, h: 40 }],
  duvar: [{ x: AX, y: 10, w: AW, h: ZEMIN_ARKA - 14 }], // duvar süpürgeliğe kadar
  zemin: [{ x: AX, y: 1, w: AW, h: ZEMIN_ON - 1, taban: ZEMIN_ARKA }],
};

export const ODA_FIYATI = 60;

export const odaAcikMi = (dukkan) => (dukkan?.genisleme ?? 0) >= 1;

/** İki ek alan kümesini birleştirir (ör. oda + raf yüzeyleri). */
export const alanlariBirlestir = (...kumeler) => {
  const s = {};
  for (const k of kumeler) for (const [a, r] of Object.entries(k ?? {})) s[a] = [...(s[a] ?? []), ...r];
  return s;
};

/**
 * Çatı katı (dükkân genişletme 2, gece modu; Claude'un önerisi): odanın tam üstünde, aynı boyda. Arka duvar beşgen
 * (dik duvar + üçgen alın, ortasında yuvarlak pencere); kendi koordinatında alt köşeler (60, 84)-(270, 84), saçak 44, tepe 8.
 */
export const CATI = { x: 400, y: -130, w: 330, h: 130 };
export const CATI_ARKA = { x: 60, y: 44, w: 210, h: 40, tepe: 8 };
export const CATI_KACIS = { x: CATI_ARKA.x + CATI_ARKA.w / 2, y: 52 };
export const CATI_FIYATI = 120;
const CX = CATI.x + CATI_ARKA.x + 2;
const CW = CATI_ARKA.w - 4;
export const CATI_ALANLARI = {
  tavan: [{ x: CX, y: CATI.y + 10, w: CW, h: 40 }], // kirişlerden sarkan
  duvar: [{ x: CX, y: CATI.y + CATI_ARKA.y + 2, w: CW, h: 34 }], // dik duvar, süpürgeliğe kadar
  zemin: [{ x: CX, y: CATI.y + 1, w: CW, h: ZEMIN_ON - 1, taban: CATI.y + ZEMIN_ARKA }],
};
/** Oda + çatı alanları (derinlik sıralaması ikisini birlikte tanısın). */
export const TUM_ODA_ALANLARI = alanlariBirlestir(ODA_ALANLARI, CATI_ALANLARI);

export const catiAcikMi = (dukkan) => (dukkan?.genisleme ?? 0) >= 2;

/** Açık odanın (ve çatı katı açıksa onun da) alanları ({ duvar, tavan, zemin }); oda kapalıysa {}. */
export const odaAlanlari = (dukkan) => {
  if (!odaAcikMi(dukkan)) return {};
  return catiAcikMi(dukkan) ? TUM_ODA_ALANLARI : ODA_ALANLARI;
};

/** Çatı katını sikkeyle aç (önce arka oda; ceza yok: yetmezse durum aynı, ileti yönlendirir). -> { durum, ileti } */
export function catiyiAc(durum) {
  const { dukkan } = durum;
  if (catiAcikMi(dukkan)) return { durum, ileti: 'Çatı katı zaten açık' };
  if (!odaAcikMi(dukkan)) return { durum, ileti: 'Önce arka odayı aç' };
  const sikke = dukkan.sikke ?? 0;
  if (sikke < CATI_FIYATI) return { durum, ileti: `Çatı katı için ${CATI_FIYATI - sikke} sikke daha lazım` };
  return { durum: { ...durum, dukkan: { ...dukkan, sikke: sikke - CATI_FIYATI, genisleme: 2 } }, ileti: 'Çatı katı açıldı: merdivenden çık, yeni süsler için yer var' };
}

/** Çatıya bakarken alt şeritteki ileti. */
export const catiIletisi = () => 'Çatı katı: Katalog\'dan süs al; Düzenle ile diz';

/** Odayı sikkeyle aç (ceza yok: yetmezse durum aynı, ileti ne kadar lazım olduğunu söyler). -> { durum, ileti } */
export function odayiAc(durum) {
  const { dukkan } = durum;
  if (odaAcikMi(dukkan)) return { durum, ileti: 'Arka oda zaten açık' };
  const sikke = dukkan.sikke ?? 0;
  if (sikke < ODA_FIYATI) return { durum, ileti: `Arka oda için ${ODA_FIYATI - sikke} sikke daha lazım` };
  return { durum: { ...durum, dukkan: { ...dukkan, sikke: sikke - ODA_FIYATI, genisleme: 1 } }, ileti: 'Arka oda açıldı: zemine koltuk, dolap, sandık konabilir' };
}

/** Odaya bakarken alt şeritteki ileti (oyuncunun ne yapabileceği). */
export const odaIletisi = (dukkan) => (odaAcikMi(dukkan)
  ? 'Arka oda: Katalog\'dan koltuk, dolap, sandık al; Düzenle ile diz'
  : `Arka oda kapalı: tabelaya tıkla, ${ODA_FIYATI} sikkeyle aç`);

/**
 * Süslerin çizim sırası: önce zemin dışındakiler (duvar, tavan, tezgâh; verildiği sırayla), sonra zemindekiler arkadan öne
 * (altı yukarıda olan önce çizilir, öndeki onu örter). kutular: { id, x, y, w, h }; ekAlanlar: dükkânın ek alanları.
 */
export function cizimSirasi(kutular, ekAlanlar = {}) {
  const zeminde = kutular.filter((k) => zemindeMi(k, ekAlanlar)).sort((a, b) => (a.y + a.h) - (b.y + b.h));
  return [...kutular.filter((k) => !zeminde.includes(k)), ...zeminde].map((k) => k.id);
}
