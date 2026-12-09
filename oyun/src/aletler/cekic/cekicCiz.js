// Çekiç ekranının çizimleri, piksel sanat (4×): keçe, örs, yuvarlak gümüş kalkan (altın kenar, ortada rün),
// ortada koyu göçük, kenarında 6 vuruş noktası; masada çekiç. Düzelen nokta göçükten silinir. Yarı saydam renk yok.
import { PIKSEL } from '../incele/kureCiz.js';
import { bayer } from '../incele/pikselSanat.js';
import { NOKTA_SAYISI } from './cekicKurallari.js';

const R = {
  kece: '#2e5238', keceKoyu: '#294a32', kontur: '#1b1020',
  ors: '#4a4460', orsAcik: '#6e6684', orsKoyu: '#2e2a40',
  gumusAcik: '#e6ecf4', gumus: '#b8c2d0', gumusKoyu: '#7a8498', kenar: '#e0a83a', kenarKoyu: '#9a6a1c',
  gocuk: '#4a5268', gocukKoyu: '#2e3446', deri: '#7a4a28', deriAcik: '#a06a3a', nokta: '#ffe066', duzeldi: '#7fe8a0', iz: '#3a3a4a',
  sap: '#7a4e2c', sapAcik: '#a0683a', demir: '#5a6078', demirAcik: '#9aa4b8',
};
const nokta = (c, renk, x, y, w = 1, h = 1) => { c.fillStyle = renk; c.fillRect(x, y, w, h); };

export const KALKAN = { cx: 100, cy: 62, r: 44, gocuk: 15 };
// Miğfer (Bay Tak): kubbe göçüğü saracak kadar büyük, altında deri siperlik ve iki yanak koruması. Göçük ve noktalar aynı yerde.
export const MIGFER = { cx: 100, alt: 80, r: 46, siperlik: { x: 56, y: 80, w: 89, h: 7 } };
/** Testin bakacağı siperlik pikseli (sanat pikseli): ana deri rengi. */
export const SIPERLIK_NOKTASI = { x: 100, y: 84 };
/** i. vuruş noktası (sanat pikseli): göçüğün kenarında, saat 12'den saat yönünde. */
export function noktaYeri(i) {
  const a = -Math.PI / 2 + (i / NOKTA_SAYISI) * Math.PI * 2;
  return { x: Math.round(KALKAN.cx + Math.cos(a) * (KALKAN.gocuk + 3)), y: Math.round(KALKAN.cy + Math.sin(a) * (KALKAN.gocuk + 3)) };
}
export const CEKIC_BOY = { w: 22, h: 10 };

/** Kalkanın tek göçüğü (yeni eşyalar kendi göçüklerini `esya.cekic.gocukler`'de verir). */
const KALKAN_GOCUKLERI = [{ tur: 'gocuk', cx: KALKAN.cx, cy: KALKAN.cy, r: KALKAN.gocuk, nokta: NOKTA_SAYISI }];
/** Bütün vuruş noktaları (sanat pikseli), sırayla: { x, y, g (göçük sırası), j (göçükteki sırası) }.
 *  Göçük/delik: kenarında saat 12'den (+aci0 derece) saat yönünde `nokta` tane; çatlak: her parçanın ortası. */
export function cekicNoktalari(gocukler = KALKAN_GOCUKLERI) {
  return gocukler.flatMap((g, gi) => {
    if (g.tur === 'catlak') {
      return g.yol.slice(1).map(([x, y], j) => ({ x: Math.round((x + g.yol[j][0]) / 2), y: Math.round((y + g.yol[j][1]) / 2), g: gi, j }));
    }
    return Array.from({ length: g.nokta }, (_, j) => {
      const a = -Math.PI / 2 + ((g.aci0 ?? 0) * Math.PI) / 180 + (j / g.nokta) * Math.PI * 2;
      return { x: Math.round(g.cx + Math.cos(a) * (g.r + 3)), y: Math.round(g.cy + Math.sin(a) * (g.r + 3)), g: gi, j };
    });
  });
}

