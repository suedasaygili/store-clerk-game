// İlk gün rehberi (Sueda 2026-12-11): yeni oyunda ilk müşteri Yaşlı Orin; yanında durup ilk tamiri birlikte yaptırır.
// Adım ayrıca saklanmaz, oyun durumundan hesaplanır (geri dönüş, ⌂ Tezgâh, yarıda bırakma kendiliğinden doğru çıkar).
// Ceza yok: rehber hiçbir tıklamayı kilitlemez. Phaser kullanmaz.
// Tasarım: docs/superpowers/specs/2026-12-11-ilk-gun-rehberi-design.md
import { MUSTERILER } from '../veri/esyalar.js';

/** Orin'in kristal küresi: rehber bu eşya üstünden yürür. */
export const REHBER_ESYASI = MUSTERILER[0].id;

/** Alet ekranlarında Orin'in sözü (kristal küre akışı). */
export const REHBER_SAHNE_SOZLERI = {
  Incele: 'Arkada da çatlak olabilir. Küreyi çevirip her yanına bak.',
  Sabitle: 'Çatlaklar çenelere gelmesin. Pedleri tak, sonra yavaşça sık.',
  Onar: 'Alevi çatlakta tut ama acele etme. Cam fazla ısınırsa yeniden çatlar.',
  Parlat: 'Az toz, hafif el. Fazla ovarsan cam çizilir.',
  Ayak: 'Ayakta da kılcal bir çatlak var. Tutkal kalemiyle üstünden geç.',
};

export const rehberAcikMi = (durum) => Boolean(durum?.dukkan?.rehber);

/** "Rehberi geç" ya da Orin'in küresi teslim edildi: rehber silinir. */
export function rehberiKapat(durum) {
  const { rehber, ...dukkan } = durum.dukkan;
  return { ...durum, dukkan };
}

const kureTepside = (durum) => durum.esya?.id === REHBER_ESYASI && durum.gelen?.alindi;

/**
 * Şu an Orin ne diyor, neresi yanıp sönüyor. -> { soz, hedef } | null
 * hedef: 'pencereEsya' | 'raf:<id>' | 'bakisDugmesi' | 'alet:<Sahne>' | 'hazir' | 'pencere' | null
 */
export function rehberAdimi(durum, { eldeki = false } = {}) {
  if (!rehberAcikMi(durum)) return null;
  const { dukkan, gelen, esya } = durum;
  const tezgahta = durum.bakis === 'tezgah';
  const yukari = { soz: 'Yukarı bak, pencereye.', hedef: 'bakisDugmesi' };
  if (kureTepside(durum)) {
    if (gelen.hazir) {
      if (eldeki) return tezgahta ? { soz: 'Şimdi yukarı bak, küreyi bana uzat.', hedef: 'bakisDugmesi' } : { soz: 'Ver bakalım. Bana tıkla.', hedef: 'pencere' };
      return tezgahta ? { soz: 'Oldu bu! Küreyi hazır tepsisinden al.', hedef: 'hazir' } : { soz: 'Küre hazır tepsisinde. Aşağı bak.', hedef: 'bakisDugmesi' };
    }
    if (!tezgahta) return { soz: 'Küre gelen tepsisinde. Aşağı bak, tezgâha.', hedef: 'bakisDugmesi' };
    if (gelen.basladi && gelen.sonSahne) return { soz: 'Kaldığın yerden sür. Parlayan alete tıkla.', hedef: `alet:${gelen.sonSahne}` };
    return { soz: 'Kristal işi soldaki köşede. Önce büyüteçle bak.', hedef: `alet:${esya.akis[1].sahne}` };
  }
  if (esya && gelen?.alindi) return { soz: 'Önce elindekini bitir, sonra küreme bakarız.', hedef: null };
  if (dukkan.pencere[0] === REHBER_ESYASI) {
    return tezgahta ? yukari : { soz: 'Hoş geldin, evlat. Küreme tıkla, rafa koy.', hedef: 'pencereEsya' };
  }
  if (dukkan.raf.includes(REHBER_ESYASI)) {
    return tezgahta ? yukari : { soz: 'Küre rafta. Ona tıkla, gelen tepsisine insin.', hedef: `raf:${REHBER_ESYASI}` };
  }
  return null;
}

/** Alet ekranında Orin'in sözü: rehber açık ve tepside Orin'in küresi varsa; yoksa null. */
export const rehberSahneSozu = (durum, sahne) => (rehberAcikMi(durum) && kureTepside(durum) ? REHBER_SAHNE_SOZLERI[sahne] ?? null : null);
