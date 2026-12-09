// Piksel sanat yardımcıları. Phaser kullanmaz; doğrudan test edilir.
// Kristal küre her dönüş açısında piksel piksel hesaplanır: ışık sabit (sol üst), içteki sis ve yıldızlar küreyle döner.
import { kusurKonumu } from '../../mekanik/dondurme.js';

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// 0 = saydam. Sıra önemli: RENK_NO bu dizideki yerleri verir.
const ADLAR = [
  ['saydam', '#000000'],
  ['kontur', '#0f1830'],
  ['cam0', '#1f3560'],
  ['cam1', '#2e5487'],
  ['cam2', '#4677ad'],
  ['cam3', '#6aa0cf'],
  ['cam4', '#9ccbe8'],
  ['kenarParlak', '#c4e6f6'],
  ['parlama', '#f2fbff'],
  ['sis0', '#2f7d8f'],
  ['sis1', '#4fb0bf'],
  ['sis2', '#8fe0e6'],
  ['yildiz', '#fff6d8'],
  // İksir şişesi: kırmızı iksir (koyudan açığa) ve yüzey çizgisi
  ['iksir0', '#5a1428'],
  ['iksir1', '#8a2036'],
  ['iksir2', '#b8323f'],
  ['iksir3', '#de5560'],
  ['iksir4', '#f28c8c'],
  ['iksirYuzey', '#ffc0b0'],
];
export const PALET = ADLAR.map(([, h]) => hex(h));
export const RENK_NO = Object.fromEntries(ADLAR.map(([ad], i) => [ad, i]));

const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];
/** Sıralı titreme eşiği (0 ≤ değer < 1), 4×4 desen tekrar eder. */
export function bayer(x, y) {
  return BAYER[((y % 4) + 4) % 4][((x % 4) + 4) % 4] / 16;
}

/** İki piksel arası kesintisiz çizgi (Bresenham); iki uç dahil. */
export function pikselCizgisi(a, b) {
  const noktalar = [];
  let x = Math.round(a.x);
  let y = Math.round(a.y);
  const x1 = Math.round(b.x);
  const y1 = Math.round(b.y);
  const dx = Math.abs(x1 - x);
  const dy = -Math.abs(y1 - y);
  const sx = x < x1 ? 1 : -1;
  const sy = y < y1 ? 1 : -1;
  let hata = dx + dy;
  for (;;) {
    noktalar.push({ x, y });
    if (x === x1 && y === y1) return noktalar;
    const h2 = 2 * hata;
    if (h2 >= dy) { hata += dy; x += sx; }
    if (h2 <= dx) { hata += dx; y += sy; }
  }
}

// Kürenin içindeki yıldızlar (küre üstü noktalar, derece). Küreyle döner.
export const YILDIZLAR = Array.from({ length: 18 }, (_, i) => ({ boylam: (i * 47) % 360, enlem: ((i * 37) % 120) - 60 }));

const ISIK = (() => { const v = [-0.55, -0.6, 0.58]; const u = Math.hypot(...v); return v.map((a) => a / u); })();

/**
 * Küreyi palet indeksleriyle boyar. Dizi (2R+3)×(2R+3), satır satır; merkez (R+1, R+1).
 * @param yaricap sanat pikseli cinsinden (ekrandaki yarıçap / 4)
 * @param aci     dönme açısı (derece)
 * @param secenek { sise: { seviye } } → iksir şişesi gövdesi: sis ve yıldız yok, seviyenin altı kırmızı iksir
 *                (iksirin yüzeyi yatay, şişe dönünce yerinde kalır). seviye 0 = boş, 1 = gövde tepesine kadar.
 */
