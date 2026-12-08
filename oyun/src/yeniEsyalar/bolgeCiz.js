// Bölge bölge piksel çizim (docs/esya-tasarim/esya_cizim.py'nin JS karşılığı): şekiller bölgelere boyanır,
// her bölge kendi malzemesinin üç tonuyla gölgelenir (sağ/alt kenar koyu, sol/üst kenar açık, ışık sol üstten),
// dolu alanın çevresine bir piksel koyu kontur eklenir. Phaser kullanmaz: önce piksel dizisi hesaplanır (Vitest), sonra boyanır.
// Şekiller tasarım biriminde verilir; `olcek` ile her tasarım birimi kaç sanat pikseli olacağı seçilir (küçük resim < 1, istasyon ≥ 1).

export const KONTUR = '#1b1020';
/** Malzeme: [açık, ana, koyu] (esya_cizim.py'deki M ile aynı renkler). */
export const MALZEME = {
  ahsap: ['#b07442', '#85522d', '#58341e'],
  kahve: ['#96603c', '#6e442a', '#482a1c'],
  gumus: ['#e6ecf5', '#acb6c8', '#687088'],
  altin: ['#ffe278', '#e8a830', '#a4621e'],
  bronz: ['#e4a062', '#b8703c', '#784428'],
  camMavi: ['#d6f4ff', '#7ec8ec', '#3c7cb4'],
  camYesil: ['#c8f6be', '#6ec86e', '#32804c'],
  camKirmizi: ['#ffa096', '#de3c46', '#8a1c34'],
  camMor: ['#e8beff', '#aa6ee6', '#6438a0'],
  kagit: ['#fcf0d2', '#e8ce9c', '#ba9664'],
  kirmizi: ['#ec5a5a', '#ba2c3a', '#74182a'],
  mor: ['#b06ed2', '#7c40a8', '#4e2470'],
  siyah: ['#565064', '#363042', '#221c2c'],
  pembe: ['#ffc4d6', '#ec8cac', '#b4547e'],
  krem: ['#fff8e6', '#ecdcbe', '#bea482'],
  turuncu: ['#ffba5a', '#f08028', '#b4481e'],
  camSonuk: ['#b4c2b6', '#7e8c84', '#4c5652'],
  sari: ['#fff696', '#ffd23c', '#d28c1e'],
  camgobegi: ['#b4fff8', '#50dcdc', '#1e8ca0'],
  lacivert: ['#545296', '#36326e', '#201c46'],
};

const kare = (x) => x * x;
function dogruUzakligi(px, py, x0, y0, x1, y1) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const L2 = dx * dx + dy * dy;
  const t = L2 ? Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / L2)) : 0;
  return Math.hypot(px - (x0 + dx * t), py - (y0 + dy * t));
}
function cokgenIcinde(x, y, pts) {
  let ic = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ic = !ic;
  }
  return ic;
}

/**
 * w × h tasarım birimlik bir çizim; olcek: tasarım birimi başına sanat pikseli.
 * Şekil fonksiyonları esya_cizim.py'deki gibidir (tam sayı koordinat bir hücrenin sol üstü; rect uçları dahil).
 * Her şekil yeni bir bölgedir; aynı `bolge` numarası verilirse kenarsız birleşir.
 */
