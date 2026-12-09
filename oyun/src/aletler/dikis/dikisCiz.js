// Dikiş ekranının çizimleri, piksel sanat (4×): keçe, koyu mavi büyülü pelerin, dikey yırtık, iki yanında 5'er delik,
// gümüş iplikle atılmış dikişler; masada iğne ve iplik makarası. Yarı saydam renk yok.
import { PIKSEL } from '../incele/kureCiz.js';
import { bayer, pikselCizgisi } from '../incele/pikselSanat.js';
import { DELIKLER, PELERIN_YERLERI } from './dikisKurallari.js';

export const DIKIS_RENK = {
  kece: '#2e5238', keceKoyu: '#294a32', kontur: '#1b1020',
  kumasAcik: '#4a5ab0', kumas: '#2e3a80', kumasKoyu: '#1e2658', astar: '#6a2a5a',
  toka: '#e0a83a', tokaAcik: '#ffe08a',
  delik: '#0e0a18', delikKenar: '#5a6ac0', ipucu: '#ffe066',
  iplik: '#dfe6f4', iplikKoyu: '#9aa4b8', gumus: '#cfd8e0', gumusKoyu: '#8a96a0', tahta: '#a0683a', tahtaKoyu: '#6a4424',
};
const R = DIKIS_RENK;
const nokta = (c, renk, x, y, w = 1, h = 1) => { c.fillStyle = renk; c.fillRect(x, y, w, h); };

// Sanat pikseli: yırtık x=100, delikler iki yanında
export const YIRTIK = { x: 100, ust: 38, alt: 104 };
export const delikYeri = (i) => PELERIN_YERLERI[i];
export const YAKA = { x: 76, y: 10, w: 48, h: 7 }; // astar konturla birlikte
// Uçan süpürge (Morla Teyze): sap üstte, kırmızı bağ, ortadan yarılmış çalı demeti; delikler demetin iki yanında
export const SAP_NOKTASI = { x: 100, y: 20 }; // testin bakacağı sap pikseli (#7a4a2a)
const SUPURGE = { sap: '#7a4a2a', sapAcik: '#9a6a3a', bag: '#a83030', bagAcik: '#d04848', cali: '#d8b060', caliAcik: '#ecd088', caliKoyu: '#a88040', yarik: '#5a3a18' };
export const IGNE = { w: 18, h: 5 };
export const MAKARA = { w: 12, h: 14 };

function tuval(sahne, anahtar, w, h) {
  if (sahne.textures.exists(anahtar)) sahne.textures.remove(anahtar);
  return sahne.textures.createCanvas(anahtar, w, h);
}

/** Uçan süpürge: sap, bağ, yarık çalı demeti (yarık pelerindeki yırtığın yerinde). */
function supurgeyiBoya(c) {
  const S = SUPURGE;
  nokta(c, R.kontur, 97, 0, 6, 37); nokta(c, S.sap, 98, 0, 4, 36); nokta(c, S.sapAcik, 98, 0, 1, 36);
  for (let y = 40; y < 126; y++) { // demet: aşağı genişler, alt uçlar düzensiz
    const yari = Math.round(12 + (y - 40) * 0.26);
    if (y > 112 && ((y * 7) % 5) < (y - 112) / 3) continue;
    nokta(c, R.kontur, 100 - yari - 1, y, yari * 2 + 2, 1);
    for (let x = 100 - yari; x < 100 + yari; x++) nokta(c, (x * 3 + (y >> 2)) % 5 === 0 ? S.caliKoyu : x < 100 - yari + 3 ? S.caliAcik : S.cali, x, y);
  }
  for (let x = 86; x < 126; x += 6) nokta(c, S.cali, x - 14 + ((x * 5) % 7), 126, 1, 2); // dökülen çalılar
  nokta(c, R.kontur, 86, 35, 28, 7); nokta(c, S.bag, 87, 36, 26, 5); nokta(c, S.bagAcik, 87, 36, 26, 1); // bağ
  for (let y = YIRTIK.ust; y < YIRTIK.alt; y++) { // demetin ortasındaki yarık
    const kay = [0, 1, 1, 0, -1, -1][y % 6];
    nokta(c, R.kontur, YIRTIK.x - 2 + kay, y, 4, 1);
    nokta(c, S.yarik, YIRTIK.x - 1 + kay, y, 2, 1);
  }
}

/** Keçe (eşyanın altındaki yeşil örtü). */
export function keceyiBoya(c, w, h) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) nokta(c, bayer(x, y) < 0.18 ? R.keceKoyu : R.kece, x, y);
}

