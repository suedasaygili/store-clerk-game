// Açılış ekranı (2026-12-17) saf kuralları: imza zaman çizelgesi, logodaki çatlak, menü. Phaser kullanmaz.

// İmza: ms cinsinden evre başlangıçları. Toplam ~3,6 sn (Sueda'nın beğendiği taslak: belir › çatla › dikil).
export const IMZA = { belir: 0, butun: 600, catla: 1300, dik: 2300, kaybol: 3300, bitis: 3700 };

/** Geçen süreye göre imzanın evresi: 'belir' | 'butun' | 'catlak' | 'dikili' | 'kaybol' | 'bitti'. */
export function imzaEvresi(ms) {
  if (ms >= IMZA.bitis) return 'bitti';
  if (ms >= IMZA.kaybol) return 'kaybol';
  if (ms >= IMZA.dik) return 'dikili';
  if (ms >= IMZA.catla) return 'catlak';
  if (ms >= IMZA.butun) return 'butun';
  return 'belir';
}

// Zikzağın kırılma noktaları: [yolun oranı, ortadan sapma (piksel)]
const TEPE = [[0, -1], [0.1, 2], [0.2, -2], [0.33, 1], [0.42, -3], [0.55, 2], [0.66, -1], [0.78, 3], [0.9, -2], [1, 1]];

/** Çatlak yolu: solX..sagX arasındaki her sütun için tek satır (y); dışında null. */
export function catlakYolu(solX, sagX, orta) {
  return (x) => {
    if (x < solX || x > sagX) return null;
    const f = sagX === solX ? 0 : (x - solX) / (sagX - solX);
    let i = 0;
    while (i < TEPE.length - 2 && TEPE[i + 1][0] < f) i++;
    const [f0, d0] = TEPE[i];
    const [f1, d1] = TEPE[i + 1];
    return orta + Math.round(d0 + ((d1 - d0) * (f - f0)) / (f1 - f0));
  };
}

const KAYMA = 2; // dikili evrede çatlağın üstü kaç piksel kalkar (aradaki boşluk amberle dolar)

/**
 * Logoyu çatlağa göre böler. maske: { w, h, dolu(x, y) } (yazının pikselleri), yol: catlakYolu(...).
 * -> { harf: [{x, y}], catlak: [{x, y, renk: 'catlak' | 'dikis' | 'dikisGolge'}] }
 */
export function logoyuBol(maske, yol, evre) {
  const kay = evre === 'dikili' || evre === 'kaybol' ? KAYMA : 0;
  const harf = [];
  for (let y = 0; y < maske.h; y++) {
    for (let x = 0; x < maske.w; x++) {
      if (!maske.dolu(x, y)) continue;
      const cy = yol(x);
      harf.push({ x, y: cy !== null && y < cy ? y - kay : y });
    }
  }
  const catlak = [];
  if (evre === 'belir' || evre === 'butun') return { harf, catlak };
  for (let x = 0; x < maske.w; x++) {
    const cy = yol(x);
    if (cy === null) continue;
    // Yalnız harfin içinden geçtiği yerde görünür (harflerin arasındaki boşlukta çizgi yok)
    if (![cy - 2, cy - 1, cy, cy + 1].some((yy) => maske.dolu(x, yy))) continue;
    if (kay) {
      for (let k = 0; k <= kay; k++) catlak.push({ x, y: cy - k, renk: 'dikis' });
      catlak.push({ x, y: cy + 1, renk: 'dikisGolge' });
    } else {
      catlak.push({ x, y: cy, renk: 'catlak' });
    }
  }
  return { harf, catlak };
}

// Menü. Devam et: kayıt sistemi henüz yok → kilitli; tıklanınca nedenini söyler (ceza yok, yönlendirme var).
export const MENU = [
  { id: 'yeni', ad: 'Yeni oyun' },
  { id: 'devam', ad: 'Devam et', kilitli: true, ileti: 'Henüz kayıtlı oyun yok. Kayıt yakında geliyor.' },
  { id: 'ayarlar', ad: 'Ayarlar' },
  { id: 'emek', ad: 'Emeği geçenler' },
];

/** Ok tuşlarıyla gezinme; uçlarda sarar. */
export function menudeGez(secili, yon) {
  const n = MENU.length;
  return (secili + (yon === 'asagi' ? 1 : -1) + n) % n;
}

/** Açılış yalnız düz adreste: kısayol (?ekran, ?dalga) ve e2e testleri (__acilisiAtla) doğrudan oyunu açar. */
export const acilisGosterilsinMi = ({ ekran, dalga, atla }) => !ekran && !dalga && !atla;

export const kureUstundeMi = (p, k) => Math.hypot(p.x - k.x, p.y - k.y) <= k.r;

/** Yayın iş akışı SURUM_YOK yerine commit kısaltmasını yazar; yerelde "deneme". */
export const surumYazisi = (surum) => (surum === 'SURUM_YOK' ? 'deneme' : surum);
