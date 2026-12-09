// Işık ekranının çizimleri, piksel sanat (4×): koyu gece keçesi, ortada fener (camı fenere giren böcek sayısıyla
// ısınır), ateşböcekleri ve ateşböceği ağı. Yarı saydam renk yok. Süsleme sonra; şimdilik yalın şekiller.
import { PIKSEL } from '../incele/kureCiz.js';
import { FENER } from './isikKurallari.js';
import { ISIK_KAPLARI } from '../../yeniEsyalar/camIsik.js';

export const ISIK_RENK = {
  kece: '#16202e', keceNokta: '#1c2838', metal: '#3a3a48', metalAcik: '#6a6a7a', kontur: '#0c0c14',
  cam: ['#2a283a', '#4a4030', '#7a6430', '#b08a30', '#e0b840', '#ffe070'], parilti: '#fff4c0',
  bocek: '#e8d040', bocekOz: '#fff8c0', sap: '#7a4a2a', ag: '#b8c0c8', agKoyu: '#7a828a',
};
const R = ISIK_RENK;
// Sanat pikseli cinsinden yerler (çalışma alanına göre)
export const FENER_YERI = { x: 84, y: 36, w: 32, h: 64 };
const CAM = { x: 88, y: 48, w: 24, h: 44 };
export const ISIK_NOKTASI = { x: 95, y: 75 }; // testin bakacağı cam pikseli (sol bölme)
const ICERIDEKILER = [[104, 56], [107, 66], [103, 78], [90, 58], [106, 86]]; // fenere giren böceklerin yeri
export const AG = { w: 20, h: 12, x: 172, y: 114 }; // ağın keçedeki yeri (sağ alt)
const nokta = (c, renk, x, y, w = 1, h = 1) => { c.fillStyle = renk; c.fillRect(x, y, w, h); };

function tuval(sahne, anahtar, w, h) {
  if (sahne.textures.exists(anahtar)) sahne.textures.remove(anahtar);
  return sahne.textures.createCanvas(anahtar, w, h);
}

function keceyiBoya(c, w, h) {
  nokta(c, R.kece, 0, 0, w, h);
  for (let y = 1; y < h; y += 4) for (let x = (y % 8 === 1 ? 1 : 3); x < w; x += 4) nokta(c, R.keceNokta, x, y);
}

function feneriBoya(c, dolu) {
  const { x, y, w, h } = FENER_YERI;
  nokta(c, R.kontur, x + 12, y, 8, 5); nokta(c, R.metal, x + 13, y + 1, 6, 1); nokta(c, R.kece, x + 14, y + 2, 4, 3); // halka
  for (let k = 0; k < 8; k++) nokta(c, R.kontur, x + 10 - k, y + 5 + k, 12 + 2 * k, 1); // şapka
  for (let k = 1; k < 7; k++) nokta(c, R.metal, x + 11 - k, y + 5 + k, 10 + 2 * k, 1);
  nokta(c, R.metalAcik, x + 6, y + 11, 20, 1);
  nokta(c, R.kontur, CAM.x - 1, CAM.y, CAM.w + 2, CAM.h); // cam ve çerçeve
  nokta(c, R.cam[dolu], CAM.x, CAM.y, CAM.w, CAM.h);
  if (dolu > 0) nokta(c, R.parilti, CAM.x + 2, CAM.y + 3, 1, Math.min(CAM.h - 6, 8 * dolu));
  for (const bx of [CAM.x, CAM.x + 11, CAM.x + CAM.w - 1]) nokta(c, R.metal, bx, CAM.y, bx === CAM.x + 11 ? 2 : 1, CAM.h);
  ICERIDEKILER.slice(0, dolu).forEach(([bx, by]) => { nokta(c, R.bocek, bx - 1, by, 3, 1); nokta(c, R.bocek, bx, by - 1, 1, 3); nokta(c, R.bocekOz, bx, by); });
  nokta(c, R.kontur, x, y + h - 8, w, 8); nokta(c, R.metal, x + 1, y + h - 7, w - 2, 6); nokta(c, R.metalAcik, x + 1, y + h - 7, w - 2, 1); // taban
}

function bocegiBoya(c) {
  nokta(c, R.bocek, 0, 2, 5, 1); nokta(c, R.bocek, 2, 0, 1, 5); nokta(c, R.bocek, 1, 1, 3, 3); nokta(c, R.bocekOz, 2, 2);
}

