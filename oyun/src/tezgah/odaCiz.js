// Arka oda çizimi (dükkân genişletme 1, Oturum 24): oyuncu sırtını pencereye dönünce görünen oda. Piksel sanat,
// kodla boyanır (pencere görünümüyle aynı tuğla duvar; altta ahşap lambri, tahta zemin). Kapalıyken karanlık, tozlu,
// örümcek ağlı; ortada "Arka odayı aç" tabelası. Kutular dünya koordinatında (ekran pikseli).
import { PIKSEL } from '../aletler/incele/kureCiz.js';
import { bayer } from '../aletler/incele/pikselSanat.js';
import { TEZGAH_RENK } from './tezgahCiz.js';
import { ODA, ZEMIN_CIZGISI, ODA_FIYATI } from '../dekor/oda.js';
import { YAZI, SAYI, RENK } from '../ayarlar.js';
import { sikkeKoy, SIKKE } from './sikkeCiz.js';

const R = TEZGAH_RENK;
export const ODA_RENK = {
  lambri: '#5a3a22', lambriAcik: '#744c2c', lambriKoyu: '#3e2716',
  tahta: '#7a5230', tahtaAcik: '#916238', tahtaKoyu: '#5c3c22', kiris: '#3e2716', kirisAcik: '#5a3820',
  karanlik: '#0c0a14', ag: '#b8b0c8', toz: '#4a4058',
  tabela: '#a0683a', tabelaKoyu: '#5a3820', tabelaAcik: '#c08848',
};
const O = ODA_RENK;
const LAMBRI_UST = 86; // lambri duvarın alt kısmı (zemin çizgisine kadar)
const TABELA = { x: 125, y: 48, w: 80, h: 30 }; // odanın içinde (sanat pikseli)

const nokta = (c, renk, x, y, w = 1, h = 1) => { c.fillStyle = renk; c.fillRect(x, y, w, h); };

/** Oda duvarı, lambri, tavan kirişi ve tahta zemin (0..w, 0..h; odanın kendi koordinatı). */
export function odayiBoya(c, w, h, acik) {
  nokta(c, R.duvar, 0, 0, w, LAMBRI_UST);
  for (let y = 0; y < LAMBRI_UST; y += 7) {
    nokta(c, R.harc, 0, y, w, 1);
    const kay = (y / 7) % 2 ? 6 : 0;
    for (let x = -kay; x < w; x += 12) {
      nokta(c, R.harc, x, y, 1, 7);
      if (((x * 7 + y * 3) >>> 0) % 5 === 0) nokta(c, R.tugla, x + 1, y + 1, 11, 1);
    }
  }
  // Tavan kirişi
  nokta(c, O.kiris, 0, 0, w, 5); nokta(c, O.kirisAcik, 0, 4, w, 1);
  for (let x = 20; x < w; x += 60) nokta(c, O.kiris, x, 5, 6, 3);
  // Ahşap lambri: dikey paneller
  const zc = ZEMIN_CIZGISI;
  nokta(c, O.lambri, 0, LAMBRI_UST, w, zc - LAMBRI_UST);
  nokta(c, O.lambriAcik, 0, LAMBRI_UST, w, 2);
  for (let x = 4; x < w; x += 22) { nokta(c, O.lambriKoyu, x, LAMBRI_UST + 4, 1, zc - LAMBRI_UST - 7); nokta(c, O.lambriAcik, x + 1, LAMBRI_UST + 4, 1, zc - LAMBRI_UST - 7); }
  // Süpürgelik ve tahta zemin (önden bakış: yatay tahtalar, uzağı koyu)
  nokta(c, O.lambriKoyu, 0, zc - 2, w, 2);
  for (let y = zc; y < h; y++) {
    const sira = Math.floor((y - zc) / 4);
    for (let x = 0; x < w; x++) {
      const ek = ((x + sira * 37) % 48) === 0;
      nokta(c, ek ? O.tahtaKoyu : bayer(x, y) < 0.5 - (y - zc) / (h - zc) * 0.5 ? O.tahtaKoyu : O.tahta, x, y);
    }
    if ((y - zc) % 4 === 0) nokta(c, O.tahtaAcik, 0, y, w, 1);
  }
  // Duvarın iki ucu: köşe gölgesi
  nokta(c, R.golge, 0, 5, 2, zc - 5); nokta(c, R.golge, w - 2, 5, 2, zc - 5);
  if (acik) return;

  // Kapalı oda: karanlık (dama deseni), köşelerde örümcek ağı, yerde toz ve kutular
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (bayer(x, y) < 0.6) nokta(c, O.karanlik, x, y);
  for (const [x0, yon] of [[2, 1], [w - 3, -1]]) {
    for (let i = 0; i < 16; i++) nokta(c, O.ag, x0 + yon * i, 5 + Math.floor(i * 0.9), 1, 1);
    for (let i = 0; i < 12; i++) nokta(c, O.ag, x0 + yon * Math.floor(i * 0.5), 5 + i, 1, 1);
    for (const r of [5, 10]) for (let i = 0; i <= r; i++) nokta(c, O.ag, x0 + yon * i, 5 + r - Math.floor(i * 0.6), 1, 1);
  }
  for (const [x, kw, kh] of [[30, 22, 18], [50, 16, 12], [270, 26, 22]]) {
    nokta(c, R.kilitliKoyu, x, zc - kh, kw, kh); nokta(c, R.kilitli, x + 1, zc - kh + 1, kw - 2, kh - 2);
    nokta(c, R.kilitliKoyu, x + 1, zc - kh + Math.floor(kh / 2), kw - 2, 1);
  }
  for (let x = 6; x < w; x += 9) nokta(c, O.toz, x + (x % 4), zc + 3 + (x % 3) * 4, 2, 1);
  // Tabela: asılı tahta, iki ip
  const T = TABELA;
  nokta(c, O.ag, T.x + 12, 5, 1, T.y - 5); nokta(c, O.ag, T.x + T.w - 13, 5, 1, T.y - 5);
  nokta(c, O.tabelaKoyu, T.x, T.y, T.w, T.h); nokta(c, O.tabela, T.x + 1, T.y + 1, T.w - 2, T.h - 2);
  nokta(c, O.tabelaAcik, T.x + 1, T.y + 1, T.w - 2, 1);
}

