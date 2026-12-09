// Mini oyun 2: Kazı kazan parşömen — saf kurallar (2026-12-09).
// Kart: 9 kutunun sembolleri + her kutunun alt×alt örtü hücresi (true = tozlu).
export const KAZI = { sutun: 3, satir: 3, hucre: 120, ara: 28, alt: 6, yaricap: 22, acilma: 0.7, kazanmaOrani: 1 / 3 };
export const SEMBOLLER = ['run', 'kristal', 'sikke', 'iksir', 'yildiz', 'ay'];

const GENISLIK = KAZI.sutun * KAZI.hucre + (KAZI.sutun - 1) * KAZI.ara;
const YUKSEKLIK = KAZI.satir * KAZI.hucre + (KAZI.satir - 1) * KAZI.ara;
const X0 = Math.round((800 - GENISLIK) / 2);
const Y0 = Math.round((560 - YUKSEKLIK) / 2);

export function kutuKutusu(i) {
  const s = i % KAZI.sutun; const r = Math.floor(i / KAZI.sutun);
  return { x: X0 + s * (KAZI.hucre + KAZI.ara), y: Y0 + r * (KAZI.hucre + KAZI.ara), w: KAZI.hucre, h: KAZI.hucre };
}

function karistir(dizi, rastgele) {
  const d = [...dizi];
  for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(rastgele() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}

export function yeniKart(rastgele = Math.random) {
  let semboller;
  if (rastgele() < KAZI.kazanmaOrani) {
    const kazanan = SEMBOLLER[Math.floor(rastgele() * SEMBOLLER.length)];
    const digerleri = karistir(SEMBOLLER.filter((s) => s !== kazanan).flatMap((s) => [s, s]), rastgele).slice(0, 6);
    semboller = karistir([kazanan, kazanan, kazanan, ...digerleri], rastgele);
  } else {
    semboller = karistir(SEMBOLLER.flatMap((s) => [s, s]), rastgele).slice(0, 9);
  }
  return { semboller, ortu: Array.from({ length: 9 }, () => Array(KAZI.alt * KAZI.alt).fill(true)) };
}

function noktaParcaUzakligi(p, a, b) {
  const dx = b.x - a.x; const dy = b.y - a.y; const l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

// a→b sürüşünün yarıçapı içindeki tozlu alt hücreleri siler; yeni kart döner.
export function kazi(kart, a, b) {
  const boy = KAZI.hucre / KAZI.alt;
  const ortu = kart.ortu.map((o, i) => {
    const k = kutuKutusu(i);
    let degisti = false;
    const yeni = o.map((tozlu, j) => {
      if (!tozlu) return false;
      const m = { x: k.x + (j % KAZI.alt + 0.5) * boy, y: k.y + (Math.floor(j / KAZI.alt) + 0.5) * boy };
      if (noktaParcaUzakligi(m, a, b) <= KAZI.yaricap) { degisti = true; return false; }
      return true;
    });
    return degisti ? yeni : o;
  });
  return { ...kart, ortu };
}

export const acikOrani = (kart, i) => kart.ortu[i].filter((v) => !v).length / kart.ortu[i].length;
export const acikMi = (kart, i) => acikOrani(kart, i) >= KAZI.acilma;
export const hepsiniAc = (kart) => ({ ...kart, ortu: kart.ortu.map((o) => o.map(() => false)) });
export const kartBittiMi = (kart) => kart.ortu.every((_, i) => acikMi(kart, i));
export function ucluVarMi(kart) {
  const say = {};
  for (const s of kart.semboller) say[s] = (say[s] ?? 0) + 1;
  return Object.values(say).some((v) => v >= 3);
}
export const kartSonucu = (kart) => (kartBittiMi(kart) ? (ucluVarMi(kart) ? 'kazandi' : 'kaybetti') : null);
