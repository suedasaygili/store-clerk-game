// Çekiç kuralları (Büyülü kalkan): basılı tut, güç dolsun, yeşil bantta bırak; göçüğün kenarındaki noktaları düzelt.
// Hafif vuruş düzeltmez (ceza yok, ileti); sert vuruş düzeltir ama kalıcı çekiç izi bırakır (beceri hatası).
// Phaser kullanmaz; doğrudan test edilir.

export const CEKIC = { dolma: 1, bant: { alt: 0.45, ust: 0.7 } };
export const NOKTA_SAYISI = 6;

/** Basılı tutma süresinden güç (0–1). */
export const gucHesapla = (saniye) => Math.min(1, Math.max(0, saniye / CEKIC.dolma));

/** cekic: { duzelenler: nokta indeksleri } → { cekic, hasar, ileti } */
export function vur(cekic, i, guc) {
  if (cekic.duzelenler.includes(i)) return { cekic, hasar: null, ileti: 'Bu nokta düzeldi, başka noktaya vur' };
  if (guc < CEKIC.bant.alt - 1e-9) return { cekic, hasar: null, ileti: 'Hafif kaldı: biraz daha uzun tut' };
  const yeni = { ...cekic, duzelenler: [...cekic.duzelenler, i] };
  if (guc > CEKIC.bant.ust + 1e-9) return { cekic: yeni, hasar: { tur: 'cekic-izi' }, ileti: 'Çok sert: göçük düzeldi ama çekiç izi kaldı' };
  return { cekic: yeni, hasar: null, ileti: null };
}

/** Eşyanın vuruş noktası sayısı: yeni eşyalar göçüklerini `esya.cekic.gocukler`'de verir
 *  (göçük/delik: `nokta` kadar, çatlak: parça sayısı); yoksa kalkanın 6 noktası. */
export const cekicNoktaSayisi = (esya) => (esya?.cekic?.gocukler
  ? esya.cekic.gocukler.reduce((t, g) => t + (g.tur === 'catlak' ? g.yol.length - 1 : g.nokta), 0)
  : NOKTA_SAYISI);

export const cekicBittiMi = ({ duzelenler }, sayi = NOKTA_SAYISI) => duzelenler.length === sayi;
