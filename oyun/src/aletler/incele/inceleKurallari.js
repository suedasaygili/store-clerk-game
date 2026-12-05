// İncele (büyüteç) kuralları. Phaser kullanmaz; bu yüzden doğrudan test edilebilir.
// Kusur: { id, ad, x, y, r } — x ve y çalışma alanına göre (sol üst köşe 0,0).

/** Nokta dikdörtgen alanın içinde mi? Kenarlar dahil. */
export function alanIcindeMi(nokta, alan) {
  return nokta.x >= alan.x && nokta.x <= alan.x + alan.w
    && nokta.y >= alan.y && nokta.y <= alan.y + alan.h;
}

/** a'dan b'ye giden doğru parçası kusurun dairesine değiyor mu? */
export function parcaKusurdanGeciyorMu(a, b, kusur) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const uzunlukKare = dx * dx + dy * dy;
  // Parça üzerinde kusur merkezine en yakın noktayı bul (t: 0 = a, 1 = b).
  let t = 0;
  if (uzunlukKare > 0) {
    t = ((kusur.x - a.x) * dx + (kusur.y - a.y) * dy) / uzunlukKare;
    t = Math.max(0, Math.min(1, t));
  }
  const enYakinX = a.x + t * dx;
  const enYakinY = a.y + t * dy;
  return Math.hypot(kusur.x - enYakinX, kusur.y - enYakinY) <= kusur.r;
}

/**
 * Mercek önceki konumdan şimdiki konuma geçti; yolda değdiği kusurları bul.
 * Verilen diziyi değiştirmez, yeni dizi döner.
 */
export function mercegiUygula(bulunanlar, kusurlar, onceki, simdiki) {
  const baslangic = onceki ?? simdiki;
  const yeniler = kusurlar.filter(
    (k) => !bulunanlar.includes(k.id) && parcaKusurdanGeciyorMu(baslangic, simdiki, k),
  );
  return { bulunanlar: [...bulunanlar, ...yeniler.map((k) => k.id)], yeniler };
}

/** Bütün kusurlar bulundu mu? */
export function bittiMi(bulunanlar, kusurlar) {
  return kusurlar.every((k) => bulunanlar.includes(k.id));
}
