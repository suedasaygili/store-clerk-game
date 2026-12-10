// Rün ekranının çizimleri, piksel sanat: keçe, bronz koruyucu tılsım, sönük rün oyukları,
// ışık mürekkebiyle yanan parçalar, sıradaki çizginin parlayan başlangıç noktası ve rün kalemi.
// Yarı saydam renk yok (pikselleme dersi).
import { PIKSEL } from '../incele/kureCiz.js';
import { bayer, pikselCizgisi } from '../incele/pikselSanat.js';
import { RUNLER, TILSIM_MERKEZ, TILSIM_YARICAP, cizgiNoktalari, esyaRunleri, esyadaMi } from './runKurallari.js';
import { RUN_ZEMINLERI } from '../../yeniEsyalar/runZeminleri.js';

export const RUN_RENK = {
  kece: '#2e5238', keceKoyu: '#294a32', keceAcik: '#34593f',
  bronzKenar: '#3b2416', bronzKoyu: '#8a5a30', bronz: '#c08040', bronzGolge: '#a86c34', bronzAcik: '#e0a060',
  oyuk: '#6a4424', oyukGolge: '#4a2c16',
  isik: '#7fe8ff', isikAcik: '#e8ffff', isikKoyu: '#2a8aa8',
  ipucu: '#ffe066', ipucuKenar: '#3b2416',
  kalem: '#cfd8e0', kalemKoyu: '#8a96a0', kalemSap: '#3a2a5a', cerceve: '#1c1410',
};
// Lanetli kolye: aynı disk, gümüş madalyon renkleriyle ve ince zincirle (Sil ve Rün ekranları)
const KOLYE_RENK = {
  ...RUN_RENK, bronzKenar: '#2a2a3a', bronzKoyu: '#7a8498', bronz: '#b8c2d0', bronzGolge: '#9aa4b8', bronzAcik: '#e6ecf4',
  oyuk: '#5a6478', oyukGolge: '#3a4050', kordon: '#9aa4b8',
};
let R = RUN_RENK;
// Eşya kendi rün oyuğu rengini verebilir (esya.runRenk, ör. parşömende solmuş mürekkep) ya da gövde kancası (ozel.renk)
const renklerAyarla = (esya, ozel) => { R = { ...(esya?.cizim === 'kolye' ? KOLYE_RENK : RUN_RENK), ...(esya?.runRenk ?? {}), ...ozel?.renk }; };
const KALEM = { x: 176, y: 104, w: 5, h: 28 }; // sanat pikseli, keçenin sağ altı

function tuval(sahne, anahtar, w, h) {
  if (sahne.textures.exists(anahtar)) sahne.textures.remove(anahtar);
  return sahne.textures.createCanvas(anahtar, w, h);
}
const nokta = (ctx, renk, x, y, w = 1, h = 1) => { ctx.fillStyle = renk; ctx.fillRect(x, y, w, h); };
const sp = (p) => ({ x: Math.floor(p.x / PIKSEL), y: Math.floor(p.y / PIKSEL) });

/** Bronz tılsım diski ve askı halkası (sanat pikseli tuvaline). */
export function tilsimiBoya(c) {
  const cx = TILSIM_MERKEZ.x / PIKSEL;
  const cy = TILSIM_MERKEZ.y / PIKSEL;
  const r = TILSIM_YARICAP / PIKSEL;
  // Askı halkası (üstte) ve kordon
  for (let y = cy - r - 10; y < cy - r + 2; y++) {
    for (let x = cx - 6; x < cx + 6; x++) {
      const u = Math.hypot(x + 0.5 - cx, y + 0.5 - (cy - r - 4));
      if (u <= 5 && u > 3) nokta(c, u > 4.3 ? R.bronzKenar : R.bronzKoyu, x, y);
    }
  }
  if (R.kordon) for (let y = 0; y < cy - r - 9; y += 2) nokta(c, R.kordon, cx - 1, y, 2, 1); // zincir
  else nokta(c, '#7a4e2c', cx - 1, 0, 2, cy - r - 9);
  // Disk: kenar, dış halka, gövde (sol üstten ışık), iç oyma çember
  for (let y = cy - r; y < cy + r; y++) {
    for (let x = cx - r; x < cx + r; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const u = Math.hypot(dx, dy);
      if (u > r) continue;
      let renk;
      if (u > r - 1) renk = R.bronzKenar;
      else if (u > r - 4) renk = R.bronzKoyu;
      else if (u > r - 6 && u <= r - 5) renk = R.oyuk;
      else {
        const isik = (-dx - dy) / (r * 1.4); // −1..1, sol üst aydınlık
        renk = isik > 0.45 && bayer(x, y) < (isik - 0.45) * 3 ? R.bronzAcik
          : isik < -0.2 && bayer(x, y) < (-isik - 0.2) * 1.5 ? R.bronzGolge : R.bronz;
      }
      nokta(c, renk, x, y);
    }
  }
  // Dış halkada küçük süs noktaları
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    nokta(c, R.bronzAcik, Math.round(cx + Math.cos(a) * (r - 2.5)), Math.round(cy + Math.sin(a) * (r - 2.5)));
  }
}

