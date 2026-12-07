// Çekiç ekranının çizimleri, piksel sanat (4×): keçe, örs, yuvarlak gümüş kalkan (altın kenar, ortada rün),
// ortada koyu göçük, kenarında 6 vuruş noktası; masada çekiç. Düzelen nokta göçükten silinir. Yarı saydam renk yok.
import { PIKSEL } from '../incele/kureCiz.js';
import { bayer } from '../incele/pikselSanat.js';
import { NOKTA_SAYISI } from './cekicKurallari.js';

const R = {
  kece: '#2e5238', keceKoyu: '#294a32', kontur: '#1b1020',
  ors: '#4a4460', orsAcik: '#6e6684', orsKoyu: '#2e2a40',
  gumusAcik: '#e6ecf4', gumus: '#b8c2d0', gumusKoyu: '#7a8498', kenar: '#e0a83a', kenarKoyu: '#9a6a1c',
  gocuk: '#4a5268', gocukKoyu: '#2e3446', nokta: '#ffe066', duzeldi: '#7fe8a0', iz: '#3a3a4a',
  sap: '#7a4e2c', sapAcik: '#a0683a', demir: '#5a6078', demirAcik: '#9aa4b8',
};
const nokta = (c, renk, x, y, w = 1, h = 1) => { c.fillStyle = renk; c.fillRect(x, y, w, h); };

export const KALKAN = { cx: 100, cy: 62, r: 44, gocuk: 15 };
/** i. vuruş noktası (sanat pikseli): göçüğün kenarında, saat 12'den saat yönünde. */
export function noktaYeri(i) {
  const a = -Math.PI / 2 + (i / NOKTA_SAYISI) * Math.PI * 2;
  return { x: Math.round(KALKAN.cx + Math.cos(a) * (KALKAN.gocuk + 3)), y: Math.round(KALKAN.cy + Math.sin(a) * (KALKAN.gocuk + 3)) };
}
export const CEKIC_BOY = { w: 22, h: 10 };

function tuval(sahne, anahtar, w, h) {
  if (sahne.textures.exists(anahtar)) sahne.textures.remove(anahtar);
  return sahne.textures.createCanvas(anahtar, w, h);
}

function zeminiBoya(c, w, h) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) nokta(c, bayer(x, y) < 0.18 ? R.keceKoyu : R.kece, x, y);
  // Örs: kalkanın altında
  nokta(c, R.kontur, 60, 100, 80, 14); nokta(c, R.ors, 61, 101, 78, 12); nokta(c, R.orsAcik, 61, 101, 78, 1);
  nokta(c, R.kontur, 80, 113, 40, 16); nokta(c, R.orsKoyu, 81, 114, 38, 14);
  nokta(c, R.kontur, 70, 128, 60, 6); nokta(c, R.ors, 71, 129, 58, 4);
}