/** Bir göçüğü (ya da deliği) boyar: düzelen dilimler gövdenin rengine döner; delik bütün dilimleri düzelince yamalanır. */
function gocukBoya(c, g, duzelen, renk, ozel) {
  const { cx, cy, r, nokta: n } = g;
  const tamam = duzelen.length === n;
  if (tamam && ozel) {
    if (g.tur === 'delik') { // yama: perçinli bakır levha
      nokta(c, R.kontur, cx - r + 1, cy - r + 1, 2 * r - 1, 2 * r - 1);
      nokta(c, renk.yama ?? '#c08040', cx - r + 2, cy - r + 2, 2 * r - 3, 2 * r - 3);
      nokta(c, renk.yamaAcik ?? '#e0a060', cx - r + 2, cy - r + 2, 2 * r - 3, 1);
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) nokta(c, R.kontur, cx + dx * (r - 3), cy + dy * (r - 3));
    }
    return;
  }
  for (let y = cy - r; y <= cy + r; y++) {
    for (let x = cx - r; x <= cx + r; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const u = Math.hypot(dx, dy);
      if (u > r) continue;
      const aci = (Math.atan2(dy, dx) + Math.PI / 2 - ((g.aci0 ?? 0) * Math.PI) / 180 + Math.PI * 4 + Math.PI / n) % (Math.PI * 2);
      const dilim = Math.floor((aci / (Math.PI * 2)) * n);
      if (duzelen.includes(dilim) && u > 4) continue;
      if (g.tur === 'delik' && u < 3) { nokta(c, renk.delik ?? '#0c0a12', x, y); continue; }
      // İçbükey: sol üst iç duvar gölgede, sağ alt iç duvar ışık alır; dip en koyu
      nokta(c, u < 5 ? renk.gocukKoyu : dx + dy > r * 0.7 ? renk.gocukIsik : dx + dy < -r * 0.5 ? renk.gocukKoyu : renk.gocuk, x, y);
    }
  }
}

/** Çatlak: düzelmemiş parçalar koyu kırık çizgi (sağında açık kenar). */
function catlakBoya(c, g, duzelen, renk) {
  g.yol.slice(1).forEach(([x1, y1], j) => {
    if (duzelen.includes(j)) return;
    const [x0, y0] = g.yol[j];
    const adim = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= adim; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / adim);
      const y = Math.round(y0 + ((y1 - y0) * i) / adim);
      nokta(c, renk.catlak ?? R.kontur, x, y, 1, 1);
      nokta(c, renk.catlakKenar ?? R.gumusAcik, x + 1, y, 1, 1);
    }
  });
}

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

/** Miğferin kubbesi (gümüş, altında altın bant), deri siperlik ve yanak korumaları. */
function migferGovdesi(c) {
  const { cx, alt, r, siperlik: s } = MIGFER;
  for (let y = alt - r - 1; y < alt; y++) {
    for (let x = cx - r - 1; x <= cx + r + 1; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - alt;
      const u = Math.hypot(dx, dy);
      if (u > r + 1) continue;
      let renk;
      if (u > r) renk = R.kontur;
      else if (y >= alt - 4) renk = dx < 0 ? R.kenar : R.kenarKoyu; // altın bant
      else if (y === alt - 5) renk = R.kontur;
      else {
        const isik = (-dx - dy * 0.6) / (r * 1.2);
        renk = isik > 0.35 ? R.gumusAcik : isik < -0.3 ? R.gumusKoyu : R.gumus;
      }
      nokta(c, renk, x, y);
    }
  }
  for (const yx of [s.x + 2, s.x + s.w - 16]) { // yanak korumaları
    nokta(c, R.kontur, yx - 1, s.y + s.h - 1, 16, 16); nokta(c, R.gumus, yx, s.y + s.h, 14, 14); nokta(c, R.gumusAcik, yx, s.y + s.h, 14, 1);
  }
  nokta(c, R.kontur, s.x - 1, s.y, s.w + 2, s.h + 1); // siperlik
  nokta(c, R.deri, s.x, s.y + 1, s.w, s.h - 1); nokta(c, R.deriAcik, s.x, s.y + 1, s.w, 1);
}

