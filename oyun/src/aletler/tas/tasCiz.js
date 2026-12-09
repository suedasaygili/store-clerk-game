// Taş yuvası ekranının çizimleri, piksel sanat (4×): keçe, altın yüzük ve yuvası, dört tırnak, mor oval taş.
// Kalın koyu kontur, malzemede üç ton (açık, ana, koyu), ışık sol üstten. Yarı saydam renk yok.
import { PIKSEL } from '../incele/kureCiz.js';
import { bayer } from '../incele/pikselSanat.js';
import { tasDuzeni, YUZUK_YUVASI } from './tasKurallari.js';
import { MALZEME } from '../../yeniEsyalar/bolgeCiz.js';
import { RUN_ZEMINLERI } from '../../yeniEsyalar/runZeminleri.js';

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
export const YUVA = YUZUK_YUVASI.yuvalar[0]; // taşın oturduğu yerin ortası
export const TAS = YUZUK_YUVASI.tas;
// Tırnaklar saat yönünde: sol üst, sağ üst, sağ alt, sol alt (taşın köşelerinde)
export const TIRNAK_YERI = [[-11, -7], [10, -7], [10, 6], [-11, 6]];

function tuval(sahne, anahtar, w, h) {
  if (sahne.textures.exists(anahtar)) sahne.textures.remove(anahtar);
  return sahne.textures.createCanvas(anahtar, w, h);
}

/** Taşın üç tonu: eşyanın malzemesi (rün grubu) ya da yüzüğün moru. */
const tasRenkleri = (tas) => {
  const m = MALZEME[tas.malzeme];
  return m ? { tasAcik: m[0], tas: m[1], tasKoyu: m[2] } : { tasAcik: R.tasAcik, tas: R.tas, tasKoyu: R.tasKoyu };
};

/** Oval taş (varsayılan: yüzüğün mor taşı, TAS boyutunda); eğri ise üst yarısı bir piksel sağa kayık. */
export function tasiBoya(c, x0, y0, egri = false, tas = TAS) {
  const { w, h } = tas;
  const T = tasRenkleri(tas);
  for (let y = 0; y < h; y++) {
    const kay = egri ? Math.round((h / 2 - y) / 3) : 0; // eğri: üst sağa, alt sola kayık
    for (let x = 0; x < w; x++) {
      const dx = (x + 0.5 - w / 2) / (w / 2);
      const dy = (y + 0.5 - h / 2) / (h / 2);
      const u = Math.hypot(dx, dy);
      if (u > 1) continue;
      const renk = u > 0.82 ? R.kontur : dx + dy < -0.5 ? T.tasAcik : dx + dy > 0.5 ? T.tasKoyu : T.tas;
      nokta(c, renk, x0 + x + kay, y0 + y);
    }
  }
  nokta(c, R.parilti, x0 + Math.round(w / 5), y0 + Math.round(h / 5));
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
function tirnakBoya(c, i, kapali, yuva = YUVA, duzen = tasDuzeni(null)) {
  const [dx, dy] = duzen.tirnaklar[i];
  const { h } = duzen.tas;
  const x = yuva.cx + dx;
  const ust = dy < 0;
  if (kapali) {
    const ix = dx < 0 ? x + 1 : x - 1; // içe kıvrık
    const iy = yuva.cy + dy + (ust ? 1 : -2);
    nokta(c, R.kontur, ix - 1, iy - 1, 5, 5);
    nokta(c, R.altin, ix, iy, 3, 3);
    nokta(c, R.altinAcik, ix, iy, 1, 2);
    return;
  }
  // Açık: kasenin kenarından dışa doğru çapraz çubuk (3 basamak)
  const yon = dx < 0 ? -1 : 1;
  const y0 = ust ? yuva.cy - h / 2 - 2 : yuva.cy + h / 2 - 4;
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

/** Rün grubu eşyası: keçe + eşyanın kendi çizimi (taşsız) + her yuvada taş boyunda koyu oyuk. */
function esyaZeminiBoya(c, w, h, esya, duzen) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) nokta(c, bayer(x, y) < 0.18 ? R.keceKoyu : R.kece, x, y);
  RUN_ZEMINLERI[esya.cizim].boya(c, esya, { golge: R.keceKoyu, tasli: false });
  const { w: tw, h: th } = duzen.tas;
  for (const { cx, cy } of duzen.yuvalar) {
    const x0 = cx - tw / 2 - 1;
    const y0 = cy - th / 2 - 3;
    for (let y = 0; y < th + 2; y++) {
      for (let x = 0; x < tw + 2; x++) {
        const u = Math.hypot((x + 0.5 - (tw + 2) / 2) / ((tw + 2) / 2), (y + 0.5 - (th + 2) / 2) / ((th + 2) / 2));
        if (u <= 1) nokta(c, u > 0.8 ? R.kontur : '#3a2a10', x0 + x, y0 + y);
      }
    }
  }
}

