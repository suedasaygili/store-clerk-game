// Tezgâh sahnesi (tezgâh arkasından bakış, Sueda'nın seçtiği A görünümü), piksel sanat:
// taş duvar, ortada kemerli pencere ve müşteri silueti, solda müşterilerden gelen eşyaların rafı,
// pencerenin iki yanında gelen/hazır tepsileri, önde dört tamir köşesi (cam açık, üçü kilitli).
import { PIKSEL } from '../aletler/incele/kureCiz.js';
import { bayer } from '../aletler/incele/pikselSanat.js';

export const TEZGAH_RENK = {
  duvar: '#2a2440', harc: '#1c1730', tugla: '#332b4a',
  cerceve: '#a0683a', cerceveKoyu: '#5a3820', gok: '#2f5a8a', gokKoyu: '#264870', yildiz: '#cfe8f0', siluet: '#120f1c',
  tezgahUst: '#c08040', tezgahAcik: '#e0a060', golge: '#3b2416',
  cam: '#8a5a30', camKoyu: '#7a4e28', kilitli: '#3b2a20', kilitliKoyu: '#2e2118', ayrac: '#1c1410',
  kilit: '#8a8299', kilitKoyu: '#5a5466', tepsi: '#7a5a2a', tepsiKenar: '#b08a4a',
  raf: '#5a3820', rafAcik: '#7a4e2c', kure: '#9fd0f0', kureKoyu: '#4a7aa8', kureAcik: '#ffffff', ayak: '#5a3820',
};
const R = TEZGAH_RENK;

// Sanat pikseli cinsinden yerler (alan 200×140)
const PENCERE = { x: 78, y: 8, w: 44, h: 50 };
const TEZGAH_UST = 58;
const ON = 64; // köşelerin başladığı satır
export const KOSE_SINIRLARI = [[0, 68], [68, 112], [112, 156], [156, 200]];
const GELEN = { x: 60, y: 54, w: 16, h: 4 };
const HAZIR = { x: 124, y: 54, w: 16, h: 4 };
const ESYA = { w: 12, h: 14 }; // küre + küçük ayak ya da tılsım
const RAF_SATIRLARI = [26, 44];
const RAF_YUVALARI = [10, 28, 46]; // her satırda üç eşya

function tuval(sahne, anahtar, w, h) {
  if (sahne.textures.exists(anahtar)) sahne.textures.remove(anahtar);
  return sahne.textures.createCanvas(anahtar, w, h);
}
const nokta = (ctx, renk, x, y, w = 1, h = 1) => { ctx.fillStyle = renk; ctx.fillRect(x, y, w, h); };

/**
 * esyalar: { pencere: eşya|null, raf: eşya[], tepsi: eşya|null, hazir: eşya|null }
 * @returns {{ pencereKutusu, gelenTepsisi, koseKutulari, runAletIsareti, pencereEsyaKutusu, tepsiKutusu, rafKutulari }} oyun koordinatında
 */