/** Delikler: koyu nokta, çevresinde kenar rengi (yeni eşyalar kendi rengini verir). */
export function delikleriBoya(c, yerler, kenar = R.kontur) {
  for (const { x, y } of yerler) { nokta(c, kenar, x - 1, y - 1, 3, 3); nokta(c, R.delik, x, y, 1, 1); }
}

/** Dikişler: ardışık dikilen delikler arasında iplik; gevşek dikiş ortadan aşağı sarkar. */
export function dikisleriBoya(c, yerler, dikilenler, gevsekler = [], iplik = R.iplik) {
  for (let k = 1; k < dikilenler.length; k++) {
    const a = yerler[dikilenler[k - 1]];
    const b = yerler[dikilenler[k]];
    const orta = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + (gevsekler.includes(k) ? 4 : 0) };
    for (const [p, q] of [[a, orta], [orta, b]]) {
      for (const n of pikselCizgisi(p, q)) { nokta(c, R.kontur, n.x, n.y + 1, 1, 1); nokta(c, iplik, n.x, n.y, 1, 1); }
    }
  }
}

/** Keçe, pelerin (yaka, toka, kıvrımlar), yırtık ve delikler. sekil 'supurge': pelerin yerine uçan süpürge.
 *  ozel: yeni eşyanın kendi çizimi ({ boya(c), yerler, delikKenar }; src/yeniEsyalar/). */
function zeminiBoya(c, w, h, asagi = 0, sekil = 'pelerin', ozel = null) {
  keceyiBoya(c, w, h);
  c.save();
  c.translate(0, asagi); // keçe yerinde, pelerin aşağı kayar (Teslim'de yaka balonun altında kalmasın)
  if (ozel) {
    ozel.boya(c);
    delikleriBoya(c, ozel.yerler, ozel.delikKenar);
    c.restore();
    return;
  }
  if (sekil === 'supurge') {
    supurgeyiBoya(c);
    for (let i = 0; i < DELIKLER.length; i++) {
      const { x, y } = delikYeri(i);
      nokta(c, R.kontur, x - 1, y - 1, 3, 3);
      nokta(c, R.delik, x, y, 1, 1);
    }
    c.restore();
    return;
  }
  // Pelerin: yukarıda dar (omuz), aşağı genişleyen yamuk
  for (let y = 14; y < 130; y++) {
    const yari = Math.round(24 + (y - 14) * 0.42);
    const sol = 100 - yari;
    const sag = 100 + yari;
    nokta(c, R.kontur, sol - 1, y, sag - sol + 2, 1);
    for (let x = sol; x < sag; x++) {
      const kivrim = Math.sin((x - sol) / 7) > 0.75 ? R.kumasKoyu : null; // dikey kıvrımlar
      const renk = kivrim ?? (x < sol + 4 ? R.kumasAcik : x > sag - 5 ? R.kumasKoyu : R.kumas);
      nokta(c, renk, x, y);
    }
  }
  nokta(c, R.kontur, 57, 129, 87, 2);
  // Yaka (astar) ve altın toka
  nokta(c, R.kontur, YAKA.x, YAKA.y, YAKA.w, YAKA.h); nokta(c, R.astar, YAKA.x + 1, YAKA.y + 1, YAKA.w - 2, YAKA.h - 2);
  nokta(c, R.kontur, 96, 12, 8, 6); nokta(c, R.toka, 97, 13, 6, 4); nokta(c, R.tokaAcik, 97, 13, 2, 1);
  // Yırtık: zikzaklı koyu yarık (altından keçe değil, astarın koyusu görünür)
  for (let y = YIRTIK.ust; y < YIRTIK.alt; y++) {
    const kay = [0, 1, 1, 0, -1, -1][y % 6];
    nokta(c, R.kontur, YIRTIK.x - 2 + kay, y, 4, 1);
    nokta(c, '#3a1030', YIRTIK.x - 1 + kay, y, 2, 1);
  }
  for (let i = 0; i < DELIKLER.length; i++) {
    const { x, y } = delikYeri(i);
    nokta(c, R.delikKenar, x - 1, y - 1, 3, 3);
    nokta(c, R.delik, x, y, 1, 1);
  }
  c.restore();
}

