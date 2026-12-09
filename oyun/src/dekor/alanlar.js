// Dekorasyon yerleştirme alanları (ortak kurallar, Sueda onayı 2026-12-07). Sanat pikseli, pencere görünümü.
// Yan raflar (x < 66, x > 264) tamir eşyalarının; süs konmaz. Zemin dükkân büyüyünce açılır. Phaser içe aktarmaz.

export const IZGARA = 4;

/** Zeminde (derin taban, Sueda 2026-12-09: "odaya biraz depth"): altları en az bu kadar farklı iki süs önlü arkalı durur. */
export const DERINLIK_ARASI = 8;

export const BOYLAR = { kucuk: { w: 12, h: 12 }, orta: { w: 16, h: 24 }, buyuk: { w: 24, h: 32 }, mobilya: { w: 40, h: 48 } };

/** Süsün sığdığı en küçük boy sınıfı (ör. 8 × 22 → orta). */
export function boyu({ w, h }) {
  return Object.keys(BOYLAR).find((b) => w <= BOYLAR[b].w && h <= BOYLAR[b].h) ?? 'mobilya';
}

/**
 * Her alan bir ya da birkaç dikdörtgen. Tavan süsünün üstü alanın üstüne asılır; yüzey süsünün altı alanın altında
 * (tezgâh, y = 118) durur; duvar süsü sütunun içinde serbest.
 */
export const ALANLAR = {
  duvar: [{ x: 70, y: 10, w: 48, h: 100 }, { x: 212, y: 10, w: 48, h: 100 }],
  tavan: [{ x: 68, y: 1, w: 194, h: 40 }],
  yuzey: [{ x: 68, y: 70, w: 194, h: 48 }],
  zemin: [],
};

/** Pencerenin içi: müşteri ve uzattığı eşya görünsün diye örtülmez. */
export const PENCERE_ICI = { x: 121, y: 12, w: 88, h: 100, ad: 'pencere' };

/** Oyuncuya alanın adı ("Buraya konmaz: …"). */
export const ALAN_SOZU = { duvar: 'duvara konur', tavan: 'tavana asılır', yuzey: 'tezgâhın üstüne konur', zemin: 'yere konur' };
