// Sil ekranının çizimleri, piksel sanat (4×): rün ekranının keçesi ve gümüş madalyonu (oyuksuz), üstünde ters lanet
// rünü (aşındıkça 3 ton solar) ve sarı sünger. Yarı saydam renk yok.
import { PIKSEL } from '../incele/kureCiz.js';
import { pikselCizgisi } from '../incele/pikselSanat.js';
import { runCiz } from '../run/runCiz.js';
import { cizgiNoktalari, esyadaMi } from '../run/runKurallari.js';

export const SIL_RENK = { lanet: '#5a1a6a', lanetGolge: '#2a0a30', soluk: '#8a5a96', izi: '#b8a8c4', sunger: '#e8c040', sungerKoyu: '#b8902a', kontur: '#1c1410' };
const R = SIL_RENK;
export const SUNGER = { w: 16, h: 10, x: 170, y: 116 }; // sanat pikseli, keçenin sağ altı
const nokta = (c, renk, x, y, w = 1, h = 1) => { c.fillStyle = renk; c.fillRect(x, y, w, h); };
const sp = (p) => ({ x: Math.floor(p.x / PIKSEL), y: Math.floor(p.y / PIKSEL) });

function tuval(sahne, anahtar, w, h) {
  if (sahne.textures.exists(anahtar)) sahne.textures.remove(anahtar);
  return sahne.textures.createCanvas(anahtar, w, h);
}

function sungeriBoya(c, x0, y0) {
  nokta(c, R.kontur, x0, y0, SUNGER.w, SUNGER.h);
  nokta(c, R.sunger, x0 + 1, y0 + 1, SUNGER.w - 2, SUNGER.h - 2);
  for (const [x, y] of [[3, 2], [8, 3], [12, 2], [5, 6], [10, 6], [2, 5]]) nokta(c, R.sungerKoyu, x0 + x, y0 + y);
}

/** Lanet rününün pikselleri ve her pikselin en yakın parçası (bir kez hesaplanır). */
function lanetPikselleri(esya, hucreler) {
  const l = esya.lanet;
  const pikseller = [];
  for (const cizgi of l.cizgiler) {
    const n = cizgiNoktalari(l, cizgi).map(sp);
    for (let k = 1; k < n.length; k++) {
      for (const p of pikselCizgisi(n[k - 1], n[k])) {
        const gx = (p.x + 0.5) * PIKSEL;
        const gy = (p.y + 0.5) * PIKSEL;
        let en = 0;
        hucreler.forEach((h, i) => { if (Math.hypot(h.x - gx, h.y - gy) < Math.hypot(hucreler[en].x - gx, hucreler[en].y - gy)) en = i; });
        pikseller.push({ ...p, hucre: en });
      }
    }
  }
  return pikseller;
}

// Tuhaf telefon (Yabancı): keçe üstünde koyu kasa, ortada ekran (sanat pikseli)
const TELEFON = { x: 78, y: 26, w: 44, h: 100 };
const EKRAN = { x: 82, y: 36, w: 36, h: 76 };

function telefonuBoya(c, w, h) {
  nokta(c, '#2e5238', 0, 0, w, h); // rün keçesiyle aynı yeşil
  for (let y = 1; y < h; y += 5) for (let x = (y % 10 === 1 ? 2 : 4); x < w; x += 5) nokta(c, '#294a32', x, y);
  const T = TELEFON;
  nokta(c, '#1a2a1e', T.x + 2, T.y + 2, T.w, T.h); // gölge
  nokta(c, R.kontur, T.x, T.y, T.w, T.h);
  nokta(c, '#3a3a44', T.x + 1, T.y + 1, T.w - 2, T.h - 2);
  nokta(c, '#4a4a56', T.x + 1, T.y + 1, T.w - 2, 1);
  nokta(c, R.kontur, T.x + 18, T.y + 4, 8, 2); nokta(c, '#5a5a6a', T.x + 28, T.y + 4, 2, 2); // hoparlör, kamera
  nokta(c, R.kontur, EKRAN.x - 1, EKRAN.y - 1, EKRAN.w + 2, EKRAN.h + 2);
  nokta(c, '#1a2838', EKRAN.x, EKRAN.y, EKRAN.w, EKRAN.h);
  nokta(c, '#22344a', EKRAN.x + 2, EKRAN.y + 2, 2, EKRAN.h - 4); // camın soluk parıltısı
  nokta(c, R.kontur, T.x + 18, T.y + T.h - 9, 8, 6); nokta(c, '#4a4a56', T.x + 19, T.y + T.h - 8, 6, 4); // düğme
}

const TELEFON_SEKLI = {
  zemin: telefonuBoya,
  esyada: (a) => a.x >= TELEFON.x * PIKSEL && a.x <= (TELEFON.x + TELEFON.w) * PIKSEL && a.y >= TELEFON.y * PIKSEL && a.y <= (TELEFON.y + TELEFON.h) * PIKSEL,
};