/** İğne (yatay, solda göz) — iplikli ise gözden sarkan gümüş iplik. */
function igneyiBoya(c, iplikli) {
  nokta(c, R.kontur, 0, 1, 17, 3);
  nokta(c, R.gumus, 1, 2, 15, 1);
  nokta(c, R.gumusKoyu, 12, 2, 4, 1);
  nokta(c, R.kontur, 16, 2, 2, 1); // uç
  nokta(c, R.delik, 2, 2, 2, 1); // göz
  if (iplikli) { nokta(c, R.iplik, 3, 3, 1, 2); nokta(c, R.iplik, 0, 4, 3, 1); nokta(c, R.iplik, 1, 0, 1, 2); }
}

/** İplik makarası: tahta uçlar, gümüş iplik sargısı. */
function makarayiBoya(c) {
  nokta(c, R.kontur, 0, 0, 12, 3); nokta(c, R.tahta, 1, 1, 10, 1);
  nokta(c, R.kontur, 0, 11, 12, 3); nokta(c, R.tahtaKoyu, 1, 12, 10, 1);
  nokta(c, R.kontur, 1, 3, 10, 8);
  for (let y = 3; y < 11; y++) nokta(c, y % 2 ? R.iplik : R.iplikKoyu, 2, y, 8, 1);
  nokta(c, '#ffffff', 3, 4, 1, 1);
}

/**
 * Çalışma alanını kurar. asagi: pelerin kaç sanat pikseli aşağıda çizilsin (Teslim'de balonun altından çıksın diye). Dönüş: { igne, makara, ciz({ dikilenler, iplik, gevsekler }) }.
 * igne/makara: ölçek 4 Phaser görüntüleri; ciz: dikişleri ve ilk deliğin ipucunu yeniden çizer.
 */
export function dikisCiz(sahne, alan, { aletler = true, anahtar = 'dikis', asagi = 0, sekil = 'pelerin', ozel = null } = {}) {
  const w = alan.w / PIKSEL;
  const h = alan.h / PIKSEL;
  const yer = (i) => (ozel?.yerler ?? PELERIN_YERLERI)[i];
  const zemin = tuval(sahne, `${anahtar}-zemin`, w, h);
  zeminiBoya(zemin.context, w, h, asagi, sekil, ozel);
  zemin.refresh();
  sahne.add.image(alan.x, alan.y, `${anahtar}-zemin`).setOrigin(0).setScale(PIKSEL);
  const ust = tuval(sahne, `${anahtar}-ust`, w, h);
  sahne.add.image(alan.x, alan.y, `${anahtar}-ust`).setOrigin(0).setScale(PIKSEL).setDepth(1);
  let igne = null;
  let makara = null;
  if (aletler) {
    // Değişmeyen alet dokuları bir kez üretilir (yeniden başlatınca silip kurmak, kullanılan dokuyu bozuyordu)
    const birKez = (ad, w2, h2, boya) => {
      if (sahne.textures.exists(`${anahtar}-${ad}`)) return;
      const t = sahne.textures.createCanvas(`${anahtar}-${ad}`, w2, h2);
      boya(t.context);
      t.refresh();
    };
    birKez('igne', IGNE.w, IGNE.h, (c) => igneyiBoya(c, false));
    birKez('igne-iplik', IGNE.w, IGNE.h, (c) => igneyiBoya(c, true));
    birKez('makara', MAKARA.w, MAKARA.h, makarayiBoya);
    igne = sahne.add.image(0, 0, `${anahtar}-igne`).setScale(PIKSEL).setDepth(3);
    makara = sahne.add.image(0, 0, `${anahtar}-makara`).setScale(PIKSEL).setDepth(2);
  }
  return {
    igne,
    makara,
    /** iplik: iğneye iplik geçti mi (ilk deliğin ipucu yalnız o zaman); gevsekler: gevşek dikişin bittiği delikler. */
    ciz({ dikilenler, iplik, gevsekler = [] }) {
      const c = ust.context;
      c.clearRect(0, 0, w, h);
      c.save();
      c.translate(0, asagi);
      if (igne) igne.setTexture(`${anahtar}-${iplik ? 'igne-iplik' : 'igne'}`);
      if (iplik && dikilenler.length === 0) { // yalnız ilk delik parlar; sonrası kuraldan bulunur
        const { x, y } = yer(0);
        for (const [dx, dy] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) nokta(c, R.ipucu, x + dx, y + dy, 1, 1);
      }
      dikisleriBoya(c, ozel?.yerler ?? PELERIN_YERLERI, dikilenler, gevsekler, ozel?.iplik);
      c.restore();
      ust.refresh();
    },
  };
}
