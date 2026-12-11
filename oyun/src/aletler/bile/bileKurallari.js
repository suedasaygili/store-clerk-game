// Bile kuralları (Büyülü hançer): hançeri taşın üstünde sağa sola sürt. Açı farenin taştan yüksekliğinden gelir.
// 15°'den yatık: ağız taşa değmez (ceza yok, ileti). 15–30°: biler. 30°'den dik: biler ama kalıcı çentik (darbede bir kez).
// Her 200 px sürtme bir bölüm biler; 6 bölüm = bitti. Phaser kullanmaz; doğrudan test edilir.

export const BILE = { bant: { alt: 15, ust: 30 }, enDik: 50, olcek: 4, darbe: 200, bolum: 6 };

/** Taşın yüzeyinden yükseklik (px) → açı (derece, 0–50). */
export const aciHesapla = (yukseklik) => Math.min(BILE.enDik, Math.max(0, yukseklik / BILE.olcek));

export const darbeBitti = ({ yol }) => yol >= BILE.darbe;
export const bileBittiMi = ({ bilenen }) => bilenen >= BILE.bolum;

/** bile: { yol, bilenen, cizildi }; dx: yatay hareket (px); aci: derece → { bile, hasar, ileti } */
export function surt(bile, dx, aci) {
  if (bileBittiMi(bile)) return { bile, hasar: null, ileti: 'Ağız bilendi' };
  if (aci < BILE.bant.alt - 1e-9) return { bile, hasar: null, ileti: 'Fazla yatık, ağız taşa değmiyor' };
  let yeni = { ...bile, yol: bile.yol + Math.abs(dx) };
  let hasar = null;
  let ileti = null;
  if (aci > BILE.bant.ust + 1e-9 && !bile.cizildi) {
    hasar = { tur: 'centik' };
    ileti = 'Fazla dik tuttun, ağızda çentik açıldı';
    yeni.cizildi = true;
  }
  if (darbeBitti(yeni)) yeni = { yol: 0, bilenen: yeni.bilenen + 1, cizildi: false };
  return { bile: yeni, hasar, ileti };
}