function agiBoya(c) {
  for (let y = 0; y < 12; y++) {
    for (let x = 0; x < 12; x++) {
      const u = Math.hypot(x + 0.5 - 6, y + 0.5 - 6);
      if (u > 5.8) continue;
      if (u > 4.6) nokta(c, R.kontur, x, y); else if ((x + y) % 2 === 0) nokta(c, R.ag, x, y); else nokta(c, R.agKoyu, x, y);
    }
  }
  nokta(c, R.kontur, 11, 5, 9, 3); nokta(c, R.sap, 12, 6, 8, 1);
}

/**
 * Çalışma alanını kurar. alet false: Teslim için yalnız keçe ve fener. Dönüş:
 * { agKutusu, fenerKutusu, isikPikseli, feneriCiz(dolu), bocekleriCiz(noktalar), eldekiniGoster(tur, n, agdaVar) }.
 */
export function isikCiz(sahne, alan, { alet = true, anahtar = 'isik' } = {}) {
  const w = alan.w / PIKSEL;
  const h = alan.h / PIKSEL;
  const zemin = tuval(sahne, `${anahtar}-zemin`, w, h);
  keceyiBoya(zemin.context, w, h);
  zemin.refresh();
  sahne.add.image(alan.x, alan.y, `${anahtar}-zemin`).setOrigin(0).setScale(PIKSEL);
  const fener = tuval(sahne, `${anahtar}-fener`, w, h);
  sahne.add.image(alan.x, alan.y, `${anahtar}-fener`).setOrigin(0).setScale(PIKSEL).setDepth(1);
  const oyun = (k, pay = 0) => ({ x: alan.x + (k.x - pay) * PIKSEL, y: alan.y + (k.y - pay) * PIKSEL, w: (k.w + 2 * pay) * PIKSEL, h: (k.h + 2 * pay) * PIKSEL });
  const api = {
    fenerKutusu: oyun(FENER_YERI, 2),
    isikPikseli: { x: alan.x + (ISIK_NOKTASI.x + 0.5) * PIKSEL, y: alan.y + (ISIK_NOKTASI.y + 0.5) * PIKSEL },
  };
  const kap = ISIK_KAPLARI[sahne.durum?.esya?.cizim]; // cam grubu: fener yerine eşyanın kendi kabı
  api.kap = kap ? sahne.durum.esya.cizim : 'fener';
  api.feneriCiz = (dolu) => {
    fener.context.clearRect(0, 0, w, h);
    (kap ?? feneriBoya)(fener.context, Math.min(dolu, FENER.bocekSayisi));
    fener.refresh();
  };
  if (!alet) return api;

  const bt = tuval(sahne, `${anahtar}-bocek`, 5, 5);
  bocegiBoya(bt.context);
  bt.refresh();
  const bocekler = [...Array(FENER.bocekSayisi)].map(() => sahne.add.image(0, 0, `${anahtar}-bocek`).setScale(PIKSEL).setDepth(3).setVisible(false));
  const at = tuval(sahne, `${anahtar}-ag`, AG.w, AG.h);
  agiBoya(at.context);
  at.refresh();
  const masada = sahne.add.image(alan.x + AG.x * PIKSEL, alan.y + AG.y * PIKSEL, `${anahtar}-ag`).setOrigin(0).setScale(PIKSEL).setDepth(2);
  const el = sahne.add.image(0, 0, `${anahtar}-ag`).setOrigin(6 / AG.w, 6 / AG.h).setScale(PIKSEL).setDepth(4).setVisible(false);
  const agdaki = sahne.add.image(0, 0, `${anahtar}-bocek`).setScale(PIKSEL).setDepth(5).setVisible(false);
  api.agKutusu = oyun(AG, 2);
  /** noktalar: her böcek için oyun koordinatı ya da null (uçmuyor). */
  api.bocekleriCiz = (noktalar) => noktalar.forEach((n, i) => (n ? bocekler[i].setPosition(n.x, n.y).setVisible(true) : bocekler[i].setVisible(false)));
  /** tur: 'bos' | 'ag'; n: fare (oyun koordinatı) ya da null; agdaVar: ağda böcek var mı. */
  api.eldekiniGoster = (tur, n, agdaVar) => {
    masada.setVisible(tur !== 'ag');
    const goster = tur === 'ag' && n;
    el.setVisible(Boolean(goster));
    agdaki.setVisible(Boolean(goster && agdaVar));
    if (goster) { el.setPosition(n.x, n.y); agdaki.setPosition(n.x, n.y); }
  };
  return api;
}