/** Rünlerin sönük oyukları: 2 sanat pikseli kalın, sağ altında gölge. */
function oyuklariBoya(c, runler = RUNLER) {
  for (const run of runler) {
    for (const cizgi of run.cizgiler) {
      const n = cizgiNoktalari(run, cizgi).map(sp);
      for (let k = 1; k < n.length; k++) {
        const pk = pikselCizgisi(n[k - 1], n[k]);
        for (const p of pk) nokta(c, R.oyukGolge, p.x + 1, p.y + 1, 2, 2);
        for (const p of pk) nokta(c, R.oyuk, p.x, p.y, 2, 2);
      }
    }
  }
}

/**
 * @param {{ kalem?: boolean, anahtar?: string, esya?: object, oyuklar?: boolean }} ayar kalem: false → masada kalem yok (Teslim);
 *   esya: kolyede gümüş renkler ve kendi rünleri; oyuklar: false → sönük rün oyukları çizilmez (Sil);
 *   ozel: yeni eşyanın { zemin(c, w, h), esyada(a), renk? } gövdesi (src/yeniEsyalar/; yoksa tılsım)
 * @returns {{ tilsimKutusu, kalemKutusu, el, eldekiniGoster(tur, n), aletiKoy(n), runleriCiz(parcalar, dolanlar, ipuclari), esyada(a) }}
 */
export function runCiz(sahne, alan, { kalem = true, anahtar = 'run', esya = null, oyuklar = true, ozel = null, altin = false } = {}) {
  ozel ??= runZeminiKancasi(esya);
  renklerAyarla(esya, ozel);
  const w = alan.w / PIKSEL;
  const h = alan.h / PIKSEL;

  // --- Keçe + tılsım + sönük oyuklar: bir kez ---
  const z = tuval(sahne, `${anahtar}-zemin`, w, h);
  const c = z.context;
  if (ozel) ozel.zemin(c, w, h);
  else tilsimZemini(c, w, h);
  if (oyuklar) oyuklariBoya(c, esyaRunleri(esya));
  // Işık mürekkebi şişesi (sol üst, süs)
  nokta(c, R.cerceve, 14, 12, 10, 12); nokta(c, R.isikKoyu, 15, 15, 8, 8); nokta(c, R.isik, 16, 16, 3, 3); nokta(c, '#7a4e2c', 17, 9, 4, 3);
  z.refresh();
  sahne.add.image(alan.x, alan.y, `${anahtar}-zemin`).setOrigin(0).setScale(PIKSEL);
  return runKatmanlari(sahne, alan, { kalem, anahtar, w, h, esyada: ozel?.esyada ?? tilsimda, bitince: ozel?.bitince, altin });
}

/** Rün kalemiyle tılsımın üstüne (ya da hemen dışına) basılıyor mu (çalışma alanı px). */
const tilsimda = (a) => Math.hypot(a.x - TILSIM_MERKEZ.x, a.y - TILSIM_MERKEZ.y) <= TILSIM_YARICAP + 20;

/** Rün grubu eşyası (src/yeniEsyalar/runZeminleri.js): keçe + kendi çizimi, kalem eşyanın alanlarında. */
function runZeminiKancasi(esya) {
  const rz = RUN_ZEMINLERI[esya?.cizim];
  if (!rz) return null;
  return {
    zemin: (c, w, h) => { keceBoya(c, w, h); rz.boya(c, esya, { golge: R.keceKoyu, tasli: true }); },
    esyada: (a) => esyadaMi(esya, a, 20),
    bitince: rz.bitince ? (ctx) => rz.bitince(ctx, esya) : null, // ör. mumun alevi
  };
}

/** Rün ekranının keçe zemini (yeni eşyalar da kendi gövdelerinin altına çizer). */
export function keceBoya(c, w, h) {
  nokta(c, R.kece, 0, 0, w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const t = ((((x * 73856093) ^ (y * 19349663)) >>> 0) % 97) / 97;
      if (t < 0.06) nokta(c, R.keceKoyu, x, y);
      else if (t > 0.96) nokta(c, R.keceAcik, x, y);
    }
  }
}

