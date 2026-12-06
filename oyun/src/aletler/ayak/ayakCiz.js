// Ayak ekranının çizimleri, piksel sanat: keçe, 3 kat büyütülmüş ayak (İncele'deki ayak çiziminden),
// kürenin alt kenarı, kılcal çatlak, dolan tutkal ve tutkal kalemi. Yarı saydam renk yok.
import { PIKSEL, ayagiCiz } from '../incele/kureCiz.js';
import { bayer, pikselCizgisi } from '../incele/pikselSanat.js';
import { catlakCizgileri } from '../incele/catlakSekli.js';
import { AYAK, AYAK_MERKEZ, ayakOdagi, buyut } from './ayakKurallari.js';

export const AYAK_RENK = {
  catlak: '#140a05', catlakKenar: '#8a5a34',
  tutkal: '#f0c060', tutkalAcik: '#ffe0a0', tutkalKoyu: '#9a6a2a',
  cam: '#cfe8f0', camKoyu: '#7a9aa8', camKenar: '#2a2440',
  kalem: '#e8d8b0', kalemKoyu: '#a8987a', kapak: '#3a2a5a', cerceve: '#2a180e',
};
const R_ = AYAK_RENK;
const KALEM = { x: 180, y: 111, w: 6, h: 26 }; // sanat pikseli, keçenin sağ altı

function tuval(sahne, anahtar, w, h) {
  if (sahne.textures.exists(anahtar)) sahne.textures.remove(anahtar);
  return sahne.textures.createCanvas(anahtar, w, h);
}
const nokta = (ctx, renk, x, y, w = 1, h = 1) => { ctx.fillStyle = renk; ctx.fillRect(x, y, w, h); };

/**
 * @returns {{ kalemKutusu, ayakKutusu, el, eldekiniGoster(tur, nokta), aletiKoy(nokta), dolanlariCiz(parcalar, dolanlar) }}
 * Kutular oyun koordinatında.
 */
