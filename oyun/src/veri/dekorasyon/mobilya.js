// D · Mobilya ve büyük parçalar (dekorasyon; Sueda 2026-12-07). Yalnız veri: çizim taslağı
// docs/dekorasyon/mobilya_cizim.py, tasarım docs/superpowers/specs/2026-12-07-mobilya-susleri-design.md.
// Satır biçimi dekorasyon sözleşmesindeki SUSLER satırı { id, ad, fiyat, yer } + boy, kategori, w, h, tema?.
// Ölçüler sanat pikseli (dış çizgi dahil). Fiyat Katalog birleşiminde (PR 15) belirlenecek. Çizim: mobilyaCiz.js (üretilir).

/** Ortak kurallardaki boy sınıfları (en çok; kısa kenar × uzun kenar). */
export const BOY_SINIRI = {
  kucuk: { w: 12, h: 12 },
  orta: { w: 16, h: 24 },
  buyuk: { w: 24, h: 32 },
  mobilya: { w: 40, h: 48 },
};

/** Oyuncunun süs dizebileceği yerler. Zemin bugün görünmez; dükkân büyüyünce açılır. */
export const YERLER = ['duvar', 'tavan', 'yuzey', 'zemin'];

export const MOBILYA = [
  { id: 'kabak-koltuk', ad: 'Kabak koltuk', kategori: 'D', fiyat: null, boy: 'mobilya', w: 29, h: 28, yer: ['zemin'], tema: 'cadilar' },
  { id: 'kedi-koltuk', ad: 'Kara kedi koltuk', kategori: 'D', fiyat: null, boy: 'mobilya', w: 34, h: 28, yer: ['zemin'] },
  { id: 'hediye-koltuk', ad: 'Hediye koltuk', kategori: 'D', fiyat: null, boy: 'mobilya', w: 29, h: 28, yer: ['zemin'], tema: 'kis' },
  // Duvar rafı duvarda yeni bir yüzey açar: üstüne küçük süs dizilir (tahtanın üst çizgisi, x 1..26).
  { id: 'duvar-rafi', ad: 'Duvar rafı', kategori: 'D', fiyat: null, boy: 'buyuk', w: 28, h: 11, yer: ['duvar'], yuzeyAcar: { x: 1, w: 26 } },
  { id: 'iksir-dolabi', ad: 'İksir dolabı', kategori: 'D', fiyat: null, boy: 'mobilya', w: 38, h: 46, yer: ['zemin'] },
  { id: 'hazine-sandigi', ad: 'Hazine sandığı', kategori: 'D', fiyat: null, boy: 'buyuk', w: 27, h: 24, yer: ['zemin'] },
  { id: 'tasinma-kutusu', ad: 'Taşınma kutusu', kategori: 'D', fiyat: null, boy: 'buyuk', w: 26, h: 21, yer: ['zemin'] },
  // Cadılar Bayramı koltukları (Sueda'nın referansı, 2026-12-09); balkabağı ve kara kedi zaten yukarıda.
  { id: 'seytan-koltuk', ad: 'Şeytan koltuk', kategori: 'D', fiyat: null, boy: 'mobilya', w: 31, h: 28, yer: ['zemin'], tema: 'cadilar' },
  { id: 'hayalet-koltuk', ad: 'Hayalet koltuk', kategori: 'D', fiyat: null, boy: 'mobilya', w: 29, h: 28, yer: ['zemin'], tema: 'cadilar' },
  { id: 'frankenstein-koltuk', ad: 'Frankenstein koltuk', kategori: 'D', fiyat: null, boy: 'mobilya', w: 31, h: 27, yer: ['zemin'], tema: 'cadilar' },
  { id: 'goz-koltuk', ad: 'Göz koltuk', kategori: 'D', fiyat: null, boy: 'mobilya', w: 29, h: 28, yer: ['zemin'], tema: 'cadilar' },
];