export function tezgahCiz(sahne, alan, koseler, esyalar = {}) {
  const w = alan.w / PIKSEL;
  const h = alan.h / PIKSEL;
  const oyun = (k, pay = 0) => ({
    x: alan.x + (k.x - pay) * PIKSEL, y: alan.y + (k.y - pay) * PIKSEL, w: (k.w + 2 * pay) * PIKSEL, h: (k.h + 2 * pay) * PIKSEL,
  });
  const t = tuval(sahne, 'tezgah-sahne', w, h);
  const c = t.context;

  // Taş duvar: tuğla sıraları, harç, bazı tuğlaların üstü açık
  nokta(c, R.duvar, 0, 0, w, TEZGAH_UST);
  for (let y = 0; y < TEZGAH_UST; y += 7) {
    nokta(c, R.harc, 0, y, w, 1);
    const kay = (y / 7) % 2 ? 6 : 0;
    for (let x = -kay; x < w; x += 12) {
      nokta(c, R.harc, x, y, 1, 7);
      if (((x * 7 + y * 3) >>> 0) % 5 === 0) nokta(c, R.tugla, x + 1, y + 1, 11, 1);
    }
  }
  // Sol raf: müşterilerden gelen, sırası bekleyen eşyalar (Sueda: raftan seçilsin)
  for (const ry of RAF_SATIRLARI) { nokta(c, R.raf, 6, ry, 56, 3); nokta(c, R.rafAcik, 6, ry, 56, 1); nokta(c, R.golge, 6, ry + 3, 56, 1); }
  // Sağ dolap (kilitli köşelerin malzemesi, kapalı)
  nokta(c, R.golge, 138, 8, 56, 38); nokta(c, R.kilitliKoyu, 140, 10, 52, 34); nokta(c, R.ayrac, 165, 10, 2, 34);

  // Pencere: kemer, gece göğü, yıldızlar, müşteri silueti
  const P = PENCERE;
  const kemerR = P.w / 2;
  const kx = P.x + kemerR;
  for (let y = P.y; y < P.y + P.h; y++) {
    for (let x = P.x; x < P.x + P.w; x++) {
      const kemerde = y < P.y + kemerR && Math.hypot(x + 0.5 - kx, y + 0.5 - (P.y + kemerR)) > kemerR;
      if (kemerde) continue;
      const kenar = x < P.x + 2 || x >= P.x + P.w - 2 || (y < P.y + kemerR && Math.hypot(x + 0.5 - kx, y + 0.5 - (P.y + kemerR)) > kemerR - 2);
      nokta(c, kenar ? R.cerceve : (bayer(x, y) < (y - P.y) / P.h * 0.5 ? R.gokKoyu : R.gok), x, y);
    }
  }
  for (const [x, y] of [[88, 14], [110, 18], [94, 21], [116, 26]]) nokta(c, R.yildiz, x, y);
  // Siluet: baş ve omuzlar
  for (let y = 20; y < P.y + P.h; y++) {
    for (let x = P.x + 2; x < P.x + P.w - 2; x++) {
      const bas = Math.hypot(x + 0.5 - kx, y + 0.5 - 27) < 6;
      const govde = y >= 36 && Math.abs(x + 0.5 - kx) < 8 + (y - 36) * 0.6 && Math.hypot((x + 0.5 - kx) / 1.6, y + 0.5 - 48) < 12.5;
      if (bas || govde) nokta(c, R.siluet, x, y);
    }
  }
  nokta(c, R.yildiz, kx - 3, 26); nokta(c, R.yildiz, kx + 2, 26); // gözler
  nokta(c, R.cerceveKoyu, P.x - 2, P.y + P.h - 1, P.w + 4, 2); // pencere eşiği

  // Tezgâhın üstü ve tepsiler
  nokta(c, R.tezgahUst, 0, TEZGAH_UST, w, ON - TEZGAH_UST);
  nokta(c, R.tezgahAcik, 0, TEZGAH_UST, w, 1);
  nokta(c, R.golge, 0, ON - 1, w, 1);
  for (const tp of [GELEN, HAZIR]) { nokta(c, R.tepsiKenar, tp.x - 1, tp.y, tp.w + 2, tp.h); nokta(c, R.tepsi, tp.x, tp.y + 1, tp.w, tp.h - 2); }

  // Dört köşe: cam açık (aletler sırayla), diğerleri kilitli (asma kilit)
  const koseKutulari = koseler.map((k, i) => {
    const [x0, x1] = KOSE_SINIRLARI[i];
    if (k.acik) {
      for (let y = ON; y < h; y++) for (let x = x0; x < x1; x++) nokta(c, bayer(x, y) < Math.max(0, (y - ON) / (h - ON) - 0.5) ? R.camKoyu : R.cam, x, y);
    } else {
      nokta(c, R.kilitli, x0, ON, x1 - x0, h - ON);
      const mx = Math.round((x0 + x1) / 2);
      nokta(c, R.kilitKoyu, mx - 3, ON + 22, 6, 1); nokta(c, R.kilitKoyu, mx - 3, ON + 22, 1, 4); nokta(c, R.kilitKoyu, mx + 2, ON + 22, 1, 4);
      nokta(c, R.kilit, mx - 4, ON + 26, 8, 7); nokta(c, R.kilitKoyu, mx, ON + 28, 1, 3);
    }
    if (i > 0) nokta(c, R.ayrac, x0, ON, 1, h - ON);
    return { id: k.id, kutu: oyun({ x: x0, y: ON, w: x1 - x0, h: h - ON }) };
  });
  aletleriCiz(c);
  const runAcik = koseler.find((k) => k.id === 'run')?.acik;
  const runIsareti = runAcik ? runAletleriniCiz(c) : null;
  t.refresh();
  sahne.add.image(alan.x, alan.y, 'tezgah-sahne').setOrigin(0).setScale(PIKSEL);

  // Eşyalar (kristal küre ya da tılsım): her biri kendi küçük dokusu; pencerede, rafta, gelen tepsisinde
  const dokuAnahtari = (e) => {
    const anahtar = `tezgah-esya-${e.id}`;
    if (!sahne.textures.exists(anahtar)) {
      const et = sahne.textures.createCanvas(anahtar, ESYA.w, ESYA.h);
      if (e.kure) kureyiCiz(et.context); else tilsimiCiz(et.context);
      et.refresh();
    }
    return anahtar;
  };
  const resimler = {};
  const koy = (e, sx, sy, ad = null) => {
    const r = sahne.add.image(alan.x + sx * PIKSEL, alan.y + sy * PIKSEL, dokuAnahtari(e)).setOrigin(0).setScale(PIKSEL).setDepth(2);
    if (ad) resimler[ad] = r;
    return oyun({ x: sx, y: sy, w: ESYA.w, h: ESYA.h }, 1);
  };
  const api = { pencereKutusu: oyun(PENCERE), gelenTepsisi: oyun(GELEN), koseKutulari };
  if (runIsareti) api.runAletIsareti = { x: alan.x + (runIsareti.x + 0.5) * PIKSEL, y: alan.y + (runIsareti.y + 0.5) * PIKSEL };
  const { pencere = null, raf = [], tepsi = null, hazir = null } = esyalar;
  api.pencereEsyaKutusu = pencere ? koy(pencere, kx - ESYA.w / 2, P.y + P.h - ESYA.h - 1) : null;
  api.tepsiKutusu = tepsi ? koy(tepsi, GELEN.x + (GELEN.w - ESYA.w) / 2, GELEN.y - ESYA.h + 2) : null;
  api.hazirKutusu = hazir ? koy(hazir, HAZIR.x + (HAZIR.w - ESYA.w) / 2, HAZIR.y - ESYA.h + 2, 'hazir') : null;
  api.hazirResmi = resimler.hazir ?? null;
  // Elde taşınan hazır eşya (Sueda: hazır eşya elle alınıp müşteriye verilsin): fareyi izler
  api.elResmi = hazir ? sahne.add.image(0, 0, dokuAnahtari(hazir)).setScale(PIKSEL).setDepth(6).setVisible(false) : null;
  api.rafKutulari = raf.slice(0, RAF_SATIRLARI.length * RAF_YUVALARI.length).map((e, i) => ({
    id: e.id,
    kutu: koy(e, RAF_YUVALARI[i % RAF_YUVALARI.length], RAF_SATIRLARI[Math.floor(i / RAF_YUVALARI.length)] - ESYA.h),
  }));
  return api;
}

