// Sandık çizimi (piksel sanat, 28 × 20 sanat pikseli): ahşap gövde, demir kuşaklar, ortada kilit.
// Kilitliyken asma kilit kapalı; anahtar alınınca kilit açık ve anahtar takılı (oyuncu açabileceğini görsün).
export const SANDIK_BOYUT = { w: 28, h: 20 };

const R = {
  kontur: '#2a1a12', tahta: '#8a5a32', tahtaAcik: '#a8703e', tahtaKoyu: '#6a4224', demir: '#4a4a58', demirAcik: '#7a7a8a',
  altin: '#e0b040', altinKoyu: '#9a7020', altinAcik: '#f8e080', golge: 'rgba(0,0,0,0.28)', ic: '#3a2418',
};
const nokta = (c, renk, x, y, w = 1, h = 1) => { c.fillStyle = renk; c.fillRect(x, y, w, h); };

/** Kapalı sandık; x, y sol üst. anahtarli: kilit açık, anahtar takılı. */
export function sandikBoya(c, x, y, { anahtarli = false } = {}) {
  const { w, h } = SANDIK_BOYUT;
  nokta(c, R.golge, x + 2, y + h - 1, w, 2);
  // Kapak (yuvarlak üst) ve gövde
  nokta(c, R.kontur, x + 2, y, w - 4, 1); nokta(c, R.kontur, x + 1, y + 1, w - 2, 1); nokta(c, R.kontur, x, y + 2, w, h - 2);
  nokta(c, R.tahtaAcik, x + 2, y + 1, w - 4, 1);
  nokta(c, R.tahta, x + 1, y + 2, w - 2, 5); nokta(c, R.tahtaAcik, x + 1, y + 2, w - 2, 1);
  nokta(c, R.kontur, x + 1, y + 7, w - 2, 1); // kapak çizgisi
  nokta(c, R.tahta, x + 1, y + 8, w - 2, h - 10); nokta(c, R.tahtaKoyu, x + 1, y + 12, w - 2, 1); nokta(c, R.tahtaKoyu, x + 1, y + h - 3, w - 2, 1);
  // Demir kuşaklar (iki yanda) ve köşe perçinleri
  for (const kx of [x + 4, x + w - 7]) {
    nokta(c, R.demir, kx, y + 1, 3, h - 2); nokta(c, R.demirAcik, kx, y + 1, 1, h - 2);
    nokta(c, R.demirAcik, kx + 1, y + 4, 1, 1); nokta(c, R.demirAcik, kx + 1, y + h - 4, 1, 1);
  }
  // Kilit yeri: kapak çizgisinin ortasında altın plaka
  const lx = x + Math.floor(w / 2) - 3;
  nokta(c, R.kontur, lx, y + 6, 6, 7); nokta(c, R.altin, lx + 1, y + 7, 4, 5); nokta(c, R.altinAcik, lx + 1, y + 7, 4, 1);
  nokta(c, R.altinKoyu, lx + 2, y + 9, 2, 2); // anahtar deliği
  if (anahtarli) { // takılı anahtar: sağa uzanan sap + halka
    nokta(c, R.kontur, lx + 3, y + 9, 7, 2); nokta(c, R.altin, lx + 4, y + 9, 5, 1);
    nokta(c, R.kontur, lx + 9, y + 7, 5, 5); nokta(c, R.altin, lx + 10, y + 8, 3, 3); nokta(c, R.ic, lx + 11, y + 9, 1, 1);
  } else { // asma kilit: plakanın altında sarkan kapalı kilit
    nokta(c, R.kontur, lx + 1, y + 12, 4, 1); nokta(c, R.demirAcik, lx + 1, y + 13, 1, 2); nokta(c, R.demirAcik, lx + 4, y + 13, 1, 2);
    nokta(c, R.kontur, lx, y + 15, 6, 4); nokta(c, R.demir, lx + 1, y + 15, 4, 3); nokta(c, R.demirAcik, lx + 1, y + 15, 4, 1);
  }
}

/** Açık sandık (Sandık ekranı için büyük çizim): kapak arkada açık, içi koyu. w × h serbest, tuval ölçüsünde. */
export function acikSandikBoya(c, x, y, w, h) {
  const kapak = Math.floor(h * 0.35);
  // Açık kapak (arkada, içi görünür)
  nokta(c, R.kontur, x + 2, y, w - 4, kapak);
  nokta(c, R.tahtaKoyu, x + 4, y + 2, w - 8, kapak - 4); nokta(c, R.tahta, x + 4, y + 2, w - 8, 2);
  // Gövde
  const gy = y + kapak;
  nokta(c, R.kontur, x, gy, w, h - kapak);
  nokta(c, R.ic, x + 3, gy + 3, w - 6, Math.floor((h - kapak) * 0.5)); // iç boşluk
  const on = gy + 3 + Math.floor((h - kapak) * 0.5);
  nokta(c, R.tahta, x + 2, on, w - 4, y + h - on - 2); nokta(c, R.tahtaAcik, x + 2, on, w - 4, 2);
  for (let ty = on + 8; ty < y + h - 4; ty += 8) nokta(c, R.tahtaKoyu, x + 2, ty, w - 4, 1);
  for (const kx of [x + 8, x + w - 14]) { // demir kuşaklar: kapakta ve ön yüzde (iç boşluktaki yuvaları kapatmasın)
    nokta(c, R.demir, kx, y + 2, 6, kapak - 4); nokta(c, R.demirAcik, kx, y + 2, 2, kapak - 4);
    nokta(c, R.demir, kx, on, 6, y + h - on - 2); nokta(c, R.demirAcik, kx, on, 2, y + h - on - 2);
  }
  for (let ty = y + 8; ty < y + kapak - 3; ty += 8) nokta(c, R.kontur, x + 4, ty, w - 8, 1); // kapak tahtaları
  const lx = x + Math.floor(w / 2) - 5; // ön yüzde açık kilit plakası
  nokta(c, R.kontur, lx, on + 2, 10, 10); nokta(c, R.altin, lx + 1, on + 3, 8, 8); nokta(c, R.altinAcik, lx + 1, on + 3, 8, 1); nokta(c, R.altinKoyu, lx + 4, on + 6, 2, 3);
}