/** Keçe, tılsımın gölgesi ve tılsım. */
function tilsimZemini(c, w, h) {
  keceBoya(c, w, h);
  // Tılsımın gölgesi (keçede, sağ alt)
  const cx = TILSIM_MERKEZ.x / PIKSEL;
  const cy = TILSIM_MERKEZ.y / PIKSEL;
  const r = TILSIM_YARICAP / PIKSEL;
  for (let y = cy - r + 3; y < cy + r + 3; y++) {
    for (let x = cx - r + 3; x < cx + r + 3; x++) {
      if (Math.hypot(x + 0.5 - cx - 3, y + 0.5 - cy - 3) <= r) nokta(c, R.keceKoyu, x, y);
    }
  }
  tilsimiBoya(c);
}

/** Yanan parçalar, ipucu ve rün kalemi katmanları. */
function runKatmanlari(sahne, alan, { kalem, anahtar, w, h, esyada, bitince, altin }) {

  // --- Yanan parçalar ve ipucu: değiştikçe yeniden ---
  const y_ = tuval(sahne, `${anahtar}-isik`, w, h);
  sahne.add.image(alan.x, alan.y, `${anahtar}-isik`).setOrigin(0).setScale(PIKSEL).setDepth(1);
  /** ipuclari: sıradaki çizginin yanabilecek uç(lar)ında parlayan nokta. */
  function runleriCiz(parcalar, dolanlar, ipuclari = []) {
    const ctx = y_.context;
    ctx.clearRect(0, 0, w, h);
    const yanan = new Set(dolanlar);
    for (let i = 1; i < parcalar.length; i++) {
      if (parcalar[i].bas || !yanan.has(i) || !yanan.has(i - 1)) continue;
      for (const p of pikselCizgisi(sp(parcalar[i - 1]), sp(parcalar[i]))) {
        nokta(ctx, R.isikKoyu, p.x + 1, p.y + 1, 2, 2);
        nokta(ctx, R.isik, p.x, p.y, 2, 2);
        nokta(ctx, R.isikAcik, p.x, p.y);
      }
    }
    for (const ipucu of ipuclari) {
      const p = sp(ipucu);
      const boy = ipucu.bas ? 4 : 2;
      const o = Math.floor(boy / 2);
      nokta(ctx, R.ipucuKenar, p.x - o - 1, p.y - o - 1, boy + 2, boy + 2);
      nokta(ctx, R.ipucu, p.x - o, p.y - o, boy, boy);
    }
    if (bitince && parcalar.length && dolanlar.length >= parcalar.length) bitince(ctx); // ör. mumun alevi
    y_.refresh();
  }

  const tilsimKutusu = {
    x: alan.x + TILSIM_MERKEZ.x - TILSIM_YARICAP, y: alan.y + TILSIM_MERKEZ.y - TILSIM_YARICAP,
    w: TILSIM_YARICAP * 2, h: TILSIM_YARICAP * 2,
  };
  const api = { tilsimKutusu, runleriCiz, esyada };
  if (!kalem) return api;

  // --- Rün kalemi: masada durur, elde ucu farede ---
  // Altın rün kalemi (alet yükseltmesi, 2026-12-09): gövde altın
  const kalemAnahtari = `${anahtar}-kalem${altin ? '-altin' : ''}`;
  const kt = tuval(sahne, kalemAnahtari, KALEM.w + 2, KALEM.h + 2);
  kalemiCiz(kt.context, 1, 1, altin ? ALTIN_KALEM : R);
  kt.refresh();
  const masada = sahne.add.image(0, 0, kalemAnahtari).setOrigin(0).setScale(PIKSEL).setDepth(2);
  api.kalemResmi = masada;
  const el = sahne.add.image(0, 0, kalemAnahtari).setOrigin(0.5, 1).setScale(PIKSEL).setDepth(3).setVisible(false);
  api.el = el;
  /** tur: 'bos' | 'kalem'; n: fare (oyun koordinatı) ya da null (alanın dışında). */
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

/** Rün kalemi (dik, ucu altta): gümüş gövde, mor sap, ışık mürekkebi uç. */
const ALTIN_KALEM = { ...R, kalem: '#f0c848', kalemKoyu: '#a87818' };
function kalemiCiz(c, x0, y0, R) {
  const { w, h } = KALEM;
  nokta(c, R.cerceve, x0 - 1, y0, w + 2, h - 5);
  nokta(c, R.kalemSap, x0, y0 + 1, w, 9);
  nokta(c, R.isik, x0 + 2, y0 + 3, 1, 4); // sapta küçük rün
  nokta(c, R.kalem, x0, y0 + 10, w, h - 16);
  nokta(c, R.kalemKoyu, x0 + w - 2, y0 + 10, 2, h - 16);
  nokta(c, R.cerceve, x0, y0 + h - 6, w, 1);
  nokta(c, R.kalemKoyu, x0 + 1, y0 + h - 5, w - 2, 2);
  nokta(c, R.isikKoyu, x0 + 1, y0 + h - 3, w - 2, 1);
  nokta(c, R.isik, x0 + 2, y0 + h - 2, 1, 2);
}
