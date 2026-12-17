// Açılış ekranının piksel çizimi (taslak: proje klasörü acilis-ekrani/). Her şey küçük tuvallere çizilir ve büyütülür.
import { RENK, YAZI } from '../ayarlar.js';
import { PALET, kureyiBoya, pikselCizgisi } from '../aletler/incele/pikselSanat.js';
import { CATLAK_RENGI, DIKIS_RENGI } from '../aletler/incele/kureCiz.js';
import { catlakYolu, logoyuBol } from './acilisKurallari.js';

export const PIKSEL = 4; // arka plan ve küre
export const LOGO_PIKSEL = 2; // logo daha ince: yazı okunur kalsın
export const AD = 'Mostly Unbroken';

const R = {
  ...RENK, golgeYazi: '#3a2a4a', catlakGolge: '#1f3560', dikisGolge: '#7a4a1a',
  duvar: '#2a2440', harc: '#1c1730', tugla: '#332b4a', cerceve: '#a0683a', cerceveKoyu: '#5a3820', gok: '#2f5a8a', gokKoyu: '#264870',
  yildiz: '#cfe8f0', ay: '#f4ecd0', siluet: '#1d2a48', tezgahUst: '#c08040', tezgahAcik: '#e0a060', golge: '#3b2416',
  ten: '#f2c39b', tenKoyu: '#b06a50', tenAcik: '#ffd9b8', kol: '#4a3a6a', kolKoyu: '#2e2448', kolAcik: '#6a5a8a',
};
const CATLAK_RENK = { catlak: CATLAK_RENGI, dikis: DIKIS_RENGI, dikisGolge: R.dikisGolge };

const nokta = (c, renk, x, y, w = 1, h = 1) => { c.fillStyle = renk; c.fillRect(x, y, w, h); };
function tuval(sahne, anahtar, w, h) {
  if (sahne.textures.exists(anahtar)) sahne.textures.remove(anahtar);
  const t = sahne.textures.createCanvas(anahtar, w, h);
  t.context.imageSmoothingEnabled = false;
  return t;
}

/**
 * Logo dokusu (sanat pikseli LOGO_PIKSEL). boy: yazının ekrandaki px boyu; satir: 1 ya da 2 ("Mostly" / "Unbroken").
 * evre: imzaEvresi değerleri. -> { anahtar, w, h } (ekran px)
 */
export function logoDokusu(sahne, anahtar, { boy, satir = 1, evre }) {
  const a = Math.round(boy / LOGO_PIKSEL);
  const satirlar = satir === 2 ? ['Mostly', 'Unbroken'] : [AD];
  const font = `700 ${a}px ${YAZI}`;
  const olc = document.createElement('canvas').getContext('2d');
  olc.font = font;
  const sh = Math.round(a * 1.05);
  const gw = Math.ceil(Math.max(...satirlar.map((s) => olc.measureText(s).width))) + 8;
  const gh = sh * satirlar.length + 8;
  // Yazıyı ayrı bir tuvalde maske olarak çiz
  const m = document.createElement('canvas');
  m.width = gw; m.height = gh;
  const mc = m.getContext('2d');
  mc.font = font; mc.textBaseline = 'top'; mc.fillStyle = '#fff';
  satirlar.forEach((s, i) => mc.fillText(s, 3, 3 + i * sh));
  const veri = mc.getImageData(0, 0, gw, gh).data;
  const maske = { w: gw, h: gh, dolu: (x, y) => x >= 0 && y >= 0 && x < gw && y < gh && veri[(y * gw + x) * 4 + 3] > 110 };
  // Çatlak yalnız "Unbroken"da: tek satırda "Mostly "den sonra, iki satırda ikinci satır boyunca
  const solX = 3 + (satir === 2 ? 0 : Math.round(olc.measureText('Mostly ').width)) - 1;
  const sagX = 3 + Math.round(olc.measureText(satirlar[satirlar.length - 1]).width) + 1;
  const orta = 3 + (satirlar.length - 1) * sh + Math.round(a * 0.55);
  const { harf, catlak } = logoyuBol(maske, catlakYolu(solX, sagX, orta), evre);

  const UST = 3; // dikişte kalkan parça tuvalden taşmasın
  const t = tuval(sahne, anahtar, gw, gh + UST + 3);
  const c = t.context;
  for (const p of harf) nokta(c, R.golgeYazi, p.x, p.y + UST + 2);
  for (const p of harf) nokta(c, R.yazi, p.x, p.y + UST);
  for (const p of catlak) {
    if (p.renk === 'catlak') nokta(c, R.catlakGolge, p.x, p.y + UST + 1);
    nokta(c, CATLAK_RENK[p.renk], p.x, p.y + UST);
  }
  t.refresh();
  return { anahtar, w: gw * LOGO_PIKSEL, h: (gh + UST + 3) * LOGO_PIKSEL };
}