// Sueda: aletler tek sıra değil, tezgâhın yüzeyine dağınık ve daha büyük.
const R_KON = (c, renk, cx, cy, r) => {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r) nokta(c, renk, cx + x, cy + y);
};

/** Cam köşesinin aletleri, tezgâha dağınık: büyüteç (sol üst), kıskaç, alev lambası, parlatma tablası. */
function aletleriCiz(c) {
  // büyüteç: çerçeveli mercek ve çapraz sap
  R_KON(c, R.golge, 13, 76, 7);
  R_KON(c, R.ayrac, 12, 75, 7); R_KON(c, '#b08a4a', 12, 75, 6); R_KON(c, '#7a9aa8', 12, 75, 4); R_KON(c, '#cfe8f0', 11, 74, 3);
  nokta(c, '#ffffff', 9, 72, 2, 1);
  for (let k = 0; k < 7; k++) { nokta(c, R.ayrac, 17 + k, 80 + k, 3, 2); nokta(c, '#7a4e2c', 18 + k, 80 + k, 1, 1); }
  // kıskaç: taban, iki direk, vida mili, ahşap çeneler
  nokta(c, R.golge, 37, 87, 22, 2);
  nokta(c, '#5a5466', 36, 84, 22, 4); nokta(c, '#8a8299', 36, 84, 22, 1);
  nokta(c, '#8a8299', 37, 70, 3, 14); nokta(c, '#8a8299', 54, 70, 3, 14); nokta(c, '#5a5466', 39, 70, 1, 14); nokta(c, '#5a5466', 56, 70, 1, 14);
  nokta(c, '#cfc6dc', 40, 73, 14, 1);
  nokta(c, '#a0683a', 40, 76, 4, 6); nokta(c, '#a0683a', 50, 76, 4, 6); nokta(c, '#e0a060', 40, 76, 4, 1); nokta(c, '#e0a060', 50, 76, 4, 1);
  // alev lambası: pirinç kaide, mor büyü alevi
  nokta(c, R.golge, 7, 110, 14, 2);
  nokta(c, '#7a5a2a', 8, 106, 12, 4); nokta(c, '#b08a4a', 8, 106, 12, 1); nokta(c, '#7a5a2a', 12, 103, 4, 3);
  nokta(c, '#f08a3a', 11, 96, 6, 7); nokta(c, '#ffe066', 12, 98, 4, 5); nokta(c, '#ffffff', 13, 100, 2, 2);
  nokta(c, '#c9a6ff', 13, 93, 2, 3); nokta(c, '#c9a6ff', 12, 95, 1, 1);
  // parlatma tablası: tepsi, mor bez, toz kavanozu
  nokta(c, R.golge, 29, 127, 24, 2);
  nokta(c, '#5a3820', 28, 119, 24, 8); nokta(c, '#7a4e2c', 28, 119, 24, 1);
  nokta(c, '#a77ad8', 30, 120, 12, 5); nokta(c, '#8a5ab8', 30, 124, 12, 1);
  nokta(c, R.ayrac, 43, 114, 7, 9); nokta(c, '#4fd1c5', 44, 116, 5, 6); nokta(c, '#9a6a3c', 44, 113, 5, 2);
}

