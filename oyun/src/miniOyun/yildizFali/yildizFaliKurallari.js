// Mini oyun 12: Yıldız falı — saf kurallar (2026-12-09). Gökte takımyıldızın yıldızları + 4 şaşırtmaca; çizgileri çiz.
// Yıldız sırası: önce takımyıldızınkiler (çizgiler bunlara bakar), sonra şaşırtmacalar. Koordinatlar çalışma alanında.
export const TAKIMYILDIZLAR = [
  { id: 'kedi', ad: 'Kedi',
    yildizlar: [{ x: 300, y: 160 }, { x: 390, y: 150 }, { x: 345, y: 230 }, { x: 370, y: 340 }, { x: 500, y: 300 }, { x: 300, y: 420 }],
    cizgiler: [[0, 2], [1, 2], [2, 3], [3, 4], [3, 5]],
    saskin: [{ x: 150, y: 120 }, { x: 640, y: 140 }, { x: 580, y: 450 }, { x: 160, y: 330 }] },
  { id: 'kazan', ad: 'Kazan',
    yildizlar: [{ x: 260, y: 250 }, { x: 440, y: 250 }, { x: 240, y: 370 }, { x: 460, y: 370 }, { x: 350, y: 440 }, { x: 350, y: 160 }],
    cizgiler: [[0, 1], [0, 2], [1, 3], [2, 4], [3, 4], [0, 5], [1, 5]],
    saskin: [{ x: 120, y: 200 }, { x: 660, y: 300 }, { x: 580, y: 110 }, { x: 150, y: 460 }] },
  { id: 'anahtar', ad: 'Anahtar',
    yildizlar: [{ x: 180, y: 280 }, { x: 260, y: 220 }, { x: 260, y: 340 }, { x: 340, y: 280 }, { x: 580, y: 280 }, { x: 580, y: 350 }],
    cizgiler: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [4, 5]],
    saskin: [{ x: 430, y: 140 }, { x: 700, y: 170 }, { x: 420, y: 440 }, { x: 120, y: 450 }] },
];

export const takimyildiz = (id) => TAKIMYILDIZLAR.find((t) => t.id === id);
export const gokYildizlari = (id) => { const t = takimyildiz(id); return [...t.yildizlar, ...t.saskin]; };

export const yeniOyun = (rastgele = Math.random) => ({ tak: TAKIMYILDIZLAR[Math.min(2, Math.floor(rastgele() * 3))].id, cizilen: [], secili: null, hal: 'ciz' });

const ayni = (c, a, b) => c[0] === Math.min(a, b) && c[1] === Math.max(a, b);

/** Yıldıza tıklama: seçili yoksa seçer; aynıysa bırakır; başkasıysa çizgi çeker ve oradan sürer. */
export function yildizSec(o, i) {
  if (o.hal !== 'ciz') return o;
  if (o.secili === null) return { ...o, secili: i };
  if (o.secili === i) return { ...o, secili: null };
  const a = o.secili;
  const cizilen = o.cizilen.some((c) => ayni(c, a, i)) ? o.cizilen : [...o.cizilen, [Math.min(a, i), Math.max(a, i)]];
  return { ...o, cizilen, secili: i };
}

export const geriAl = (o) => (o.hal === 'ciz' && o.cizilen.length ? { ...o, cizilen: o.cizilen.slice(0, -1), secili: null } : o);
export const tamam = (o) => (o.hal === 'ciz' ? { ...o, hal: 'bitti', secili: null } : o);

export function sayim(o) {
  const hedef = takimyildiz(o.tak).cizgiler;
  const dogru = o.cizilen.filter((c) => hedef.some((h) => ayni(h, c[0], c[1]))).length;
  return { dogru, yanlis: o.cizilen.length - dogru, toplam: hedef.length };
}

export function oyunSonucu(o) {
  if (o.hal !== 'bitti') return null;
  const { dogru, yanlis, toplam } = sayim(o);
  if (dogru === toplam && yanlis === 0) return 'kazandi';
  return dogru * 2 >= toplam ? 'berabere' : 'kaybetti';
}
