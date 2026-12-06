// Taş yuvası ekranının çizimleri, piksel sanat (4×): keçe, altın yüzük ve yuvası, dört tırnak, mor oval taş.
// Kalın koyu kontur, malzemede üç ton (açık, ana, koyu), ışık sol üstten. Yarı saydam renk yok.
import { PIKSEL } from '../incele/kureCiz.js';
import { bayer } from '../incele/pikselSanat.js';

export const TAS_RENK = {
  kece: '#2e5238', keceKoyu: '#294a32',
  kontur: '#1b1020',
  altinAcik: '#ffe08a', altin: '#e0a83a', altinKoyu: '#9a6a1c',
  tasAcik: '#e6b8ff', tas: '#a05ad8', tasKoyu: '#5a2a8a', parilti: '#ffffff',
};
const R = TAS_RENK;
const nokta = (c, renk, x, y, w = 1, h = 1) => { c.fillStyle = renk; c.fillRect(x, y, w, h); };

// Sanat pikseli koordinatları (çalışma alanına göre; alan 200×140)
export const YUZUK = { cx: 100, cy: 92, dis: 34, ic: 26 };
export const YUVA = { cx: 100, cy: 50 }; // taşın oturduğu yerin ortası
export const TAS = { w: 20, h: 14 };
// Tırnaklar saat yönünde: sol üst, sağ üst, sağ alt, sol alt (taşın köşelerinde)
export const TIRNAK_YERI = [[-11, -7], [10, -7], [10, 6], [-11, 6]];

function tuval(sahne, anahtar, w, h) {
  if (sahne.textures.exists(anahtar)) sahne.textures.remove(anahtar);
  return sahne.textures.createCanvas(anahtar, w, h);
}

/** Oval mor taş, TAS boyutunda; eğri ise üst yarısı bir piksel sağa kayık. */
export function tasiBoya(c, x0, y0, egri = false) {
  const { w, h } = TAS;
  for (let y = 0; y < h; y++) {
    const kay = egri ? Math.round((h / 2 - y) / 3) : 0; // eğri: üst sağa, alt sola kayık
    for (let x = 0; x < w; x++) {
      const dx = (x + 0.5 - w / 2) / (w / 2);
      const dy = (y + 0.5 - h / 2) / (h / 2);
      const u = Math.hypot(dx, dy);
      if (u > 1) continue;
      const renk = u > 0.82 ? R.kontur : dx + dy < -0.5 ? R.tasAcik : dx + dy > 0.5 ? R.tasKoyu : R.tas;
      nokta(c, renk, x0 + x + kay, y0 + y);
    }
  }
  nokta(c, R.parilti, x0 + 4, y0 + 3);
}

/** Keçe + altın halka + boş yuva (kase). Değişmez kısım. */
function zeminiBoya(c, w, h) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) nokta(c, bayer(x, y) < 0.18 ? R.keceKoyu : R.kece, x, y);
  const { cx, cy, dis, ic } = YUZUK;
  for (let y = cy - dis - 1; y <= cy + dis + 1; y++) {
    for (let x = cx - dis - 1; x <= cx + dis + 1; x++) {
      const u = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (u > dis + 1 || u < ic - 1) continue;
      let renk = R.altin;
      if (u > dis || u < ic) renk = R.kontur;
      else if (x + 0.5 - cx + (y + 0.5 - cy) < -dis * 0.6) renk = R.altinAcik;
      else if (x + 0.5 - cx + (y + 0.5 - cy) > dis * 0.6) renk = R.altinKoyu;
      nokta(c, renk, x, y);
    }
  }
  // Yuva: halkanın tepesinde kase
  const { cx: yx, cy: yy } = YUVA;
  nokta(c, R.kontur, yx - 14, yy - 1, 28, 10);
  nokta(c, R.altin, yx - 13, yy, 26, 8);
  nokta(c, R.altinAcik, yx - 13, yy, 26, 1);
  nokta(c, R.altinKoyu, yx - 13, yy + 7, 26, 1);
  nokta(c, R.kontur, yx - 5, yy + 9, 10, 2); nokta(c, R.altinKoyu, yx - 4, yy + 9, 8, 1); // halkaya bağlanan boyun
  nokta(c, '#3a2a10', yx - 10, yy, 20, 2); // kasenin içi (koyu)
}

/** Bir tırnak: açık (dışa doğru dik çubuk) ya da kapalı (taşın köşesine kıvrık). */
function tirnakBoya(c, i, kapali) {
  const [dx, dy] = TIRNAK_YERI[i];
  const x = YUVA.cx + dx;
  const ust = dy < 0;
  if (kapali) {
    const ix = dx < 0 ? x + 1 : x - 1; // içe kıvrık
    const iy = YUVA.cy + dy + (ust ? 1 : -2);
    nokta(c, R.kontur, ix - 1, iy - 1, 5, 5);
    nokta(c, R.altin, ix, iy, 3, 3);
    nokta(c, R.altinAcik, ix, iy, 1, 2);
    return;
  }
  // Açık: kasenin kenarından dışa doğru çapraz çubuk (3 basamak)
  const yon = dx < 0 ? -1 : 1;
  const y0 = ust ? YUVA.cy - 9 : YUVA.cy + 3;
  for (let k = 0; k < 3; k++) {
    const bx = x + yon * (ust ? 2 - k : k);
    nokta(c, R.kontur, bx - 1, y0 + k * 3 - 1, 4, 5);
  }
  for (let k = 0; k < 3; k++) {
    const bx = x + yon * (ust ? 2 - k : k);
    nokta(c, R.altin, bx, y0 + k * 3, 2, 3);
    nokta(c, R.altinAcik, bx, y0 + k * 3, 1, 3);
  }
}

/**
 * Çalışma alanını kurar. Dönüş: { ciz({ yuvada, kapali, egri }), tasResmi } — tasResmi masadaki/eldeki taş (ölçek 4).
 */
export function tasCiz(sahne, alan, anahtar = 'tas-yuva') {
  const w = alan.w / PIKSEL;
  const h = alan.h / PIKSEL;
  const zemin = tuval(sahne, `${anahtar}-zemin`, w, h);
  zeminiBoya(zemin.context, w, h);
  zemin.refresh();
  sahne.add.image(alan.x, alan.y, `${anahtar}-zemin`).setOrigin(0).setScale(PIKSEL);
  const ust = tuval(sahne, `${anahtar}-ust`, w, h); // yuvadaki taş ve tırnaklar
  sahne.add.image(alan.x, alan.y, `${anahtar}-ust`).setOrigin(0).setScale(PIKSEL).setDepth(1);
  const tek = tuval(sahne, `${anahtar}-tas`, TAS.w + 1, TAS.h);
  tasiBoya(tek.context, 0, 0);
  tek.refresh();
  const tasResmi = sahne.add.image(0, 0, `${anahtar}-tas`).setScale(PIKSEL).setDepth(3).setVisible(false);
  return {
    tasResmi,
    ciz({ yuvada, kapali, egri }) {
      const c = ust.context;
      c.clearRect(0, 0, w, h);
      if (yuvada) tasiBoya(c, YUVA.cx - TAS.w / 2, YUVA.cy - TAS.h / 2 - 2, egri);
      for (let i = 0; i < TIRNAK_YERI.length; i++) tirnakBoya(c, i, kapali.includes(i));
      ust.refresh();
    },
  };
}

/** Sanat pikselinden oyun koordinatına (alanın sol üstüne göre). */
export const oyunda = (alan, x, y) => ({ x: alan.x + x * PIKSEL, y: alan.y + y * PIKSEL });