export function ayakCiz(sahne, alan, kure, kusur) {
  const w = alan.w / PIKSEL;
  const h = alan.h / PIKSEL;
  const odak = ayakOdagi(kure);
  const B = AYAK.buyutme;

  // --- Keçe (büyütülmemiş doku) ---
  const k = tuval(sahne, 'ayak-kece', w, h);
  nokta(k.context, '#2e5238', 0, 0, w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const r = ((((x * 73856093) ^ (y * 19349663)) >>> 0) % 97) / 97;
      if (r < 0.06) nokta(k.context, '#294a32', x, y);
      else if (r > 0.96) nokta(k.context, '#34593f', x, y);
    }
  }
  k.refresh();
  sahne.add.image(alan.x, alan.y, 'ayak-kece').setOrigin(0).setScale(PIKSEL);

  // --- Büyütülmüş ayak ve kürenin alt kenarı: İncele ölçeğinde çizilip 3 kat büyütülür ---
  const a = tuval(sahne, 'ayak-buyuk', w, h);
  const cx = kure.x / PIKSEL;
  const cy = kure.y / PIKSEL;
  const R = kure.r / PIKSEL;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (u > R) continue;
      const renk = u > R - 1 ? R_.camKenar : u > R - 3 && bayer(x, y) < 0.5 ? R_.camKoyu : R_.cam;
      nokta(a.context, renk, x, y);
    }
  }
  ayagiCiz(a.context, kure);
  a.refresh();
  // Ayağın çevresi kırpılır (paneli örtmesin): sanat x [cx−33, cx+33], y [beşik−14, taban+3]
  const kirp = { x: Math.round(cx) - 33, y: Math.round(odak.y / PIKSEL) - 24, w: 66, h: 38 };
  const sol = buyut({ x: 0, y: 0 }, odak);
  sahne.add.image(alan.x + sol.x, alan.y + sol.y, 'ayak-buyuk').setOrigin(0).setScale(PIKSEL * B)
    .setCrop(kirp.x, kirp.y, kirp.w, kirp.h);
  const ku = buyut({ x: (Math.round(cx) - 31) * PIKSEL, y: (Math.round((kure.y + kure.r) / PIKSEL) - 4) * PIKSEL }, odak);
  const ka = buyut({ x: (Math.round(cx) + 31) * PIKSEL, y: 121 * PIKSEL }, odak);
  const ayakKutusu = { x: alan.x + ku.x, y: alan.y + ku.y, w: ka.x - ku.x, h: ka.y - ku.y };

  // --- Çatlak ve tutkal: büyütülmüş görünümde, normal piksel boyunda (ince, kılcal) ---
  const c = tuval(sahne, 'ayak-catlak', w, h);
  sahne.add.image(alan.x, alan.y, 'ayak-catlak').setOrigin(0).setScale(PIKSEL).setDepth(1);
  const sp = (p) => ({ x: Math.floor(p.x / PIKSEL), y: Math.floor(p.y / PIKSEL) });
  const cizgiler = catlakCizgileri(kusur, 0, kure).map(([p, q]) => pikselCizgisi(sp(buyut(p, odak)), sp(buyut(q, odak))));
  function dolanlariCiz(parcalar, dolanlar) {
    const ctx = c.context;
    ctx.clearRect(0, 0, w, h);
    for (const cz of cizgiler) for (const p of cz) nokta(ctx, R_.catlakKenar, p.x + 1, p.y + 1);
    for (const cz of cizgiler) for (const p of cz) nokta(ctx, R_.catlak, p.x, p.y);
    const m = sp(parcalar[0]);
    nokta(ctx, R_.catlak, m.x - 1, m.y - 1, 2, 2);
    nokta(ctx, R_.catlak, m.x, m.y);
    for (const i of dolanlar) {
      const p = sp(parcalar[i]);
      nokta(ctx, R_.tutkalKoyu, p.x, p.y + 2);
      nokta(ctx, R_.tutkalKoyu, p.x + 1, p.y + 1);
      nokta(ctx, R_.tutkal, p.x - 1, p.y, 3, 1);
      nokta(ctx, R_.tutkal, p.x, p.y - 1, 1, 3);
      nokta(ctx, R_.tutkalAcik, p.x - 1, p.y - 1);
    }
    c.refresh();
  }

  // --- Tutkal kalemi: masada durur, elde ucu farede ---
  const kt = tuval(sahne, 'ayak-kalem', KALEM.w + 2, KALEM.h + 2);
  kalemiCiz(kt.context, 1, 1);
  kt.refresh();
  const masada = sahne.add.image(0, 0, 'ayak-kalem').setOrigin(0).setScale(PIKSEL).setDepth(2);
  const el = sahne.add.image(0, 0, 'ayak-kalem').setOrigin(0.5, 1).setScale(PIKSEL).setDepth(3).setVisible(false);
  const api = { el, ayakKutusu, dolanlariCiz };
  /** tur: 'bos' | 'kalem'; nokta: fare (oyun koordinatı) ya da null (alanın dışında). */
  api.eldekiniGoster = (tur, n) => {
    masada.setVisible(tur !== 'kalem');
    if (tur === 'bos' || !n) { el.setVisible(false); return; }
    el.setPosition(n.x, n.y).setVisible(true);
  };
  function yerlestir(x, y) {
    masada.setPosition(alan.x + (x - 1) * PIKSEL, alan.y + (y - 1) * PIKSEL);
    api.kalemKutusu = { x: alan.x + (x - 2) * PIKSEL, y: alan.y + (y - 2) * PIKSEL, w: (KALEM.w + 4) * PIKSEL, h: (KALEM.h + 4) * PIKSEL };
  }
  /** Kalemi, ortası tıklanan noktaya gelecek şekilde masaya koyar; çalışma alanının içinde kalır. */
  api.aletiKoy = (n) => {
    const x = Math.round((n.x - alan.x) / PIKSEL - KALEM.w / 2);
    const y = Math.round((n.y - alan.y) / PIKSEL - KALEM.h / 2);
    yerlestir(Math.max(2, Math.min(w - KALEM.w - 2, x)), Math.max(2, Math.min(h - KALEM.h - 2, y)));
  };
  yerlestir(KALEM.x, KALEM.y);
  return api;
}

/** Tutkal kalemi (KALEM boyutunda, dik), (x, y) sol üst; ucu altta. */
function kalemiCiz(c, x0, y0) {
  const { w, h } = KALEM;
  nokta(c, R_.cerceve, x0 - 1, y0, w + 2, h - 6);
  nokta(c, R_.kapak, x0, y0 + 1, w, 5);
  nokta(c, R_.kalem, x0, y0 + 6, w, h - 13);
  nokta(c, R_.kalemKoyu, x0 + w - 2, y0 + 6, 2, h - 13);
  nokta(c, R_.tutkal, x0 + 1, y0 + 10, w - 3, 3); // etiket: tutkal rengi
  // Uç: daralan koni
  nokta(c, R_.cerceve, x0, y0 + h - 7, w, 2);
  nokta(c, R_.tutkalKoyu, x0 + 1, y0 + h - 6, w - 2, 2);
  nokta(c, R_.tutkalKoyu, x0 + 2, y0 + h - 4, w - 4, 2);
  nokta(c, R_.tutkal, x0 + 2, y0 + h - 2, w - 4, 2);
}
