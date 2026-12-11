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
export const ARKA_DUVAR = { x: 70, y: 5, w: 190, h: 75 }; // Sueda 2026-12-11: "duvarları hafif içe büküp daha uzun": yan duvarlar 40 › 70 piksel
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

/**
 * Yan duvarlar (2026-12-10, Sueda onayladı: "yan duvarlara süs koyabilmek"): odanın iki yan duvarı ve çatının iki diz
 * duvarı. Her biri dünyada kimsenin görmediği yerde (x ≥ 1000) düz bir sanal dikdörtgen: yerleşim kuralları onu sıradan
 * bir duvar alanı sanar; çizim ve dokunuş `yanDuvar.js`'teki izdüşümle yan duvara çevrilir.
 * sanal.x arka köşeden bize doğru değil, ekranda soldan sağa artar (ayna yok). kose: arka köşenin dünya x'i;
 * kenar: duvarın ekran kenarındaki x'i; V: kaçış noktası (dünya). Yükseklik (sanal.y) arka köşeye izdüşümle ölçülür.
 */
/**
 * Odak uzaklığı (sanat pikseli): yan duvarın derinliği bununla ölçülür. Küçüldükçe süs daha az sıkışır, duvar kısalır.
 * Oda yan duvarı ekranda dar (40 piksel): 180 ile süs okunur kalır; çatının diz duvarı geniş: 240 (≈ 70° görüş).
 */
export const ODAK = { oda: 180, cati: 240 };
const yanDuvar = (ad, bolge, taraf, kose, kenar, V, ust, alt, sanalX) => {
  const odak = ODAK[bolge];
  const dMin = (kose - V.x) / (kenar - V.x); // ekran kenarındaki ölçek tersi
  const derin = Math.floor((odak * (1 - dMin)) / 4) * 4;
  return { ad, bolge, taraf, kose, kenar, V, odak, sanal: { x: sanalX, y: ust, w: derin, h: alt - ust } };
};
const ODA_V = { x: ODA.x + KACIS_NOKTASI.x, y: ODA.y + KACIS_NOKTASI.y };
const CATI_V = { x: CATI.x + CATI_KACIS.x, y: CATI.y + CATI_KACIS.y };
const ODA_DUVAR = ODA_ALANLARI.duvar[0];
const CATI_DUVAR = CATI_ALANLARI.duvar[0];
const ODA_YAN_UST = ODA_DUVAR.y + 8; // uzun yan duvarın bize yakın ucu ekranın üstünden taşmasın (2026-12-11)
export const YAN_DUVARLAR = [
  yanDuvar('oda-sol', 'oda', 'sol', ODA.x + ARKA_DUVAR.x, ODA.x, ODA_V, ODA_YAN_UST, ODA_DUVAR.y + ODA_DUVAR.h, 1000),
  yanDuvar('oda-sag', 'oda', 'sag', ODA.x + ARKA_DUVAR.x + ARKA_DUVAR.w, ODA.x + ODA.w, ODA_V, ODA_YAN_UST, ODA_DUVAR.y + ODA_DUVAR.h, 1100),
  yanDuvar('cati-sol', 'cati', 'sol', CATI.x + CATI_ARKA.x, CATI.x, CATI_V, CATI_DUVAR.y, CATI_DUVAR.y + CATI_DUVAR.h, 1200),
  yanDuvar('cati-sag', 'cati', 'sag', CATI.x + CATI_ARKA.x + CATI_ARKA.w, CATI.x + CATI.w, CATI_V, CATI_DUVAR.y, CATI_DUVAR.y + CATI_DUVAR.h, 1300),
];
const yanlar = (bolge) => ({ duvar: YAN_DUVARLAR.filter((d) => d.bolge === bolge).map((d) => d.sanal) });

/** Açık yan duvarlar (oda açıksa odanınkiler, çatı da açıksa onunkiler). */
export const acikYanDuvarlar = (dukkan) => YAN_DUVARLAR.filter((d) => (d.bolge === 'oda' ? odaAcikMi(dukkan) : catiAcikMi(dukkan)));

/** Açık odanın (ve çatı katı açıksa onun da) alanları ({ duvar, tavan, zemin }), yan duvarlar dahil; oda kapalıysa {}. */
export const odaAlanlari = (dukkan) => {
  if (!odaAcikMi(dukkan)) return {};
  return catiAcikMi(dukkan)
    ? alanlariBirlestir(TUM_ODA_ALANLARI, yanlar('oda'), yanlar('cati'))
    : alanlariBirlestir(ODA_ALANLARI, yanlar('oda'));
};

/** Çatı katını sikkeyle aç (önce arka oda; ceza yok: yetmezse durum aynı, ileti yönlendirir). -> { durum, ileti } */
export function catiyiAc(durum) {
  const { dukkan } = durum;
  if (catiAcikMi(dukkan)) return { durum, ileti: 'Çatı katı zaten açık' };
  if (!odaAcikMi(dukkan)) return { durum, ileti: 'Önce arka odayı aç' };
  const sikke = dukkan.sikke ?? 0;
  if (sikke < CATI_FIYATI) return { durum, ileti: `Çatı katı için ${CATI_FIYATI - sikke} sikke daha lazım` };
  return { durum: { ...durum, dukkan: { ...dukkan, sikke: sikke - CATI_FIYATI, genisleme: 2 } }, ileti: 'Çatı katı açıldı! Merdivenden çık, yeni süslere yer var.' };
}

/** Çatıya bakarken alt şeritteki ileti. */
export const catiIletisi = () => 'Çatı katı boş. Katalog\'dan süs al, Düzenle ile diz.';

/** Odayı sikkeyle aç (ceza yok: yetmezse durum aynı, ileti ne kadar lazım olduğunu söyler). -> { durum, ileti } */
export function odayiAc(durum) {
  const { dukkan } = durum;
  if (odaAcikMi(dukkan)) return { durum, ileti: 'Arka oda zaten açık' };
  const sikke = dukkan.sikke ?? 0;
  if (sikke < ODA_FIYATI) return { durum, ileti: `Arka oda için ${ODA_FIYATI - sikke} sikke daha lazım` };
  return { durum: { ...durum, dukkan: { ...dukkan, sikke: sikke - ODA_FIYATI, genisleme: 1 } }, ileti: 'Arka oda açıldı! Zemine koltuk, dolap, sandık koyabilirsin.' };
}

/** Odaya bakarken alt şeritteki ileti (oyuncunun ne yapabileceği). */
export const odaIletisi = (dukkan) => (odaAcikMi(dukkan)
  ? 'Arka oda boş. Katalog\'dan koltuk, dolap, sandık al, Düzenle ile diz.'
  : `Arka oda kapalı. Tabelaya tıkla, ${ODA_FIYATI} sikkeye açılır.`);

/**
 * Süslerin çizim sırası: önce zemin dışındakiler (duvar, tavan, tezgâh; verildiği sırayla), sonra zemindekiler arkadan öne
 * (altı yukarıda olan önce çizilir, öndeki onu örter). kutular: { id, x, y, w, h }; ekAlanlar: dükkânın ek alanları.
 */
export function cizimSirasi(kutular, ekAlanlar = {}) {
  const zeminde = kutular.filter((k) => zemindeMi(k, ekAlanlar)).sort((a, b) => (a.y + a.h) - (b.y + b.h));
  return [...kutular.filter((k) => !zeminde.includes(k)), ...zeminde].map((k) => k.id);
}
