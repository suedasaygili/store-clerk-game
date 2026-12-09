// Arka oda (dükkân genişletme 1, Oturum 24; Claude'un önerisi, Sueda'nın denemesini bekler): oyuncu sırtını pencereye
// dönünce görünen oda. Sikkeyle açılır; açıkken duvar, tavan ve zemin alanı ekler (yerleşim kurallarına `ekAlanlar`).
// Sanat pikseli, dünya koordinatı (pencere görünümünün sağında, 1600 ekran pikselinde). Phaser içe aktarmaz.

/** Odanın dünyadaki yeri (sanat pikseli): pencere görünümüyle aynı boyda, fareyle bakma payının çok ötesinde. */
export const ODA = { x: 400, y: 0, w: 330, h: 130 };

/** Zemin çizgisi: zemine konan süsün altı buraya oturur. */
export const ZEMIN_CIZGISI = 112;

export const ODA_ALANLARI = {
  tavan: [{ x: 404, y: 1, w: 322, h: 40 }],
  duvar: [{ x: 404, y: 10, w: 322, h: 88 }],
  zemin: [{ x: 404, y: 46, w: 322, h: ZEMIN_CIZGISI - 46 }],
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
