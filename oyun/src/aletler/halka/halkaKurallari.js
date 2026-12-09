// Halka hizala kuralları (Büyülü pusula): halkayı sürükleyip çevir, işaret kuzey çentiğine ±6° yakınken bırak → tık, kilit.
// Önce dış halka (iç halka ondan önce dönmez: ceza yok, ileti). Çok hızlı çevirmek kasayı çizer (beceri hatası, kalıcı).
// Phaser kullanmaz; doğrudan test edilir. Açılar derece, 0 = kuzey (çentik), saat yönünde artar.

export const HALKA = { tolerans: 6, hizSiniri: 540, sayi: 2, baslangic: [130, -100] };

/** a'nın b'ye göre en kısa farkı, (-180, 180]. */
export function farkAci(a, b) {
  const f = (((a - b) % 360) + 360) % 360;
  return f > 180 ? f - 360 : f;
}

export const hizaliMi = (aci) => Math.abs(farkAci(aci, 0)) <= HALKA.tolerans + 1e-9;

const sirasiGeldiMi = (halka, i) => i === 0 || halka.kilitli.includes(i - 1);

/** i. halkayı `aci`ya çevir; hiz: derece/saniye; hasarlar: şimdiye kadarki kalıcı izler → { halka, hasar, ileti } */
export function dondur(halka, i, aci, hiz, hasarlar) {
  if (halka.kilitli.includes(i)) return { halka, hasar: null, ileti: 'Bu halka yerine oturdu' };
  if (!sirasiGeldiMi(halka, i)) return { halka, hasar: null, ileti: 'Önce dış halkayı hizala' };
  const acilar = halka.acilar.map((a, k) => (k === i ? aci : a));
  const yeni = { ...halka, acilar };
  const ciziliMi = hasarlar.some((h) => h.tur === 'kasa-cizik' && h.halka === i);
  if (hiz > HALKA.hizSiniri && !ciziliMi) {
    return { halka: yeni, hasar: { tur: 'kasa-cizik', halka: i }, ileti: 'Çok hızlı çevirdin: halka kasayı çizdi' };
  }
  return { halka: yeni, hasar: null, ileti: null };
}

/** Halka bırakıldı: işaret çentiğe yakınsa yerine oturur (açı 0, kilitli). → { halka, ileti } */
export function birak(halka, i) {
  if (halka.kilitli.includes(i)) return { halka, ileti: null };
  if (!sirasiGeldiMi(halka, i)) return { halka, ileti: 'Önce dış halkayı hizala' };
  if (!hizaliMi(halka.acilar[i])) return { halka, ileti: 'Biraz daha: işaret çentiğe gelmeli' };
  return {
    halka: { acilar: halka.acilar.map((a, k) => (k === i ? 0 : a)), kilitli: [...halka.kilitli, i] },
    ileti: null,
  };
}

export const halkaBittiMi = ({ kilitli }, sayi = HALKA.sayi) => kilitli.length === sayi;

// Yeni eşyalar halkalarını `esya.halka.halkalar`'da verir ({ ad, cx, cy, ic, dis, baslangic, hedef, … });
// açılar halkanın kendi çentiğine göredir (0 = çentikte), bu yüzden kurallar aynı kalır.
/** Eşyanın halka sayısı (yoksa pusulanın 2 halkası). */
export const halkaSayisi = (esya) => esya?.halka?.halkalar?.length ?? HALKA.sayi;
/** Eşyanın başlangıç açıları (yoksa pusulanınkiler). */
export const halkaBaslangici = (esya) => esya?.halka?.halkalar?.map((h) => h.baslangic) ?? [...HALKA.baslangic];
