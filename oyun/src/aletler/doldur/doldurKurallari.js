// Doldur (huni + iksir kabı) kuralları. Phaser kullanmaz; doğrudan test edilir.
// seviye: şişe gövdesinin dolu oranı (0 boş, 1 ağzına kadar). Kap basılıyken ve huni takılıyken iksir akar.

export const DOLDUR = {
  hiz: 0.2, // saniyede seviye artışı
  bant: { alt: 0.8, ust: 0.9 }, // hedef (yeşil) bant, sınırlar dahil
  tasmaSonrasi: 0.88, // taşınca fazlası dökülür, seviye bandın içine iner
};

/** Bir karelik döküş. → { seviye, tasti }. Taşma beceri hatasıdır (hasar), seviye bandın içine iner. */
export function dok(seviye, { akiyor, huni }, dtSaniye) {
  if (!akiyor || !huni) return { seviye, tasti: false };
  const yeni = seviye + DOLDUR.hiz * dtSaniye;
  if (yeni >= 1) return { seviye: DOLDUR.tasmaSonrasi, tasti: true };
  return { seviye: yeni, tasti: false };
}

export const bantta = (seviye) => seviye >= DOLDUR.bant.alt - 1e-9 && seviye <= DOLDUR.bant.ust + 1e-9;

export const doldurBittiMi = ({ seviye, huni }) => huni && bantta(seviye);

/**
 * Kap bırakıldı. Seviye bandın üstündeyse (taşma sınırına gelmese de) fazlası tıpa takılırken taşar:
 * beceri hatası, kalıcı iz; seviye bandın içine iner. Böylece bandın üstünde çıkışsız kalınmaz (Sueda: %91'de takıldı).
 */
export function birakinca(seviye) {
  if (seviye > DOLDUR.bant.ust + 1e-9) return { seviye: DOLDUR.tasmaSonrasi, tasti: true };
  return { seviye, tasti: false };
}
