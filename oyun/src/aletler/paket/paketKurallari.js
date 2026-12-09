// Hediye paketi (yeni alet, 2026-12-09; Sueda kartta seçti). Phaser kullanmaz; doğrudan test edilir.
// Hazır eşya kutuya konur, kurdele yatay ve dikey çekilir, ortaya fiyonk bağlanır. İsteğe bağlı: paketsiz teslim aynen,
// yarım paket sayılmaz (ceza yok), paketli teslimde müşteri bahşiş verir.

/** bahsis: paketli teslimde müşterinin fazladan verdiği sikke. */
export const PAKET = { bahsis: 4 };

/** Teslimde bahşiş: eşya paketliyse PAKET.bahsis, değilse 0. */
export const teslimBahsisi = (durum) => (durum.esya && durum.gelen?.paket ? PAKET.bahsis : 0);
