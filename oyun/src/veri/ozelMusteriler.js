// Özel müşteriler (müşteri tipleri 7. adım): adı ve hikâyesi olan, tekrar gelen müşteriler.
// Hepsi Claude'un önerisi (Sueda gece yokken); sabah Sueda bakar.

/** Yaşlı Orin: oyundaki ilk kristal kürenin sahibi; kürede gelecek müşteriyi görür. */
export const YASLI_ORIN = {
  id: 'yasli-orin',
  ad: 'Yaşlı Orin',
  musteri: { tip: 'insan-buyucu', varyant: 2 }, // Ak büyücü: beyaz sakal hazır; asasında küre (musteriCiz)
  esya: 'kristal-kure',
  ziyaretSayisi: 3,
  fisSozleri: [
    '"Ben Orin. Bu küre yüz yıldır benimle… Düşürdüm, artık geleceği bulanık gösteriyor."',
    '"Yine ben, evlat. Küre bu sefer kendi kendine çatladı… Bir uyarı mı acaba?"',
    '"Son kez geldim. Bu küreyi bir kez daha onar, sonra sana bir şey vereceğim."',
  ],
  kehanetSozu: (tipAdi) => `Kürede yakında gelecek birini görüyorum: bir ${tipAdi}.`,
  hatiraSozu: 'Bu yıldız haritası artık senin. Dükkânın hep aydınlık olsun.',
  hatira: 'yildiz-haritasi',
};

export const ORIN_MUSTERI = { ...YASLI_ORIN.musteri, ozel: YASLI_ORIN.id };

/** Bu dalgada Orin gelir mi? İlk dalga ve sonra iki dalgada bir, 3 ziyarete kadar. */
export const orinGelirMi = (hikaye) => !!hikaye && hikaye.orin < YASLI_ORIN.ziyaretSayisi && hikaye.dalga % 2 === 1;