/**
 * Odayı dünyaya ekler (süslerden ÖNCE çağır: arkada kalsın). acik: dukkan.genisleme ≥ 1.
 * -> { acKutusu } (kapalıyken tabelanın dünya kutusu, açıkken null), odaKutusu.
 */
export function odaCiz(sahne, dunya, { acik }) {
  const anahtar = `oda-${acik ? 'acik' : 'kapali'}`;
  if (!sahne.textures.exists(anahtar)) {
    const t = sahne.textures.createCanvas(anahtar, ODA.w, ODA.h);
    odayiBoya(t.context, ODA.w, ODA.h, acik);
    t.refresh();
  }
  dunya.add(sahne.add.image(ODA.x * PIKSEL, ODA.y * PIKSEL, anahtar).setOrigin(0).setScale(PIKSEL));
  const odaKutusu = { x: ODA.x * PIKSEL, y: ODA.y * PIKSEL, w: ODA.w * PIKSEL, h: ODA.h * PIKSEL };
  if (acik) return { acKutusu: null, odaKutusu };
  const k = { x: (ODA.x + TABELA.x) * PIKSEL, y: (ODA.y + TABELA.y) * PIKSEL, w: TABELA.w * PIKSEL, h: TABELA.h * PIKSEL };
  const baslik = sahne.add.text(k.x + k.w / 2, k.y + 30, 'Arka odayı aç', { fontFamily: YAZI, fontSize: '20px', color: '#2a1608' }).setOrigin(0.5);
  const fiyat = sahne.add.text(k.x + k.w / 2 + 14, k.y + 76, String(ODA_FIYATI), { fontFamily: SAYI, fontSize: '14px', color: '#2a1608' }).setOrigin(0, 0.5).setLetterSpacing(1);
  const boy = SIKKE.boy * SIKKE.olcek;
  const sikke = sikkeKoy(sahne, fiyat.x - 8 - boy, k.y + 76 - boy / 2);
  dunya.add([baslik, fiyat, sikke.resim]);
  return { acKutusu: k, odaKutusu, tabelaYazisi: baslik.text, renk: RENK.vurgu };
}