/** Çalışma alanını kurar. alet false: Teslim için sünger yok. ozel: yeni eşyanın { zemin(c, w, h), esyada(a) } şekli
 *  (src/yeniEsyalar/; yoksa telefon ya da tılsım). Dönüş: { sungerKutusu, eldekiniGoster(tur, n), aletiKoy(n), lanetiCiz(asinma), esyada(a) }. */
// olcek: büyük sünger (alet yükseltmesi) için süngerin büyüklüğü; ekranda tam piksel kalsın diye en yakın tam ölçeğe yuvarlanır
export function silCiz(sahne, alan, esya, hucreler, { anahtar = 'sil', alet = true, ozel = null, olcek = 1 } = {}) {
  const w = alan.w / PIKSEL;
  const h = alan.h / PIKSEL;
  const sekil = ozel ?? (esya.cizim === 'telefon' ? TELEFON_SEKLI : null);
  if (sekil) {
    const zt = tuval(sahne, `${anahtar}-telefon`, w, h);
    sekil.zemin(zt.context, w, h);
    zt.refresh();
    sahne.add.image(alan.x, alan.y, `${anahtar}-telefon`).setOrigin(0).setScale(PIKSEL);
  } else runCiz(sahne, alan, { kalem: false, anahtar: `${anahtar}-zemin-run`, esya, oyuklar: false });
  const L = { ...R, ...(esya.lekeRenk ?? {}) };
  const ust = tuval(sahne, `${anahtar}-lanet`, w, h);
  sahne.add.image(alan.x, alan.y, `${anahtar}-lanet`).setOrigin(0).setScale(PIKSEL).setDepth(1);
  const pikseller = lanetPikselleri(esya, hucreler);
  /** a (çalışma alanı koordinatı) eşyanın üstünde mi (değilse keçede: sünger bırakılır). */
  const esyada = (a) => (sekil ? sekil.esyada(a) : esyadaMi(esya, a)); // telefon/yeni eşya şekli, eşyanın alanları (esya.alanlar) ya da tılsım diski
  const lanetiCiz = (asinma) => {
    const c = ust.context;
    c.clearRect(0, 0, w, h);
    for (const p of pikseller) {
      const a = asinma[p.hucre] ?? 0;
      if (a >= 1) continue;
      if (a < 1 / 3) nokta(c, L.lanetGolge, p.x + 1, p.y + 1, 2, 2);
      nokta(c, a < 1 / 3 ? L.lanet : a < 2 / 3 ? L.soluk : L.izi, p.x, p.y, 2, 2);
    }
    ust.refresh();
  };
  if (!alet) return { lanetiCiz, esyada };

  const st = tuval(sahne, `${anahtar}-sunger`, SUNGER.w, SUNGER.h);
  sungeriBoya(st.context, 0, 0);
  st.refresh();
  const S = Math.round(PIKSEL * olcek); // süngerin ekran ölçeği
  const sw = (SUNGER.w * S) / PIKSEL; // süngerin genişliği ve yüksekliği, sanat pikseli
  const sh = (SUNGER.h * S) / PIKSEL;
  const masada = sahne.add.image(0, 0, `${anahtar}-sunger`).setOrigin(0).setScale(S).setDepth(2);
  const el = sahne.add.image(0, 0, `${anahtar}-sunger`).setOrigin(0.5).setScale(S).setDepth(3).setVisible(false);
  const api = { el };
  function yerlestir(x, y) {
    masada.setPosition(alan.x + x * PIKSEL, alan.y + y * PIKSEL);
    api.sungerKutusu = { x: alan.x + (x - 2) * PIKSEL, y: alan.y + (y - 2) * PIKSEL, w: (sw + 4) * PIKSEL, h: (sh + 4) * PIKSEL };
  }
  yerlestir(SUNGER.x, SUNGER.y);
  /** Süngeri, ortası tıklanan noktaya gelecek şekilde keçeye koyar; alanın içinde kalır. */
  api.aletiKoy = (n) => {
    const x = Math.round((n.x - alan.x) / PIKSEL - sw / 2);
    const y = Math.round((n.y - alan.y) / PIKSEL - sh / 2);
    yerlestir(Math.max(2, Math.min(Math.floor(w - sw - 2), x)), Math.max(2, Math.min(Math.floor(h - sh - 2), y)));
  };
  /** tur: 'bos' | 'sunger'; n: fare (oyun koordinatı) ya da null. */
  api.eldekiniGoster = (tur, n) => {
    masada.setVisible(tur !== 'sunger');
    if (tur === 'bos' || !n) { el.setVisible(false); return; }
    el.setPosition(n.x, n.y).setVisible(true);
  };
  /** Testin bakacağı ilk lanet pikseli (oyun koordinatı). */
  api.lanetPikseli = { x: alan.x + (pikseller[0].x + 0.5) * PIKSEL, y: alan.y + (pikseller[0].y + 0.5) * PIKSEL };
  api.lanetiCiz = lanetiCiz;
  api.esyada = esyada;
  return api;
}
