// Taş yuvası kuralları (Büyülü yüzük): taşı yuvaya oturt, 4 tırnağı karşılıklı sırayla kapat (Sueda kartta seçti).
// Hazırlık eksikse (taş yuvada değil) tırnak kapanmaz, ileti yönlendirir; ikinci tırnak ilkine komşuysa taş eğri oturur
// (beceri hatası, kalıcı iz). Phaser kullanmaz; doğrudan test edilir.

/** Saat yönünde; karşılıklı olanlar iki ileride. */
export const TIRNAKLAR = ['Sol üst', 'Sağ üst', 'Sağ alt', 'Sol alt'];
export const karsisi = (i) => (i + 2) % 4;

/** tas: { yuvada, kapali: kapanma sırasıyla tırnak indeksleri } → { tas, hasar, ileti } */
export function tirnakKapat(tas, i) {
  if (!tas.yuvada) return { tas, hasar: null, ileti: 'Önce taşı yuvaya oturt' };
  if (tas.kapali.includes(i)) return { tas, hasar: null, ileti: null };
  const yeni = { ...tas, kapali: [...tas.kapali, i] };
  const egri = tas.kapali.length === 1 && i !== karsisi(tas.kapali[0]);
  if (egri) return { tas: yeni, hasar: { tur: 'egri' }, ileti: 'Taş eğri oturdu: tırnaklar karşılıklı kapatılmalıydı' };
  return { tas: yeni, hasar: null, ileti: null };
}

export const tasBittiMi = ({ yuvada, kapali }) => yuvada && kapali.length === TIRNAKLAR.length;
export const tasAlinabilirMi = ({ kapali }) => kapali.length === 0;
