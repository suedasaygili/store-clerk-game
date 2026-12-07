// Sabitle (kıskaç) kuralları. Phaser kullanmaz; doğrudan test edilir.
// Çeneler kürenin sağını (90°) ve solunu (270°) tutar. Bir kusurun boylamı + kürenin açısı
// bir çeneye 20°'den (dahil) yakınsa kusur o çenenin altındadır (Sueda: "çeneler çatlağa basmasın").

export const CENE_ACILARI = [90, 270];
export const CENE_PAYI = 20;
export const BASLANGIC_ACISI = 95; // büyük çatlak (−5°) + 95° = 90° → ekran bir çatlak çenenin altındayken açılır
export const KOL_BOYU = 200; // kolu 200 px aşağı çekmek = tam güç
export const YESIL = { alt: 0.38, ust: 0.64 };

/** İki açı arasındaki en kısa yay (0–180). */
export function aciFarki(a, b) {
  const fark = (((a - b) % 360) + 360) % 360;
  return Math.min(fark, 360 - fark);
}

/** Çenelerin altında kalan kusurların id'leri. Yalnızca küre üstündekiler (boylamı olanlar) sayılır. */
export function ceneAltindakiler(kusurlar, aci) {
  return kusurlar
    .filter((k) => k.boylam !== undefined)
    .filter((k) => CENE_ACILARI.some((c) => aciFarki(k.boylam + aci, c) <= CENE_PAYI))
    .map((k) => k.id);
}

export function guvenliMi(kusurlar, aci) {
  return ceneAltindakiler(kusurlar, aci).length === 0;
}

/** Kolu aşağı çekme miktarından sıkma gücü (0–1). */
export function kolGucu(cekilenPiksel) {
  return Math.max(0, Math.min(1, cekilenPiksel / KOL_BOYU));
}

export function sikmaSonucu(guc) {
  if (guc < YESIL.alt) return 'gevsek';
  if (guc > YESIL.ust) return 'fazla';
  return 'dogru';
}

/** Kol şu an çekilebilir mi; değilse oyuncuya gösterilecek neden. */
export function kolCekilebilirMi({ guvenli, pedler, sikildi }) {
  if (sikildi) return { olur: false, neden: 'Küre zaten sıkıldı' };
  if (!guvenli) return { olur: false, neden: 'Önce kusurları çenelerden uzaklaştır' };
  if (!pedler) return { olur: false, neden: 'Önce yumuşak pedleri tak' };
  return { olur: true, neden: null };
}

export function bittiMi({ guvenli, pedler, sikildi }) {
  return guvenli && pedler && sikildi;
}

/** Fazla sıkmanın kalıcı izi: her 'catlak-buyudu' sikincaBuyur bayraklı çatlağı (kürede büyük çatlak) %25 uzatır (en çok 2 katı). Yeni nesneler döner. */
export function buyumusKusurlar(kusurlar, hasarlar) {
  const kac = hasarlar.filter((h) => h === 'catlak-buyudu').length;
  const kat = Math.min(2, 1 + 0.25 * kac);
  return kusurlar.map((k) => (k.sikincaBuyur ? { ...k, r: k.r * kat } : { ...k }));
}