export function bolgeCizim(w, h, olcek = 1) {
  const W = Math.ceil(w * olcek);
  const H = Math.ceil(h * olcek);
  const mat = new Array(W * H).fill(null); // malzeme adı ya da sabit renk ('#…')
  const bol = new Int32Array(W * H);
  let b = 0;
  const yeni = (bolge) => (bolge ?? ++b);
  /** Her sanat pikselinin ortası tasarım biriminde (u, v); icinde(u, v) doğruysa boyanır. */
  function doldur(icinde, malzeme, bolge) {
    const n = yeni(bolge);
    for (let Y = 0; Y < H; Y++) {
      for (let X = 0; X < W; X++) {
        if (icinde((X + 0.5) / olcek, (Y + 0.5) / olcek)) { mat[Y * W + X] = malzeme; bol[Y * W + X] = n; }
      }
    }
    return n;
  }
  const ustler = []; // bölgeyi bozmayan üst boyalar (yazı satırı, parıltı): gölgeden sonra boyanır
  const yarim = 0.5 / olcek; // bir sanat pikselinin yarısı (ince çizgi en az bir piksel kalsın)
  const api = {
    W, H, olcek,
    rect: (x0, y0, x1, y1, m, bolge) => doldur((u, v) => u >= x0 && u < x1 + 1 && v >= y0 && v < y1 + 1, m, bolge),
    elips: (cx, cy, rx, ry, m, bolge) => doldur((u, v) => kare((u - 0.5 - cx) / (rx + 0.5)) + kare((v - 0.5 - cy) / (ry + 0.5)) <= 1, m, bolge),
    halka: (cx, cy, r, kalin, m, bolge) => doldur((u, v) => { const d = Math.hypot(u - 0.5 - cx, v - 0.5 - cy); return d > r - kalin && d <= r + 0.5; }, m, bolge),
    poly: (pts, m, bolge) => doldur((u, v) => cokgenIcinde(u, v, pts.map(([x, y]) => [x + 0.5, y + 0.5])), m, bolge),
    cizgi: (x0, y0, x1, y1, m, kalin = 1, bolge) => {
      const k = (kalin - 1) / 2;
      return doldur((u, v) => dogruUzakligi(u - 0.5, v - 0.5, x0 + k, y0 + k, x1 + k, y1 + k) <= Math.max(kalin / 2, yarim), m, bolge);
    },
    /** Gölgesiz sabit renk (parıltı, göz): bir tasarım birimi kadar kare. */
    px: (x, y, renk) => doldur((u, v) => u >= x && u < x + 1 && v >= y && v < y + 1, renk),
    /** Bölgelere karışmayan düz renkli dikdörtgen (tasarım birimi, uçlar dahil): gölgelemeden sonra üste boyanır. */
    ust: (x0, y0, x1, y1, renk) => { ustler.push({ x0, y0, x1, y1, renk }); },
    /** Sanat pikseli hücresi (X, Y): { malzeme, bolge } ya da null. */
    hucre: (X, Y) => (X >= 0 && Y >= 0 && X < W && Y < H && mat[Y * W + X] ? { malzeme: mat[Y * W + X], bolge: bol[Y * W + X] } : null),
    /**
     * Her pikselin rengi (dizi, null = boş). bant: gölge/ışık kenarının kalınlığı (sanat pikseli).
     * Boş piksel dört komşusundan biri doluysa kontur olur.
     */
    renkler(bant = 1) {
      const out = new Array(W * H).fill(null);
      const dolu = (X, Y) => X >= 0 && Y >= 0 && X < W && Y < H && mat[Y * W + X] !== null;
      const ayni = (X, Y, n) => dolu(X, Y) && bol[Y * W + X] === n;
      for (let Y = 0; Y < H; Y++) {
        for (let X = 0; X < W; X++) {
          const i = Y * W + X;
          if (!dolu(X, Y)) {
            if (dolu(X + 1, Y) || dolu(X - 1, Y) || dolu(X, Y + 1) || dolu(X, Y - 1)) out[i] = KONTUR;
            continue;
          }
          const m = mat[i];
          if (m.startsWith('#')) { out[i] = m; continue; }
          const [acik, ana, koyu] = MALZEME[m];
          const n = bol[i];
          let r = ana;
          for (let k = 1; k <= bant && r === ana; k++) {
            if (!ayni(X + k, Y, n) || !ayni(X, Y + k, n)) r = koyu;
            else if (!ayni(X - k, Y, n) || !ayni(X, Y - k, n)) r = acik;
          }
          out[i] = r;
        }
      }
      for (const u of ustler) {
        for (let Y = Math.floor(u.y0 * olcek); Y < Math.max(Math.floor(u.y0 * olcek) + 1, Math.ceil((u.y1 + 1) * olcek)); Y++) {
          for (let X = Math.floor(u.x0 * olcek); X < Math.max(Math.floor(u.x0 * olcek) + 1, Math.ceil((u.x1 + 1) * olcek)); X++) {
            if (X >= 0 && Y >= 0 && X < W && Y < H) out[Y * W + X] = u.renk;
          }
        }
      }
      return out;
    },
    /** ctx'e (x0, y0) köşesinden boyar. golge: { renk, kay } → önce dolu alanın gölgesi (sağ alta kaymış). */
    boya(ctx, x0 = 0, y0 = 0, { bant = 1, golge = null } = {}) {
      const renk = api.renkler(bant);
      if (golge) {
        ctx.fillStyle = golge.renk;
        for (let i = 0; i < renk.length; i++) if (renk[i]) ctx.fillRect(x0 + (i % W) + golge.kay, y0 + Math.floor(i / W) + golge.kay, 1, 1);
      }
      for (let i = 0; i < renk.length; i++) {
        if (!renk[i]) continue;
        ctx.fillStyle = renk[i];
        ctx.fillRect(x0 + (i % W), y0 + Math.floor(i / W), 1, 1);
      }
    },
  };
  return api;
}