export function kureyiBoya(yaricap, aci, secenek = {}) {
  const sise = secenek.sise ?? null;
  const govde = secenek.govde ?? null; // cam grubu: eşyanın kendi iç çizimi (src/yeniEsyalar/camGovde.js)
  const R = yaricap;
  const boyut = 2 * R + 3;
  const c = R + 1;
  const d = new Uint8Array(boyut * boyut);
  const donme = (aci * Math.PI) / 180;

  for (let py = 0; py < boyut; py++) {
    for (let px = 0; px < boyut; px++) {
      const dx = px - c;
      const dy = py - c;
      const uzaklik = Math.hypot(dx, dy);
      const i = py * boyut + px;
      if (uzaklik > R + 0.5) continue; // saydam
      if (uzaklik > R - 0.5) { d[i] = RENK_NO.kontur; continue; }

      const nx = dx / R;
      const ny = dy / R;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const isik = Math.max(0, nx * ISIK[0] + ny * ISIK[1] + nz * ISIK[2]);
      const ton = 0.22 + 0.8 * isik;

      // Cam: 5 ton, aralarda titreme
      const t = Math.min(4, Math.max(0, Math.floor(ton * 5 + (bayer(px, py) - 0.5) * 0.9)));
      let renk = RENK_NO.cam0 + t;

      // Işık tarafındaki ince cam kenarı
      if (uzaklik > R - 1.5 && dx + dy < -R * 0.7) renk = RENK_NO.kenarParlak;

      if (govde) {
        const boylamR = Math.atan2(nx, nz) - donme;
        d[i] = govde.ic({ px, py, dx, dy, nx, ny, nz, t, ton, uzaklik, R, c, donme, boylam: boylamR, enlem: Math.asin(Math.max(-1, Math.min(1, -ny))), renk }, secenek) ?? renk;
        continue;
      }
      if (sise) {
        // İksir: seviye çizgisinin altı; yüzey satırı açık renk
        const yuzey = Math.round(c + R - 2 * R * sise.seviye);
        if (py === yuzey && uzaklik < R - 1) renk = RENK_NO.iksirYuzey;
        else if (py > yuzey && uzaklik < R - 0.5) renk = RENK_NO.iksir0 + Math.min(4, Math.max(0, t));
        d[i] = renk;
        continue;
      }

      // İçteki sis: küre koordinatında desen, küreyle döner
      const boylam = Math.atan2(nx, nz) - donme;
      const enlem = Math.asin(Math.max(-1, Math.min(1, -ny)));
      // İnce kıvrımlı tutam: iki dalganın çarpımı, dar bir bant seçilir
      const desen = Math.sin(4 * boylam + 3 * Math.sin(3 * enlem)) * Math.cos(3 * enlem + 1.5 * Math.sin(2 * boylam));
      const sis = 0.5 + 0.5 * desen + (bayer(px, py) - 0.5) * 0.15;
      if (sis > 0.8 && uzaklik < R - 1.5) {
        if (ton < 0.45) renk = RENK_NO.sis0;
        else renk = sis > 0.95 ? RENK_NO.sis2 : sis > 0.87 ? RENK_NO.sis1 : RENK_NO.sis0;
      }
      d[i] = renk;
    }
  }

  // Yıldızlar (önde olanlar), tek piksel; şişede yok
  const kure = { x: c, y: c, r: R };
  for (const y of govde || sise ? [] : YILDIZLAR) {
    const k = kusurKonumu(y, aci, kure);
    if (!k.gorunur) continue;
    const x = Math.round(k.x);
    const yy = Math.round(k.y);
    if (Math.hypot(x - c, yy - c) < R - 1.5) d[yy * boyut + x] = RENK_NO.yildiz;
  }

  if (govde?.son) govde.son(d, boyut, c, R, aci, secenek); // cam grubu: içteki nesne (yıldız, kanat) camın üstüne
  // Parlama: ışık sabit olduğu için dönmez, en üstte
  const pX = c - 0.45 * R;
  const pY = c - 0.45 * R;
  for (let py = 0; py < boyut; py++) {
    for (let px = 0; px < boyut; px++) {
      const u = Math.hypot(px - pX, (py - pY) * 1.2);
      if (u < 0.1 * R) d[py * boyut + px] = RENK_NO.parlama;
      else if (u < 0.17 * R) d[py * boyut + px] = RENK_NO.kenarParlak;
    }
  }
  // Alttaki küçük yansıma
  d[Math.round(c + 0.55 * R) * boyut + Math.round(c + 0.3 * R)] = RENK_NO.kenarParlak;
  return d;
}