/** Kalkan; duzelenler: düzelen noktalar (göçük o yönde küçülür); izler: çekiç izi sayısı. */
function kalkaniBoya(c, duzelenler, izler) {
  const { cx, cy, r, gocuk } = KALKAN;
  for (let y = cy - r - 1; y <= cy + r + 1; y++) {
    for (let x = cx - r - 1; x <= cx + r + 1; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const u = Math.hypot(dx, dy);
      if (u > r + 1) continue;
      let renk;
      if (u > r) renk = R.kontur;
      else if (u > r - 4) renk = dx + dy < 0 ? R.kenar : R.kenarKoyu;
      else if (u > r - 5) renk = R.kontur;
      else {
        const isik = (-dx - dy) / (r * 1.4);
        renk = isik > 0.35 ? R.gumusAcik : isik < -0.3 ? R.gumusKoyu : R.gumus;
      }
      nokta(c, renk, x, y);
    }
  }
  // Göçük: her nokta yönünde bir dilim; düzelen dilim kalkanın rengine döner
  for (let y = cy - gocuk; y <= cy + gocuk; y++) {
    for (let x = cx - gocuk; x <= cx + gocuk; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const u = Math.hypot(dx, dy);
      if (u > gocuk) continue;
      const aci = (Math.atan2(dy, dx) + Math.PI / 2 + Math.PI * 4 + Math.PI / NOKTA_SAYISI) % (Math.PI * 2);
      const dilim = Math.floor((aci / (Math.PI * 2)) * NOKTA_SAYISI);
      if (duzelenler.includes(dilim) && u > 4) continue;
      // İçbükey: sol üst iç duvar gölgede, sağ alt iç duvar ışık alır; dip en koyu
      nokta(c, u < 5 ? R.gocukKoyu : dx + dy > gocuk * 0.7 ? R.gumusKoyu : dx + dy < -gocuk * 0.5 ? R.gocukKoyu : R.gocuk, x, y);
    }
  }
  if (duzelenler.length === NOKTA_SAYISI) { // tamamen düzeldi: ortada küçük rün
    nokta(c, R.kenar, cx - 1, cy - 4, 2, 8); nokta(c, R.kenar, cx - 4, cy - 1, 8, 2);
  }
  for (let k = 0; k < izler; k++) { // çekiç izleri: küçük koyu yuvarlak çukurlar
    const { x, y } = noktaYeri((k * 2 + 1) % NOKTA_SAYISI);
    nokta(c, R.iz, x + 4, y - 3, 3, 2); nokta(c, R.kontur, x + 4, y - 1, 3, 1);
  }
}

function cekiciBoya(c) {
  nokta(c, R.kontur, 0, 0, 9, 10); nokta(c, R.demir, 1, 1, 7, 8); nokta(c, R.demirAcik, 1, 1, 7, 2); // baş
  nokta(c, R.kontur, 8, 3, 14, 4); nokta(c, R.sap, 9, 4, 12, 2); nokta(c, R.sapAcik, 9, 4, 12, 1); // sap
}

/** Çalışma alanını kurar. Dönüş: { cekic (görüntü ya da null), ciz({ duzelenler, izler, secili }) }. */
export function cekicCiz(sahne, alan, { alet = true, anahtar = 'cekic' } = {}) {
  const w = alan.w / PIKSEL;
  const h = alan.h / PIKSEL;
  const zemin = tuval(sahne, `${anahtar}-zemin`, w, h);
  zeminiBoya(zemin.context, w, h);
  zemin.refresh();
  sahne.add.image(alan.x, alan.y, `${anahtar}-zemin`).setOrigin(0).setScale(PIKSEL);
  const ust = tuval(sahne, `${anahtar}-ust`, w, h);
  sahne.add.image(alan.x, alan.y, `${anahtar}-ust`).setOrigin(0).setScale(PIKSEL).setDepth(1);
  let cekic = null;
  if (alet) {
    if (!sahne.textures.exists(`${anahtar}-alet`)) {
      const t = sahne.textures.createCanvas(`${anahtar}-alet`, CEKIC_BOY.w, CEKIC_BOY.h);
      cekiciBoya(t.context);
      t.refresh();
    }
    cekic = sahne.add.image(0, 0, `${anahtar}-alet`).setScale(PIKSEL).setDepth(3);
  }
  return {
    cekic,
    /** secili: basılı tutulan nokta (sarı halka büyür). */
    ciz({ duzelenler, izler = 0, secili = null }) {
      const c = ust.context;
      c.clearRect(0, 0, w, h);
      kalkaniBoya(c, duzelenler, izler);
      if (alet) {
        for (let i = 0; i < NOKTA_SAYISI; i++) {
          const { x, y } = noktaYeri(i);
          const renk = duzelenler.includes(i) ? R.duzeldi : R.nokta;
          nokta(c, R.kontur, x - 1, y - 1, 3, 3);
          nokta(c, renk, x, y, 1, 1);
          if (i === secili) for (const [dx, dy] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) nokta(c, R.nokta, x + dx, y + dy, 1, 1);
        }
      }
      ust.refresh();
    },
  };
}