/**
 * Çalışma alanını kurar. esya: rün grubu eşyası (tasYuvasi + RUN_ZEMINLERI çizimi) ya da yok (Büyülü yüzük).
 * Dönüş: { ciz({ yuvada, kapali, egri, biten, egriler }), tasResmi, duzen } — tasResmi masadaki/eldeki taş (ölçek 4).
 */
export function tasCiz(sahne, alan, anahtar = 'tas-yuva', esya = null) {
  const w = alan.w / PIKSEL;
  const h = alan.h / PIKSEL;
  const ozel = RUN_ZEMINLERI[esya?.cizim] && esya?.tasYuvasi;
  const duzen = tasDuzeni(ozel ? esya : null);
  const zemin = tuval(sahne, `${anahtar}-zemin`, w, h);
  if (ozel) esyaZeminiBoya(zemin.context, w, h, esya, duzen);
  else zeminiBoya(zemin.context, w, h);
  zemin.refresh();
  sahne.add.image(alan.x, alan.y, `${anahtar}-zemin`).setOrigin(0).setScale(PIKSEL);
  const ust = tuval(sahne, `${anahtar}-ust`, w, h); // yuvadaki taş ve tırnaklar
  sahne.add.image(alan.x, alan.y, `${anahtar}-ust`).setOrigin(0).setScale(PIKSEL).setDepth(1);
  const tek = tuval(sahne, `${anahtar}-tas`, duzen.tas.w + 1, duzen.tas.h);
  tasiBoya(tek.context, 0, 0, false, duzen.tas);
  tek.refresh();
  const tasResmi = sahne.add.image(0, 0, `${anahtar}-tas`).setScale(PIKSEL).setDepth(3).setVisible(false);
  const tum = duzen.tirnaklar.map((_, i) => i);
  return {
    tasResmi,
    duzen,
    /** biten: yerine oturmuş yuvalar (sırasıyla); o anki yuva biten.length; sonrakiler boş, tırnakları açık. */
    ciz({ yuvada, kapali, egri, biten = [], egriler = [] }) {
      const c = ust.context;
      c.clearRect(0, 0, w, h);
      duzen.yuvalar.forEach((yuva, j) => {
        const bitti = biten.includes(j);
        const simdi = j === biten.length;
        if (bitti || (simdi && yuvada)) tasiBoya(c, yuva.cx - duzen.tas.w / 2, yuva.cy - duzen.tas.h / 2 - 2, bitti ? egriler.includes(j) : egri, duzen.tas);
        for (const i of tum) tirnakBoya(c, i, bitti || (simdi && kapali.includes(i)), yuva, duzen);
      });
      ust.refresh();
    },
  };
}

/** Sanat pikselinden oyun koordinatına (alanın sol üstüne göre). */
export const oyunda = (alan, x, y) => ({ x: alan.x + x * PIKSEL, y: alan.y + y * PIKSEL });