// Ana menünün sağındaki pencere (sanat pikseli; ekran 330×160)
export const PENCERE = { x: 150, y: 10, w: 164, h: 128 };
export const KURE = { x: PENCERE.x + PENCERE.w / 2, y: 70, r: 34 }; // sanat pikseli
/** Kürenin ekrandaki dairesi (fare üstü denetimi için). */
export const KURE_EKRAN = { x: KURE.x * PIKSEL + PIKSEL / 2, y: KURE.y * PIKSEL + PIKSEL / 2, r: KURE.r * PIKSEL };

const pencereIcindeMi = (i, j) => {
  const yari = PENCERE.w / 2;
  return j >= yari || Math.hypot(i - yari + 0.5, j - yari) < yari;
};

/** Tuğla duvar, sol panel, kemerli pencere, gece, uzak çatılar, tezgâh, uzanan kollar ve avuç (küre ayrı doku). */
export function arkaPlanDokusu(sahne, anahtar) {
  const W = 330;
  const H = 160;
  const t = tuval(sahne, anahtar, W, H);
  const c = t.context;
  nokta(c, R.harc, 0, 0, W, H);
  for (let y = 0; y < H; y += 6) { const k = (y / 6) % 2 ? 6 : 0; for (let a = -k; a < W; a += 12) nokta(c, R.duvar, a + 1, y + 1, 10, 5); }
  for (let i = 0; i < 60; i++) nokta(c, R.tugla, (i * 53) % W, (i * 31) % H, 3, 1);
  // Sol panel
  nokta(c, R.cizgi, 10, 8, 118, 144);
  nokta(c, R.panel, 11, 9, 116, 142);
  // Kemerli pencere ve çerçeve
  const { x: PX, y: PY, w: PW, h: PH } = PENCERE;
  for (let j = -4; j < PH; j++) {
    for (let i = -4; i < PW + 4; i++) {
      const dis = j < PW / 2 ? Math.hypot(i - PW / 2 + 0.5, j - PW / 2) < PW / 2 + 4 : true;
      if (pencereIcindeMi(i, j)) {
        const titre = (((i * 7 + j * 13) % 16) / 16 - 0.5) * 0.12;
        nokta(c, j / PH + titre < 0.45 ? R.gokKoyu : R.gok, PX + i, PY + j);
      } else if (dis) nokta(c, (i + j) % 7 ? R.cerceve : R.cerceveKoyu, PX + i, PY + j);
    }
  }
  for (let i = 0; i < 34; i++) {
    const sx = PX + 6 + ((i * 61 + i * i * 7) % (PW - 12));
    const sy = PY + 6 + ((i * 29 + i * i * 3) % 84);
    if (pencereIcindeMi(sx - PX, sy - PY)) nokta(c, R.yildiz, sx, sy);
  }
  // Hilal
  for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) if (i * i + j * j <= 25 && (i - 2) ** 2 + (j + 1) ** 2 > 16) nokta(c, R.ay, PX + 30 + i, PY + 30 + j);
  // Uzak çatılar
  for (let i = 0; i < PW; i++) { const h = 18 + (Math.floor(i / 9) % 3) * 6 + (i % 27 < 4 ? 8 : 0); nokta(c, R.siluet, PX + i, PY + PH - h, 1, h); }
  // Pencere eşiği (tezgâh)
  nokta(c, R.golge, PX - 10, PY + PH, PW + 20, 22);
  nokta(c, R.tezgahUst, PX - 10, PY + PH, PW + 20, 5);
  nokta(c, R.tezgahAcik, PX - 10, PY + PH, PW + 20, 1);
  // Pencerenin dışından uzanan kollar ve kürenin arkasındaki avuç
  const { x: kx, y: ky, r: kr } = KURE;
  for (const s of [-1, 1]) {
    for (let k = 0; k < 34; k++) {
      const cx = Math.round(kx + s * (18 + k * 0.55));
      const cy = ky + kr - 4 + k;
      nokta(c, R.kolKoyu, cx - 8, cy, 16, 1);
      nokta(c, R.kol, cx - 7, cy, 14, 1);
      nokta(c, R.kolAcik, cx + (s < 0 ? -7 : 5), cy, 2, 1);
    }
    nokta(c, R.kolAcik, kx + s * 18 - 8, ky + kr - 7, 16, 3); // yen ağzı
  }
  nokta(c, R.tenKoyu, kx - 24, ky + kr - 12, 48, 10);
  nokta(c, R.ten, kx - 23, ky + kr - 11, 46, 8);
  t.refresh();
  return anahtar;
}

