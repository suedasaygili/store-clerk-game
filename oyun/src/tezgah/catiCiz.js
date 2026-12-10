// Çatı katı çizimi (dükkân genişletme 2, gece modu; Claude'un önerisi): arka odanın sol yan duvarına dayalı merdiven
// (kapalıyken üstünde "Çatı katı · 120" tabelası) ve odanın üstündeki çatı katı. Çatı, odanın üslubunda tek kaçış
// noktalı: beşgen arka duvar (dik duvar + üçgen alın, yuvarlak pencere), iki yanda eğik çatı, alçak diz duvarları,
// derin tahta zemin. Kutular dünya koordinatında (ekran pikseli).
import { PIKSEL } from '../aletler/incele/kureCiz.js';
import { bayer } from '../aletler/incele/pikselSanat.js';
import { TEZGAH_RENK } from './tezgahCiz.js';
import { ODA_RENK } from './odaCiz.js';
import { ODA, CATI, CATI_ARKA, CATI_KACIS, CATI_FIYATI } from '../dekor/oda.js';
import { YAZI, SAYI } from '../ayarlar.js';
import { sikkeKoy, SIKKE } from './sikkeCiz.js';

const R = TEZGAH_RENK;
const O = ODA_RENK;
export const CATI_RENK = {
  cati: '#4e3220', catiAcik: '#5e3e26', catiKoyu: '#33200f', mertek: '#2a190c',
  alin: '#6a4428', alinKoyu: '#4a2e1a', cam: '#1c2448', camAcik: '#2c3868', yildiz: '#f4e8b0',
  isik: '#f0c070', isikAcik: '#f8dc98',
};
const C = CATI_RENK;

/** Merdiven (odanın kendi koordinatında): sol yan duvara dayalı, ayakları zeminde, tepesi tavandaki kapağa gider. */
export const MERDIVEN = { x: 6, y: 0, w: 30, h: 104 };
/** Kapalıyken merdivene asılı tabela (odanın kendi koordinatında). */
export const CATI_TABELA = { x: 3, y: 30, w: 36, h: 24 };

const nokta = (c, renk, x, y, w = 1, h = 1) => { c.fillStyle = renk; c.fillRect(x, y, w, h); };

/** Merdiveni boyar (oda boyutunda saydam tuval). acik: kapak açık (tepede sıcak ışık), değilse tabela. */
export function merdivenBoya(c, acik) {
  const M = MERDIVEN;
  const alt = M.y + M.h;
  // İki ray: altta geniş, üstte biraz dar (duvara yaslanmış)
  const rayX = (sol, y) => Math.round(sol ? M.x + 4 + (alt - y) * 0.04 : M.x + M.w - 6 - (alt - y) * 0.04);
  if (acik) { // tavandaki kapak açık: rayların arasından sıcak ışık
    nokta(c, C.isik, rayX(true, 0) - 2, 0, rayX(false, 0) - rayX(true, 0) + 6, 3);
    nokta(c, C.isikAcik, rayX(true, 0), 0, rayX(false, 0) - rayX(true, 0) + 2, 1);
  } else {
    nokta(c, O.kiris, rayX(true, 0) - 3, 0, rayX(false, 0) - rayX(true, 0) + 8, 3); // kapalı kapak
  }
  for (let y = 0; y < alt; y++) {
    for (const sol of [true, false]) { const x = rayX(sol, y); nokta(c, O.tahtaKoyu, x, y, 2, 1); nokta(c, O.tahtaAcik, x, y, 1, 1); }
  }
  for (let y = 8; y < alt - 2; y += 9) { // basamaklar
    const x0 = rayX(true, y) + 2; const x1 = rayX(false, y);
    nokta(c, O.tahta, x0, y, x1 - x0, 2); nokta(c, O.tahtaAcik, x0, y, x1 - x0, 1);
  }
  nokta(c, R.golge, rayX(true, alt - 1) - 1, alt - 1, rayX(false, alt - 1) - rayX(true, alt - 1) + 4, 1); // ayak gölgesi
  if (acik) return;
  const T = CATI_TABELA; // ip ve tabela
  nokta(c, O.ag, T.x + 8, T.y - 6, 1, 6); nokta(c, O.ag, T.x + T.w - 9, T.y - 6, 1, 6);
  nokta(c, O.tabelaKoyu, T.x, T.y, T.w, T.h); nokta(c, O.tabela, T.x + 1, T.y + 1, T.w - 2, T.h - 2);
  nokta(c, O.tabelaAcik, T.x + 1, T.y + 1, T.w - 2, 1);
}

