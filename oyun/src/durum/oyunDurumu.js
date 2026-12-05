// Ekranlar arasında taşınan tek durum nesnesi. Hiçbir fonksiyon eski durumu değiştirmez.

export function yeniOyunDurumu(esya) {
  return { esya, adim: 2, bulunanlar: [] };
}

export function adimaGec(durum, adim) {
  return { ...durum, adim };
}
