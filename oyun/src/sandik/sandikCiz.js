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