/** Kürenin önündeki parmaklar (saydam doku, 330×160). */
export function parmakDokusu(sahne, anahtar) {
  const t = tuval(sahne, anahtar, 330, 160);
  const c = t.context;
  const { x: kx, y: ky, r: kr } = KURE;
  for (const s of [-1, 1]) {
    for (let f = 0; f < 4; f++) {
      const fx = kx + s * (12 + f * 5);
      const fy = ky + kr - 8 - f * 3;
      nokta(c, R.tenKoyu, fx - 2, fy - 1, 5, 7);
      nokta(c, R.ten, fx - 1, fy, 3, 5);
      nokta(c, R.tenAcik, fx - 1, fy, 3, 1);
    }
  }
  t.refresh();
  return anahtar;
}

// Kürenin çatlağı: ortadan dört kol (küre yarıçapına göre)
const KOLLAR = [[{ x: -0.55, y: -0.35 }, { x: -0.75, y: -0.2 }], [{ x: 0.35, y: 0.45 }, { x: 0.5, y: 0.7 }], [{ x: 0.15, y: -0.55 }], [{ x: 0.55, y: -0.1 }]];
const PIRILTI = [[-0.62, -0.62], [0.72, -0.5], [0.58, 0.95]];

/** Çatlak kristal küre (oyundaki küre boyaması). parla: fare üstünde, çatlak beyazlaşır, çevresi ışır, pırıltılar. */
export function kureDokusu(sahne, anahtar, parla) {
  const r = KURE.r;
  const d = kureyiBoya(r, 25);
  const boy = 2 * r + 3;
  const merkez = r + 1;
  const t = tuval(sahne, anahtar, boy, boy);
  const c = t.context;
  const resim = c.createImageData(boy, boy);
  d.forEach((v, i) => { if (v) resim.data.set([...PALET[v], 255], i * 4); });
  c.putImageData(resim, 0, 0);
  const bas = { x: merkez + r * 0.18, y: merkez + r * 0.05 };
  const cizgiler = [];
  for (const kol of KOLLAR) {
    let a = bas;
    for (const u of kol) { const b = { x: merkez + u.x * r, y: merkez + u.y * r }; cizgiler.push(...pikselCizgisi(a, b)); a = b; }
  }
  const icinde = (p) => Math.hypot(p.x - merkez, p.y - merkez) < r - 1.5;
  if (parla) for (const p of cizgiler) for (const [ax, ay] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (icinde({ x: p.x + ax, y: p.y + ay })) nokta(c, '#c4e6f6', p.x + ax, p.y + ay);
  for (const p of cizgiler) if (icinde(p)) nokta(c, R.catlakGolge, p.x, p.y + 1);
  for (const p of cizgiler) if (icinde(p)) nokta(c, parla ? '#ffffff' : CATLAK_RENGI, p.x, p.y);
  if (parla) {
    for (const [ax, ay] of PIRILTI) {
      const x = Math.round(merkez + ax * r * 0.9);
      const y = Math.round(merkez + ay * r * 0.75);
      nokta(c, '#fff6d8', x, y - 1, 1, 3);
      nokta(c, '#fff6d8', x - 1, y, 3, 1);
    }
  }
  t.refresh();
  return { anahtar, x: (KURE.x - r - 1) * PIKSEL, y: (KURE.y - r - 1) * PIKSEL };
}