/** Çatı katı (kendi koordinatı, 0..w × 0..h): tek kaçış noktalı perspektif. */
export function catiyiBoya(c, w, h) {
  const A = CATI_ARKA; const V = CATI_KACIS;
  const sol = A.x; const sag = A.x + A.w; const alt = A.y + A.h; const sacak = A.y; const tepe = A.tepe; const orta = V.x;
  const alinY = (x) => tepe + (sacak - tepe) * Math.abs(x - orta) / (orta - sol); // alnın üst kenarı
  const arkada = (x, y) => x >= sol && x < sag && y < alt && y >= Math.min(sacak, alinY(x));
  const aci = (x, y) => ((Math.atan2(y - V.y, x - V.x) * 180) / Math.PI + 360) % 360;
  const aB = aci(sag, alt); const aA = aci(sol, alt); const aC = aci(sol, sacak); const aD = aci(sag, sacak);
  // Noktanın derinliği: kaçış noktasından geçen ışın, arka kenarı (P1-P2) hangi oranda geçiyor (1 kenarda, bize doğru büyür)
  const derinlik = (x, y, p1, p2) => {
    const dx = x - V.x; const dy = y - V.y; const ex = p2[0] - p1[0]; const ey = p2[1] - p1[1];
    const t = ((p1[0] - V.x) * ey - (p1[1] - V.y) * ex) / (dx * ey - dy * ex);
    return { s: 1 / t, u: (((V.x + t * dx) - p1[0]) * ex + ((V.y + t * dy) - p1[1]) * ey) / (ex * ex + ey * ey) };
  };
  const LAMBRI = 72;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (arkada(x, y)) { // alın ve dik duvar: dikey tahtalar, altta lambri
        let renk = y >= LAMBRI ? O.lambri : C.alin;
        if (y < LAMBRI && (x - sol) % 10 === 0) renk = C.alinKoyu;
        if (y >= alt - 3) renk = O.lambriKoyu;
        else if (y === LAMBRI) renk = O.lambriAcik;
        nokta(c, renk, x, y);
        continue;
      }
      const a = aci(x, y);
      if (a >= aB && a <= aA) { // zemin
        const derin = (y - alt) / (h - alt);
        nokta(c, bayer(x, y) < 0.5 - derin * 0.7 ? O.tahtaKoyu : O.tahta, x, y);
      } else if (a > aA && a <= aC) { // sol diz duvarı
        const { s, u } = derinlik(x, y, [sol, sacak], [sol, alt]);
        nokta(c, u > 0.92 ? O.lambriKoyu : ((s - 1) / 0.3) % 1 < 0.06 * s ? O.lambriKoyu : O.yanLambri, x, y);
      } else if (a < aB || a > aD) { // sağ diz duvarı
        const { s, u } = derinlik(x, y, [sag, sacak], [sag, alt]);
        nokta(c, u > 0.92 ? O.lambriKoyu : ((s - 1) / 0.3) % 1 < 0.06 * s ? O.lambriKoyu : O.yanLambri, x, y);
      } else { // eğik çatı: kaçış noktasına giden kaplama tahtaları, öne doğru seyrekleşen mertekler
        const solda = a <= 270;
        const { s, u } = solda ? derinlik(x, y, [sol, sacak], [orta, tepe]) : derinlik(x, y, [orta, tepe], [sag, sacak]);
        let renk = (u * 9) % 1 < 0.1 ? C.catiKoyu : bayer(x, y) < 0.15 ? C.catiAcik : C.cati;
        if (((s - 1) / 0.35) % 1 < 0.1 * s) renk = C.mertek;
        nokta(c, renk, x, y);
      }
    }
  }
  // Zemin tahtaları (odadaki gibi)
  const zeminde = (x, y) => y >= alt && aci(x, y) >= aB && aci(x, y) <= aA;
  let ek = alt; let ara = 3;
  while (ek < h) {
    for (let x = 0; x < w; x++) if (zeminde(x, ek)) { nokta(c, O.tahtaKoyu, x, ek); if (zeminde(x, ek + 1)) nokta(c, O.tahtaAcik, x, ek + 1); }
    ek += ara; ara += 2;
  }
  const isinX = (x0, y0, y) => V.x + (x0 - V.x) * (y - V.y) / (y0 - V.y);
  for (let xb = sol + 14; xb < sag; xb += 14) {
    for (let y = alt; y < h; y++) { const x = Math.round(isinX(xb, alt, y)); if (zeminde(x, y)) nokta(c, O.tahtaKoyu, x, y); }
  }
  // Köşe çizgileri: kaçış noktasından arka duvarın köşelerine giden ışınlar (bize doğru)
  for (const [x0, y0] of [[sol, alt], [sag, alt], [sol, sacak], [sag, sacak]]) {
    for (let k = 1; k < 8; k += 0.01) {
      const x = Math.round(V.x + (x0 - V.x) * k); const y = Math.round(V.y + (y0 - V.y) * k);
      if (x < 0 || x >= w || y < 0 || y >= h) break;
      nokta(c, R.golge, x, y);
    }
  }
  nokta(c, C.mertek, orta - 2, 0, 5, tepe + 1); // mahya kirişi (tepeden bize doğru)
  nokta(c, C.catiAcik, orta - 2, 0, 1, tepe + 1);
  for (let x = sol; x < sag; x++) { const y = Math.round(alinY(x)); if (y < sacak) nokta(c, C.mertek, x, y - 1, 1, 2); } // alın kenarı
  nokta(c, C.mertek, sol, sacak - 1, A.w, 2); // saçak kirişi
  nokta(c, R.golge, sol, alt, A.w, 1);
  // Yuvarlak pencere: gece mavisi cam, iki yıldız, ahşap çerçeve, haç kayıt
  const pc = { x: orta, y: 30 }; const r = 9;
  for (let y = -r - 1; y <= r + 1; y++) {
    for (let x = -r - 1; x <= r + 1; x++) {
      const d = Math.hypot(x, y);
      if (d <= r - 1) nokta(c, y < -2 && bayer(pc.x + x, pc.y + y) < 0.4 ? C.camAcik : C.cam, pc.x + x, pc.y + y);
      else if (d <= r + 1) nokta(c, C.mertek, pc.x + x, pc.y + y);
    }
  }
  nokta(c, C.mertek, pc.x, pc.y - r, 1, 2 * r); nokta(c, C.mertek, pc.x - r, pc.y, 2 * r, 1);
  nokta(c, C.yildiz, pc.x - 4, pc.y - 4); nokta(c, C.yildiz, pc.x + 4, pc.y + 3); nokta(c, C.yildiz, pc.x + 5, pc.y - 5);
}

