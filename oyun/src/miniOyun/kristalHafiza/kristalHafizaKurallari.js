// Mini oyun 3: Kristal hafıza — saf kurallar (2026-12-09). 12 ters kart, 6 renk çifti; 6 çatlak (hata) hakkı.
export const HAFIZA = { sutun: 4, satir: 3, w: 112, h: 140, ara: 24, hak: 6, berabereCift: 3 };
export const RENKLER = ['mor', 'mavi', 'yesil', 'kirmizi', 'altin', 'pembe'];

const GEN = HAFIZA.sutun * HAFIZA.w + (HAFIZA.sutun - 1) * HAFIZA.ara;
const YUK = HAFIZA.satir * HAFIZA.h + (HAFIZA.satir - 1) * HAFIZA.ara;
const X0 = Math.round((800 - GEN) / 2);
const Y0 = Math.round((560 - YUK) / 2);

/** i. kartın çalışma alanındaki dikdörtgeni. */
export function kartKutusu(i) {
  const s = i % HAFIZA.sutun; const r = Math.floor(i / HAFIZA.sutun);
  return { x: X0 + s * (HAFIZA.w + HAFIZA.ara), y: Y0 + r * (HAFIZA.h + HAFIZA.ara), w: HAFIZA.w, h: HAFIZA.h };
}

export function yeniMasa(rastgele = Math.random) {
  const k = RENKLER.flatMap((r) => [r, r]);
  for (let i = k.length - 1; i > 0; i--) { const j = Math.floor(rastgele() * (i + 1)); [k[i], k[j]] = [k[j], k[i]]; }
  return { kartlar: k, bulunan: Array(k.length).fill(false), secili: [], hata: 0 };
}

export const bulunanCift = (m) => m.bulunan.filter(Boolean).length / 2;
export const masaBittiMi = (m) => m.bulunan.every(Boolean) || m.hata >= HAFIZA.hak;

/** Açık bekleyen yanlış çifti kapatır. */
export const kapat = (m) => (m.secili.length ? { ...m, secili: [] } : m);

/** i. kartı çevirir. Eşse bulunur; değilse çatlak sayılır ve ikisi kapat()'a dek açık bekler. */
export function kartCevir(masa, i) {
  if (masaBittiMi(masa)) return masa;
  const m = masa.secili.length === 2 ? kapat(masa) : masa; // bekleyen yanlış çift önce kapanır
  if (m.bulunan[i] || m.secili.includes(i)) return masa;
  if (m.secili.length === 0) return { ...m, secili: [i] };
  const [a] = m.secili;
  if (m.kartlar[a] === m.kartlar[i]) {
    const bulunan = [...m.bulunan]; bulunan[a] = true; bulunan[i] = true;
    return { ...m, bulunan, secili: [] };
  }
  return { ...m, secili: [a, i], hata: m.hata + 1 };
}

export function masaSonucu(m) {
  if (!masaBittiMi(m)) return null;
  if (m.bulunan.every(Boolean)) return 'kazandi';
  return bulunanCift(m) >= HAFIZA.berabereCift ? 'berabere' : 'kaybetti';
}