/** Rün köşesinin aletleri, tezgâha dağınık: rün kalemi (üst), ışık mürekkebi şişesi (sağ), taş tabla (sol alt). Şişedeki ışık pikselini döner. */
function runAletleriniCiz(c) {
  // rün kalemi: çapraz, mor sap, gümüş gövde, ışık uç
  for (let k = 0; k < 18; k++) {
    const x = 74 + k;
    const y = 68 + Math.floor(k / 3);
    nokta(c, R.golge, x + 1, y + 2, 1, 1);
    nokta(c, k < 6 ? '#3a2a5a' : k < 16 ? '#cfd8e0' : '#7fe8ff', x, y, 1, 2);
  }
  nokta(c, '#7fe8ff', 77, 69, 1, 1);
  // ışık mürekkebi şişesi
  nokta(c, R.golge, 99, 99, 12, 2);
  nokta(c, R.ayrac, 99, 84, 11, 15); nokta(c, '#2a8aa8', 100, 88, 9, 10); nokta(c, '#7fe8ff', 101, 89, 4, 4); nokta(c, '#e8ffff', 101, 89, 1, 1);
  nokta(c, '#7a4e2c', 101, 80, 7, 4); nokta(c, '#9a6a3c', 101, 80, 7, 1);
  // taş tabla, üstünde rün
  nokta(c, R.golge, 74, 122, 22, 2);
  nokta(c, '#6e6684', 72, 106, 22, 16); nokta(c, '#8a8299', 72, 106, 22, 1); nokta(c, '#4a4460', 72, 121, 22, 1);
  nokta(c, '#3a3450', 82, 109, 2, 10); nokta(c, '#3a3450', 78, 109, 4, 2); nokta(c, '#3a3450', 84, 109, 4, 2); nokta(c, '#3a3450', 79, 113, 8, 1);
  return { x: 102, y: 90 };
}

/** Küçük kristal küre ayağıyla (ESYA boyutunda). */
function kureyiCiz(c) {
  for (let y = 0; y < 11; y++) {
    for (let x = 0; x < 12; x++) {
      const u = Math.hypot(x + 0.5 - 6, y + 0.5 - 5.5);
      if (u > 5.5) continue;
      nokta(c, u > 4.6 ? R.siluet : x + y < 9 ? R.kure : R.kureKoyu, x, y);
    }
  }
  nokta(c, R.kureAcik, 3, 3, 2, 2);
  nokta(c, R.siluet, 2, 10, 8, 4); nokta(c, R.ayak, 3, 11, 6, 2); nokta(c, '#b08a4a', 3, 10, 6, 1);
}

/** Küçük koruyucu tılsım (ESYA boyutunda): kordon, bronz disk, sönük rün izleri. Ortası bronz. */
function tilsimiCiz(c) {
  nokta(c, '#7a4e2c', 5, 0, 2, 3); // kordon
  for (let y = 2; y < 14; y++) {
    for (let x = 0; x < 12; x++) {
      const u = Math.hypot(x + 0.5 - 6, y + 0.5 - 8);
      if (u > 5.8) continue;
      nokta(c, u > 4.9 ? R.golge : u > 4 ? R.cam : x + y < 10 ? R.tezgahAcik : R.tezgahUst, x, y);
    }
  }
  nokta(c, '#6a4424', 3, 6, 1, 3); nokta(c, '#6a4424', 8, 6, 1, 3); nokta(c, '#6a4424', 5, 10, 2, 1); // sönük rünler
}
