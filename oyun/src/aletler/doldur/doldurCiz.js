// Doldur ekranının aletleri, piksel sanat: huni (metal, sivri ağızlı) ve iksir kabı (bakır, sol tarafında ağız).
// Her biri küçük ayrı doku; fareyle taşınır ve döner. Sanat pikseli 4 px (kureCiz.PIKSEL).
import { PIKSEL } from '../incele/kureCiz.js';

const KONTUR = '#1b1020';
const METAL = { acik: '#e0e6f0', ana: '#9aa4b8', koyu: '#5a6078' };
const BAKIR = { acik: '#e09a5a', ana: '#b8703c', koyu: '#7a4426' };
export const IKSIR_RENGI = '#c83a4a';

const nokta = (c, renk, x, y, w = 1, h = 1) => { c.fillStyle = renk; c.fillRect(x, y, w, h); };

function doku(sahne, anahtar, w, h, ciz) {
  if (sahne.textures.exists(anahtar)) sahne.textures.remove(anahtar);
  const t = sahne.textures.createCanvas(anahtar, w, h);
  ciz(t.context);
  t.refresh();
  return anahtar;
}

/** Huni: 20×16 sanat pikseli. Üstte geniş ağız, aşağı daralan gövde, ince boru. */
export const HUNI = { w: 20, h: 16 };
function huniyiCiz(c) {
  for (let y = 0; y < 10; y++) {
    const yari = Math.round(10 - y * 0.85);
    const sol = 10 - yari;
    nokta(c, KONTUR, sol, y, 2 * yari, 1);
    if (y === 0) continue;
    nokta(c, METAL.ana, sol + 1, y, 2 * yari - 2, 1);
    nokta(c, METAL.acik, sol + 1, y, 2, 1);
    nokta(c, METAL.koyu, sol + 2 * yari - 3, y, 2, 1);
  }
  nokta(c, '#3a3450', 3, 1, 14, 1); // ağzın içi (koyu)
  for (let y = 10; y < HUNI.h; y++) {
    nokta(c, KONTUR, 8, y, 4, 1);
    nokta(c, METAL.ana, 9, y, 2, 1);
  }
}

/** İksir kabı: 24×20 sanat pikseli. Bakır gövde, sağda kulp, solda döküm ağzı, üstte kırmızı iksir. */
export const KAP = { w: 24, h: 20 };
function kabiCiz(c) {
  // Kulp
  nokta(c, KONTUR, 19, 7, 4, 8);
  nokta(c, BAKIR.koyu, 20, 8, 2, 6);
  c.clearRect(21, 9, 1, 4); // kulbun deliği
  // Gövde
  for (let y = 4; y < KAP.h; y++) {
    const yari = y < 6 ? 8 : y > 16 ? 8 - (y - 16) : 9;
    const sol = 11 - yari;
    nokta(c, KONTUR, sol - 1, y, 2 * yari + 2, 1);
    nokta(c, BAKIR.ana, sol, y, 2 * yari, 1);
    nokta(c, BAKIR.acik, sol, y, 2, 1);
    nokta(c, BAKIR.koyu, sol + 2 * yari - 3, y, 3, 1);
  }
  nokta(c, KONTUR, 2, KAP.h - 1, 18, 1);
  // Ağız kenarı ve iksir
  nokta(c, KONTUR, 2, 3, 18, 1);
  nokta(c, IKSIR_RENGI, 4, 4, 14, 2);
  nokta(c, '#f28c8c', 5, 4, 4, 1);
  // Döküm ağzı (solda)
  nokta(c, KONTUR, 0, 3, 3, 3);
  nokta(c, BAKIR.acik, 1, 4, 2, 1);
  // Bant
  nokta(c, BAKIR.koyu, 2, 10, 18, 1);
}

/**
 * Huni ve kap görüntülerini kurar. Konumlar oyun koordinatında (görüntünün ortası).
 * @returns {{ huni, kap, dere(g, a, b) }}  huni/kap Phaser görüntüleri (ölçek 4), dere: dökülen iksirin çizgisi
 */
export function doldurAletleri(sahne) {
  const huni = sahne.add.image(0, 0, doku(sahne, 'doldur-huni', HUNI.w, HUNI.h, huniyiCiz)).setScale(PIKSEL).setDepth(3);
  const kap = sahne.add.image(0, 0, doku(sahne, 'doldur-kap', KAP.w, KAP.h, kabiCiz)).setScale(PIKSEL).setDepth(3);
  const dere = sahne.add.graphics().setDepth(2);
  // Takılı huninin boyun camının ardından görünen borusu (yarı saydam); huni dışarıda yalnız koni olarak kalır
  const boru = sahne.add.graphics().setDepth(2).setVisible(false);
  boru.fillStyle(0x1b1020, 0.5).fillRect(-2 * PIKSEL, 0, 4 * PIKSEL, 6 * PIKSEL);
  boru.fillStyle(0x9aa4b8, 0.55).fillRect(-PIKSEL, 0, 2 * PIKSEL, 6 * PIKSEL);
  return {
    huni,
    kap,
    boru,
    /** a → b arasında 3 sanat pikseli kalınlığında kırmızı akış; a null ise siler. */
    dereCiz(a, b) {
      dere.clear();
      if (!a) return;
      dere.fillStyle(0xc83a4a);
      const adim = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / PIKSEL));
      for (let i = 0; i <= adim; i++) {
        const x = Math.round((a.x + ((b.x - a.x) * i) / adim) / PIKSEL) * PIKSEL;
        const y = Math.round((a.y + ((b.y - a.y) * i) / adim) / PIKSEL) * PIKSEL;
        dere.fillRect(x - PIKSEL, y, PIKSEL * 2, PIKSEL);
      }
    },
  };
}

/** Taşmanın izi: şişenin sağ dış kenarından süzülen koyu damlalar ve dipte keçeye yayılmış gölcük (oyun koordinatında). */
export function lekeCiz(sahne, merkez, r) {
  const g = sahne.add.graphics().setDepth(2);
  const p = PIKSEL;
  const hiza = (v) => Math.round(v / p) * p;
  // Damlalar: camın sağ kenarı boyunca, dış çizginin hemen üstünde
  for (let a = -60; a <= 60; a += 12) {
    const rad = (a * Math.PI) / 180;
    const x = hiza(merkez.x + (r + 2) * Math.cos(rad));
    const y = hiza(merkez.y + (r + 2) * Math.sin(rad));
    g.fillStyle(0xde5560).fillRect(x, y, p, 2 * p);
    g.fillStyle(0x5a1428).fillRect(x, y + 2 * p, p, p);
  }
  // Gölcük: dipte, keçenin üstünde, koyu kenarlı
  const gx = hiza(merkez.x + r * 0.2);
  const gy = hiza(merkez.y + r - 2 * p);
  g.fillStyle(0x5a1428).fillRect(gx - 2 * p, gy, 30 * p, 3 * p);
  g.fillStyle(0xb8323f).fillRect(gx - p, gy + p, 28 * p, p);
  g.fillStyle(0xf28c8c).fillRect(gx + 2 * p, gy + p, 3 * p, p);
  return g;
}