/** Malzeme simgesi, 10 × 10 sanat pikseli: kristal tozu (mavi kristal yığını), rün tozu (mor ışıltılı torba),
 * ay ipliği (gümüş yumak), ejder pulu (yeşil pul). */
export const MALZEME_BOYUT = 10;
export function malzemeBoya(c, id, x = 0, y = 0) {
  const k = R.kontur;
  if (id === 'kristal-tozu') {
    nokta(c, k, x + 1, y + 6, 8, 4); nokta(c, '#7ab8e8', x + 2, y + 7, 6, 2); nokta(c, '#c8e8ff', x + 3, y + 7, 2, 1);
    nokta(c, k, x + 3, y + 2, 3, 5); nokta(c, '#9ad0f8', x + 4, y + 3, 1, 4); nokta(c, '#ffffff', x + 4, y + 3, 1, 1);
    nokta(c, k, x + 6, y + 4, 2, 3); nokta(c, '#7ab8e8', x + 6, y + 5, 1, 2);
  } else if (id === 'run-tozu') {
    nokta(c, k, x + 2, y + 3, 6, 7); nokta(c, '#7a4ab8', x + 3, y + 4, 4, 5); nokta(c, '#a878e0', x + 3, y + 4, 4, 1);
    nokta(c, k, x + 3, y + 1, 4, 2); nokta(c, '#c8a060', x + 4, y + 2, 2, 1); // bağ
    nokta(c, '#f0d8ff', x + 5, y + 6, 1, 1); nokta(c, '#f0d8ff', x + 8, y + 2, 1, 1); nokta(c, '#f0d8ff', x + 1, y + 1, 1, 1);
  } else if (id === 'ay-ipligi') {
    nokta(c, k, x + 2, y + 2, 6, 7); nokta(c, k, x + 1, y + 3, 8, 5);
    nokta(c, '#c8d0e0', x + 2, y + 3, 6, 5); nokta(c, '#eef2ff', x + 3, y + 3, 3, 1); nokta(c, '#8a94b0', x + 2, y + 5, 6, 1); nokta(c, '#8a94b0', x + 4, y + 7, 3, 1);
    nokta(c, '#c8d0e0', x + 8, y + 8, 2, 1); // sarkan uç
  } else if (id === 'ejder-pulu') {
    nokta(c, k, x + 2, y + 1, 6, 8); nokta(c, k, x + 1, y + 2, 8, 5); nokta(c, k, x + 4, y + 9, 2, 1);
    nokta(c, '#3aa868', x + 2, y + 2, 6, 6); nokta(c, '#6ad898', x + 3, y + 2, 3, 2); nokta(c, '#2a7848', x + 5, y + 5, 3, 3); nokta(c, '#2a7848', x + 4, y + 8, 2, 1);
  }
}

/** Tılsım simgesi, 10 × 10: ipli yuvarlak muska, ortasında taş; renk türüne göre, Gökkuşağı'nda dört renk. */
const TILSIM_RENK = {
  'kristal-tilsim': ['#7ab8e8', '#c8e8ff'], 'run-tilsimi': ['#7a4ab8', '#c8a0f0'], 'ay-tilsimi': ['#a8b0c8', '#eef2ff'], 'ejder-tilsimi': ['#3aa868', '#8ae8b0'],
};
export function tilsimBoya(c, id, x = 0, y = 0) {
  const k = R.kontur;
  nokta(c, '#c8a060', x + 4, y, 2, 1); nokta(c, '#c8a060', x + 3, y + 1, 1, 1); nokta(c, '#c8a060', x + 6, y + 1, 1, 1); // ip
  nokta(c, k, x + 2, y + 2, 6, 8); nokta(c, k, x + 1, y + 3, 8, 6);
  nokta(c, R.altin, x + 2, y + 3, 6, 6); nokta(c, R.altinAcik, x + 3, y + 3, 3, 1); nokta(c, R.altinKoyu, x + 2, y + 8, 6, 1);
  if (id === 'gokkusagi-tilsimi') {
    nokta(c, '#e86060', x + 3, y + 4, 2, 2); nokta(c, '#60b8e8', x + 5, y + 4, 2, 2); nokta(c, '#70d070', x + 3, y + 6, 2, 2); nokta(c, '#b080e0', x + 5, y + 6, 2, 2);
  } else {
    const [koyu, acik] = TILSIM_RENK[id] ?? ['#888', '#ccc'];
    nokta(c, koyu, x + 3, y + 4, 4, 4); nokta(c, acik, x + 4, y + 4, 1, 1);
  }
}