/**
 * Merdiveni (oda açıkken) ve çatı katını (açıkken) dünyaya ekler; odadan sonra, süslerden önce çağır.
 * -> { merdivenKutusu (oda kapalıysa null), acKutusu (kapalıyken tabela), catiKutusu, tabelaYazisi, onPlan }
 * onPlan: merdiven ve tabelası; süslerden sonra öne getirilir (yan duvardaki süs merdivenin arkasında kalsın, 2026-12-10).
 */
export function catiCiz(sahne, dunya, { odaAcik, catiAcik }) {
  if (!odaAcik) return { merdivenKutusu: null, acKutusu: null, catiKutusu: null, onPlan: [] };
  const anahtar = `merdiven-${catiAcik ? 'acik' : 'kapali'}`;
  if (!sahne.textures.exists(anahtar)) {
    const t = sahne.textures.createCanvas(anahtar, MERDIVEN.x + MERDIVEN.w + 4, MERDIVEN.y + MERDIVEN.h + 2);
    merdivenBoya(t.context, catiAcik);
    t.refresh();
  }
  const merdiven = sahne.add.image(ODA.x * PIKSEL, ODA.y * PIKSEL, anahtar).setOrigin(0).setScale(PIKSEL);
  dunya.add(merdiven);
  const M = MERDIVEN;
  const merdivenKutusu = { x: (ODA.x + M.x) * PIKSEL, y: (ODA.y + M.y) * PIKSEL, w: M.w * PIKSEL, h: M.h * PIKSEL };
  const catiKutusu = { x: CATI.x * PIKSEL, y: CATI.y * PIKSEL, w: CATI.w * PIKSEL, h: CATI.h * PIKSEL };
  if (catiAcik) {
    if (!sahne.textures.exists('cati-kati')) {
      const t = sahne.textures.createCanvas('cati-kati', CATI.w, CATI.h);
      catiyiBoya(t.context, CATI.w, CATI.h);
      t.refresh();
    }
    dunya.add(sahne.add.image(CATI.x * PIKSEL, CATI.y * PIKSEL, 'cati-kati').setOrigin(0).setScale(PIKSEL));
    return { merdivenKutusu, acKutusu: null, catiKutusu, onPlan: [merdiven] };
  }
  const T = CATI_TABELA;
  const k = { x: (ODA.x + T.x) * PIKSEL, y: (ODA.y + T.y) * PIKSEL, w: T.w * PIKSEL, h: T.h * PIKSEL };
  const baslik = sahne.add.text(k.x + k.w / 2, k.y + 26, 'Çatı katı', { fontFamily: YAZI, fontSize: '17px', color: '#2a1608' }).setOrigin(0.5);
  const fiyat = sahne.add.text(k.x + k.w / 2 + 12, k.y + 62, String(CATI_FIYATI), { fontFamily: SAYI, fontSize: '13px', color: '#2a1608' }).setOrigin(0, 0.5).setLetterSpacing(1);
  const boy = SIKKE.boy * SIKKE.olcek;
  const sikke = sikkeKoy(sahne, fiyat.x - 8 - boy, k.y + 62 - boy / 2);
  dunya.add([baslik, fiyat, sikke.resim]);
  return { merdivenKutusu, acKutusu: k, catiKutusu, tabelaYazisi: baslik.text, onPlan: [merdiven, baslik, fiyat, sikke.resim] };
}
