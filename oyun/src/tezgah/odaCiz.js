// Arka oda çizimi (dükkân genişletme 1, Oturum 24): oyuncu sırtını pencereye dönünce görünen oda. Piksel sanat,
// kodla boyanır (pencere görünümüyle aynı tuğla duvar; altta ahşap lambri; derin tahta zemin, Sueda 2026-12-09 "biraz depth"). Kapalıyken karanlık, tozlu,
// örümcek ağlı; ortada "Arka odayı aç" tabelası. Kutular dünya koordinatında (ekran pikseli).
import { PIKSEL } from '../aletler/incele/kureCiz.js';
import { bayer } from '../aletler/incele/pikselSanat.js';
import { TEZGAH_RENK } from './tezgahCiz.js';
import { ODA, ODA_FIYATI, ARKA_DUVAR, KACIS_NOKTASI } from '../dekor/oda.js';
import { YAZI, SAYI, RENK } from '../ayarlar.js';
import { sikkeKoy, SIKKE } from './sikkeCiz.js';

const R = TEZGAH_RENK;
export const ODA_RENK = {
  lambri: '#5a3a22', lambriAcik: '#744c2c', lambriKoyu: '#3e2716',
  tahta: '#7a5230', tahtaAcik: '#916238', tahtaKoyu: '#5c3c22', kiris: '#3e2716', kirisAcik: '#5a3820',
  karanlik: '#0c0a14', ag: '#b8b0c8', toz: '#4a4058',
  yanDuvar: '#221c36', yanHarc: '#161226', yanLambri: '#4a2f1b',
  tabela: '#a0683a', tabelaKoyu: '#5a3820', tabelaAcik: '#c08848',
};
const O = ODA_RENK;
const TABELA = { x: 125, y: 48, w: 80, h: 30 }; // odanın içinde (sanat pikseli)

const nokta = (c, renk, x, y, w = 1, h = 1) => { c.fillStyle = renk; c.fillRect(x, y, w, h); };

