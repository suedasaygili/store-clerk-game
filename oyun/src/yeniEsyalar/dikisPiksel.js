// Dikiş grubunun piksel çizim yardımcısı: docs/esya-tasarim/esya_cizim.py'deki yöntemin JS'i.
// Şekil bölge bölge çizilir (malzeme + bölge numarası); boyarken her bölge kendiliğinden 3 ton alır
// (sol/üst kenar açık, sağ/alt kenar koyu, içi ana renk) ve dolu alanın çevresine koyu kontur çekilir.
// Yarı saydam renk yok. Phaser kullanmaz.

export const KONTUR = '#1b1020';

/** Malzemeler: [açık, ana, koyu] (esya_cizim.py'deki M sözlüğü). */
export const MALZEME = {
  ahsap: ['#b07442', '#85522d', '#58341e'],
  kahve: ['#96603c', '#6e442a', '#482a1c'],
  gumus: ['#e6ecf5', '#acb6c8', '#687088'],
  altin: ['#ffe278', '#e8a830', '#a4621e'],
  bronz: ['#e4a062', '#b8703c', '#784428'],
  demir: ['#8c94a6', '#5c6276', '#3a3c4e'],
  camKirmizi: ['#ffa096', '#de3c46', '#8a1c34'],
  camSaydam: ['#f0f8ff', '#c4d6e8', '#8096b4'],
  kagit: ['#fcf0d2', '#e8ce9c', '#ba9664'],
  deri: ['#c47846', '#965430', '#643422'],
  kirmizi: ['#ec5a5a', '#ba2c3a', '#74182a'],
  mavi: ['#6e96ec', '#3c5cbe', '#243478'],
  lacivert: ['#545296', '#36326e', '#201c46'],
  mor: ['#b06ed2', '#7c40a8', '#4e2470'],
  yesil: ['#78c864', '#429248', '#245c38'],
  siyah: ['#565064', '#363042', '#221c2c'],
  krem: ['#fff8e6', '#ecdcbe', '#bea482'],
  ten: ['#ffd6b0', '#eaac82', '#b4765a'],
  turuncu: ['#ffba5a', '#f08028', '#b4481e'],
  kemik: ['#faf4e2', '#dcd2ba', '#a4967e'],
  pembe: ['#ffc4d6', '#ec8cac', '#b4547e'],
};

/** w × h bölge haritası. kalin: kenar tonunun kaç piksel olduğu (büyük çizimlerde 2). */
export class Bolgeler {
  constructor(w, h, kalin = 1) {
    this.w = w; this.h = h; this.kalin = kalin;
    this.mat = new Array(w * h).fill(null);
    this.bol = new Int32Array(w * h);
    this.sabit = new Map();
    this.b = 0;
  }

  yeni(bolge) { if (bolge === undefined || bolge === null) { this.b += 1; return this.b; } return bolge; }

  koy(x, y, mat, b) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x;
    this.mat[i] = mat; this.bol[i] = b; this.sabit.delete(i);
  }

  rect(x0, y0, x1, y1, mat, bolge) {
    const b = this.yeni(bolge);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.koy(x, y, mat, b);
    return b;
  }

  elips(cx, cy, rx, ry, mat, bolge) {
    const b = this.yeni(bolge);
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        if (((x - cx) / (rx + 0.5)) ** 2 + ((y - cy) / (ry + 0.5)) ** 2 <= 1) this.koy(x, y, mat, b);
      }
    }
    return b;
  }

  /** Halka: r yarıçaplı, kalin kalınlıkta; yalnız ust: true ise üst yarısı. */
  halka(cx, cy, r, kalin, mat, bolge, { ust = false } = {}) {
    const b = this.yeni(bolge);
    for (let y = Math.floor(cy - r - 1); y <= (ust ? cy : cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > r - kalin && d <= r + 0.5) this.koy(x, y, mat, b);
      }
    }
    return b;
  }

  /** Çokgen (köşeler [[x, y], …]); piksel ortası içerdeyse dolar. */
  poly(pts, mat, bolge) {
    const b = this.yeni(bolge);
    const ys = pts.map((p) => p[1]);
    const xs = pts.map((p) => p[0]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
        if (icinde(x + 0.5, y + 0.5, pts) || icinde(x, y, pts)) this.koy(x, y, mat, b);
      }
    }
    return b;
  }

  cizgi(x0, y0, x1, y1, mat, kalin = 1, bolge) {
    const b = this.yeni(bolge);
    const adim = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= adim; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / adim);
      const y = Math.round(y0 + ((y1 - y0) * i) / adim);
      for (let dx = 0; dx < kalin; dx++) for (let dy = 0; dy < kalin; dy++) this.koy(x + dx, y + dy, mat, b);
    }
    return b;
  }

  /** Gölgesiz tek piksel (parıltı, göz). */
  px(x, y, renk) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x;
    if (this.mat[i] === null) { this.mat[i] = 'sabit'; this.b += 1; this.bol[i] = this.b; }
    this.sabit.set(i, renk);
  }

  /** Boşalt (delik, yarık: altından keçe görünür, çevresine kontur gelir). */
  sil(x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) continue;
      const i = y * this.w + x;
      this.mat[i] = null; this.sabit.delete(i);
    }
  }

  /** Elips biçiminde boşalt (yuvarlak delik). */
  silElips(cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      if (((x - cx) / (rx + 0.5)) ** 2 + ((y - cy) / (ry + 0.5)) ** 2 <= 1) this.sil(x, y, x, y);
    }
  }

  /** ctx'e (ox, oy) kaydırarak boyar. */
  boya(c, ox = 0, oy = 0) {
    const { w, h, kalin } = this;
    const dolu = (x, y) => x >= 0 && y >= 0 && x < w && y < h && this.mat[y * w + x] !== null;
    const ayni = (x, y, b) => dolu(x, y) && this.bol[y * w + x] === b;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        let renk;
        if (!dolu(x, y)) {
          if (dolu(x + 1, y) || dolu(x - 1, y) || dolu(x, y + 1) || dolu(x, y - 1)) renk = KONTUR;
          else continue;
        } else if (this.sabit.has(i)) renk = this.sabit.get(i);
        else {
          const [acik, ana, koyu] = MALZEME[this.mat[i]];
          const b = this.bol[i];
          let r = ana;
          for (let k = 1; k <= kalin && r === ana; k++) {
            if (!ayni(x + k, y, b) || !ayni(x, y + k, b)) r = koyu;
            else if (!ayni(x - k, y, b) || !ayni(x, y - k, b)) r = acik;
          }
          renk = r;
        }
        c.fillStyle = renk;
        c.fillRect(ox + x, oy + y, 1, 1);
      }
    }
  }
}

function icinde(x, y, pts) {
  let ic = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ic = !ic;
  }
  return ic;
}