/** Kalkan (ya da miğfer ya da eşyanın kendi gövdesi); duzelenler: düzelen noktalar (göçük o yönde küçülür); izler: çekiç izi sayısı.
 *  ozel: { govde(c), gocukler, renk } yeni eşyanın şekli (src/yeniEsyalar/). */
export function cekicBoya(c, duzelenler, izler, sekil = 'kalkan', ozel = null) {
  const { cx, cy, r } = KALKAN;
  const gocukler = ozel?.gocukler ?? KALKAN_GOCUKLERI;
  const noktalar = cekicNoktalari(gocukler);
  if (ozel) ozel.govde(c, duzelenler);
  else if (sekil === 'migfer') migferGovdesi(c);
  else for (let y = cy - r - 1; y <= cy + r + 1; y++) {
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
  // Göçükler: her nokta yönünde bir dilim (çatlakta her nokta bir parça)
  const renk = { gocuk: R.gocuk, gocukKoyu: R.gocukKoyu, gocukIsik: R.gumusKoyu, ...ozel?.renk };
  gocukler.forEach((g, gi) => {
    const duzelen = noktalar.map((p, i) => (p.g === gi && duzelenler.includes(i) ? p.j : -1)).filter((j) => j >= 0);
    if (g.tur === 'catlak') catlakBoya(c, g, duzelen, renk);
    else gocukBoya(c, g, duzelen, renk, Boolean(ozel));
  });
  if (!ozel && duzelenler.length === NOKTA_SAYISI) { // tamamen düzeldi: ortada küçük rün
    nokta(c, R.kenar, cx - 1, cy - 4, 2, 8); nokta(c, R.kenar, cx - 4, cy - 1, 8, 2);
  }
  for (let k = 0; k < izler; k++) { // çekiç izleri: küçük koyu yuvarlak çukurlar
    const { x, y } = noktalar[(k * 2 + 1) % noktalar.length];
    nokta(c, R.iz, x + 4, y - 3, 3, 2); nokta(c, R.kontur, x + 4, y - 1, 3, 1);
  }
}

function cekiciBoya(c) {
  nokta(c, R.kontur, 0, 0, 9, 10); nokta(c, R.demir, 1, 1, 7, 8); nokta(c, R.demirAcik, 1, 1, 7, 2); // baş
  nokta(c, R.kontur, 8, 3, 14, 4); nokta(c, R.sap, 9, 4, 12, 2); nokta(c, R.sapAcik, 9, 4, 12, 1); // sap
}

/** Çalışma alanını kurar. ozel: yeni eşyanın { govde(c), gocukler, renk } şekli (yoksa kalkan/miğfer).
 *  Dönüş: { cekic (görüntü ya da null), noktalar (sanat pikseli), ciz({ duzelenler, izler, secili }) }. */
export function cekicCiz(sahne, alan, { alet = true, anahtar = 'cekic', sekil = 'kalkan', ozel = null } = {}) {
  const noktalar = cekicNoktalari(ozel?.gocukler);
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
    noktalar,
    /** secili: basılı tutulan nokta (sarı halka büyür). */
    ciz({ duzelenler, izler = 0, secili = null }) {
      const c = ust.context;
      c.clearRect(0, 0, w, h);
      cekicBoya(c, duzelenler, izler, sekil, ozel);
      if (alet) {
        for (let i = 0; i < noktalar.length; i++) {
          const { x, y } = noktalar[i];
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