/** Oda (odanın kendi koordinatı, 0..w × 0..h): tek kaçış noktalı perspektif. Arka duvar ortada, yan duvarlar, tavan, tahta zemin. */
export function odayiBoya(c, w, h, acik) {
  const B = ARKA_DUVAR; const V = KACIS_NOKTASI;
  const bx1 = B.x + B.w; const by1 = B.y + B.h; // arka duvarın sağ ve alt kenarı
  // Kaçış noktasından (x0, y0) köşesine giden çizginin y'deki x'i
  const isinX = (x0, y0, y) => V.x + (x0 - V.x) * (y - V.y) / (y0 - V.y);
  const zeminde = (x, y) => y >= by1 && x >= isinX(B.x, by1, y) && x <= isinX(bx1, by1, y);
  const tavanda = (x, y) => y < B.y && x >= isinX(B.x, B.y, y) && x <= isinX(bx1, B.y, y);
  const LAMBRI = 62;

  // 1) Arka duvar: tuğla, lambri, süpürgelik
  nokta(c, R.duvar, B.x, B.y, B.w, B.h);
  for (let y = B.y; y < LAMBRI; y += 7) {
    nokta(c, R.harc, B.x, y, B.w, 1);
    const kay = ((y - B.y) / 7) % 2 ? 6 : 0;
    for (let x = B.x - kay; x < bx1; x += 12) {
      if (x >= B.x) nokta(c, R.harc, x, y, 1, Math.min(7, LAMBRI - y));
      if (x + 1 >= B.x && x + 12 <= bx1 && ((x * 7 + y * 3) >>> 0) % 5 === 0) nokta(c, R.tugla, x + 1, y + 1, 11, 1);
    }
  }
  nokta(c, O.lambri, B.x, LAMBRI, B.w, by1 - LAMBRI);
  nokta(c, O.lambriAcik, B.x, LAMBRI, B.w, 2);
  for (let x = B.x + 8; x < bx1 - 4; x += 22) { nokta(c, O.lambriKoyu, x, LAMBRI + 4, 1, by1 - LAMBRI - 7); nokta(c, O.lambriAcik, x + 1, LAMBRI + 4, 1, by1 - LAMBRI - 7); }
  nokta(c, O.lambriKoyu, B.x, by1 - 3, B.w, 3);

  // 2) Yan duvarlar, tavan ve zemin: her piksel hangi yüzeyde, perspektifle
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (x >= B.x && x < bx1 && y >= B.y && y < by1) continue; // arka duvar
      if (zeminde(x, y)) {
        const derin = (y - by1) / (h - by1); // 0 arka, 1 ön
        nokta(c, bayer(x, y) < 0.5 - derin * 0.7 ? O.tahtaKoyu : O.tahta, x, y);
      } else if (tavanda(x, y)) {
        nokta(c, O.kiris, x, y);
      } else { // yan duvar: arka köşeye izdüşüm (yb), derinlik d (köşede 1, bize yaklaştıkça küçülür)
        const kose = x < B.x ? B.x : bx1;
        const d = (kose - V.x) / (x - V.x);
        const yb = V.y + (y - V.y) * d;
        const u = 1 / d; // köşeden bize doğru büyür
        const lambride = yb >= LAMBRI;
        let renk = lambride ? O.yanLambri : O.yanDuvar;
        if (!lambride) {
          const sira = Math.floor((yb - B.y) / 7);
          if (((yb - B.y) % 7 + 7) % 7 < d * 1.1) renk = O.yanHarc; // tuğla sırası
          else if (((u - 1) / 0.14 + (sira % 2) * 0.5) % 1 < 0.12 * u) renk = O.yanHarc; // tuğla ekleri, öne doğru seyrek
        } else if (yb >= by1 - 3) renk = O.lambriKoyu; // süpürgelik
        else if (yb < LAMBRI + 2) renk = O.lambriAcik;
        nokta(c, renk, x, y);
      }
    }
  }
  // Zemin tahtaları: kaçış noktasına giden kenarlar, öne doğru seyrekleşen ekler
  let ek = by1; let ara = 3;
  while (ek < h) {
    for (let x = 0; x < w; x++) if (zeminde(x, ek)) { nokta(c, O.tahtaKoyu, x, ek); if (zeminde(x, ek + 1)) nokta(c, O.tahtaAcik, x, ek + 1); }
    ek += ara; ara += 2;
  }
  for (let xb = B.x + 14; xb < bx1; xb += 14) {
    for (let y = by1; y < h; y++) { const x = Math.round(isinX(xb, by1, y)); if (zeminde(x, y)) nokta(c, O.tahtaKoyu, x, y); }
  }
  // Köşe çizgileri: duvar-duvar dikleri, duvar-zemin ve duvar-tavan kenarları (kaçış noktasından)
  nokta(c, R.golge, B.x - 1, B.y, 1, B.h); nokta(c, R.golge, bx1, B.y, 1, B.h);
  nokta(c, R.golge, B.x, by1, B.w, 1); // arka duvarın dibi
  for (const x0 of [B.x, bx1]) {
    for (let y = by1; y < h; y++) { const x = Math.round(isinX(x0, by1, y)); if (x >= 0 && x < w) nokta(c, R.golge, x, y); }
    for (let y = 0; y < B.y; y++) { const x = Math.round(isinX(x0, B.y, y)); if (x >= 0 && x < w) nokta(c, R.golge, x, y); }
  }
  nokta(c, O.kirisAcik, B.x, B.y - 1, B.w, 1); // tavanın arka kenarı
  if (acik) return;

  // Kapalı oda: karanlık (dama deseni), köşelerde örümcek ağı, yerde toz ve kutular
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (bayer(x, y) < 0.6) nokta(c, O.karanlik, x, y);
  for (const [x0, yon] of [[B.x + 1, 1], [bx1 - 2, -1]]) { // arka duvarın üst köşeleri
    for (let i = 0; i < 16; i++) nokta(c, O.ag, x0 + yon * i, 5 + Math.floor(i * 0.9), 1, 1);
    for (let i = 0; i < 12; i++) nokta(c, O.ag, x0 + yon * Math.floor(i * 0.5), 5 + i, 1, 1);
    for (const r of [5, 10]) for (let i = 0; i <= r; i++) nokta(c, O.ag, x0 + yon * i, 5 + r - Math.floor(i * 0.6), 1, 1);
  }
  for (const [x, alt, kw, kh] of [[30, 92, 22, 18], [44, 112, 16, 12], [270, 100, 26, 22]]) { // önlü arkalı kutular
    nokta(c, R.kilitliKoyu, x, alt - kh, kw, kh); nokta(c, R.kilitli, x + 1, alt - kh + 1, kw - 2, kh - 2);
    nokta(c, R.kilitliKoyu, x + 1, alt - kh + Math.floor(kh / 2), kw - 2, 1);
  }
  for (let x = 6; x < w; x += 9) { const y = by1 + 6 + (x % 5) * 8; if (zeminde(x, y)) nokta(c, O.toz, x + (x % 4), y, 2, 1); }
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
