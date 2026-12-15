// Uzun yazıyı kutusuna sığdırır (İngilizce, 2026-12-15: çeviri Türkçeden uzun olabiliyor). Önce yazı tipini küçültür,
// en küçükte de sığmazsa iki satıra böler. Yazı her çağrıda en büyük boyundan yeniden ölçülür.
export function yaziyiSigdir(yazi, enGenis, { enBuyuk = 17, enKucuk = 13 } = {}) {
  yazi.setWordWrapWidth(null);
  for (let boy = enBuyuk; boy >= enKucuk; boy--) {
    yazi.setFontSize(boy);
    if (yazi.width <= enGenis) return yazi;
  }
  return yazi.setLineSpacing(-2).setWordWrapWidth(enGenis, true);
}
