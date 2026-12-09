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

/** Açık odanın alanları ({ duvar, tavan, zemin }); kapalıysa {}. */
export const odaAlanlari = (dukkan) => (odaAcikMi(dukkan) ? ODA_ALANLARI : {});

/** İki ek alan kümesini birleştirir (ör. oda + raf yüzeyleri). */
export const alanlariBirlestir = (...kumeler) => {
  const s = {};
  for (const k of kumeler) for (const [a, r] of Object.entries(k ?? {})) s[a] = [...(s[a] ?? []), ...r];
  return s;
};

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
