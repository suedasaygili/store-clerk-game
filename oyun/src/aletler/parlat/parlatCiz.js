// Parlat ekranının çizimleri, piksel sanat: toz kavanozu (sağ üstte), katlanmış bez (sol altta),
// kürenin üstündeki bulanık perde ve toz. Küre, ayak ve kusurlar İncele çizimleriyle aynı (ayrıca çizilir).
// Önemli işaretler doğrudan pikselle; yarı saydam renk yok.
import { PIKSEL } from '../incele/kureCiz.js';
import { bayer } from '../incele/pikselSanat.js';
import { ekrandanKureye } from '../../mekanik/dondurme.js';
import { bolgeBul, gorunurToz } from './parlatKurallari.js';

export const PARLAT_RENK = {
  toz: '#4fd1c5', tozAcik: '#a8f0e8', tozKoyu: '#2a8a80',
  perde: '#9a92b0', perdeKoyu: '#6e6688',
  bez: '#a77ad8', bezAcik: '#c9a6ff', bezKoyu: '#6a4a9a', cerceve: '#2a180e',
  cam: '#cfe8f0', camKoyu: '#7a9aa8', mantar: '#9a6a3c', mantarKoyu: '#5a3820', uyari: '#ffe066',
};
const R_ = PARLAT_RENK;

function tuval(sahne, anahtar, w, h) {
  if (sahne.textures.exists(anahtar)) sahne.textures.remove(anahtar);
  return sahne.textures.createCanvas(anahtar, w, h);
}
const nokta = (ctx, renk, x, y, w = 1, h = 1) => { ctx.fillStyle = renk; ctx.fillRect(x, y, w, h); };

// Sanat pikseli cinsinden yerler (alan 200×140)
const KAVANOZ = { x: 162, y: 6, w: 16, h: 26 };
const BEZ = { x: 16, y: 100, w: 28, h: 13 };

/**
 * @returns {{ kavanozKutusu, bezKutusu, isaretler, perdeyiCiz(parlat, aci) }}
 * Kutular ve işaretler oyun koordinatında.
 */
// ipek: ipek bez (alet yükseltmesi, 2026-12-09) takılı → bez açık lavanta
export function parlatCiz(sahne, alan, kure, { ipek = false } = {}) {
  const w = alan.w / PIKSEL;
  const h = alan.h / PIKSEL;
  const oyun = (x, y) => ({ x: alan.x + x * PIKSEL + PIKSEL / 2, y: alan.y + y * PIKSEL + PIKSEL / 2 });
  const kutu = (k, pay) => ({
    x: alan.x + (k.x - pay) * PIKSEL, y: alan.y + (k.y - pay) * PIKSEL, w: (k.w + 2 * pay) * PIKSEL, h: (k.h + 2 * pay) * PIKSEL,
  });

  // --- Perde ve toz: her değişimde yeniden (kürenin üstünde, kusurların altında) ---
  const p = tuval(sahne, 'parlat-perde', w, h);
  sahne.add.image(alan.x, alan.y, 'parlat-perde').setOrigin(0).setScale(PIKSEL);
  const R = kure.r / PIKSEL;
  const cx = kure.x / PIKSEL;
  const cy = kure.y / PIKSEL;
  function perdeyiCiz(parlat, aci) {
    const ctx = p.context;
    ctx.clearRect(0, 0, w, h);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const yer = ekrandanKureye({ x: x * PIKSEL + PIKSEL / 2, y: y * PIKSEL + PIKSEL / 2 }, aci, kure);
        if (!yer) continue;
        const id = bolgeBul(yer.boylam, yer.enlem);
        const berraklik = parlat.berraklik[id];
        const esik = (1 - berraklik) * 0.75;
        if (bayer(x, y) < esik) nokta(ctx, bayer(x, y) < esik * 0.25 ? R_.perdeKoyu : R_.perde, x, y);
        const toz = parlat.toz[id];
        if (gorunurToz(toz) && bayer(x + 2, y + 1) < 0.25 * toz) nokta(ctx, R_.toz, x, y);
      }
    }
    p.refresh();
  }

  // --- Aletler: kavanoz ve bez ayrı dokular; masada durur, elde fareyle gelir ---
  const k = KAVANOZ;
  const b = BEZ;
  const kt = tuval(sahne, 'parlat-kavanoz', k.w + 2, k.h + 2);
  kavanozuCiz(kt.context, 1, 1);
  kt.refresh();
  const bezAnahtari = ipek ? 'parlat-bez-ipek' : 'parlat-bez';
  const bt = tuval(sahne, bezAnahtari, b.w + 2, b.h + 2);
  bezCiz(bt.context, 1, 1, ipek ? IPEK_BEZ : R_);
  bt.refresh();
  const masada = {
    kavanoz: sahne.add.image(alan.x + (k.x - 1) * PIKSEL, alan.y + (k.y - 1) * PIKSEL, 'parlat-kavanoz').setOrigin(0).setScale(PIKSEL).setDepth(2),
    bez: sahne.add.image(alan.x + (b.x - 1) * PIKSEL, alan.y + (b.y - 1) * PIKSEL, bezAnahtari).setOrigin(0).setScale(PIKSEL).setDepth(2),
  };
  const el = sahne.add.image(0, 0, bezAnahtari).setScale(PIKSEL).setDepth(3).setVisible(false);
  /** tur: 'bos' | 'kavanoz' | 'bez'; nokta: fare (oyun koordinatı) ya da null (alanın dışında). */
  function eldekiniGoster(tur, nokta) {
    masada.kavanoz.setVisible(tur !== 'kavanoz');
    masada.bez.setVisible(tur !== 'bez');
    if (tur === 'bos' || !nokta) { el.setVisible(false); return; }
    el.setTexture(`parlat-${tur}`).setOrigin(tur === 'kavanoz' ? 0.5 : 0.3, tur === 'kavanoz' ? 0.15 : 0.5)
      .setPosition(nokta.x, nokta.y).setVisible(true);
  }

  // --- Sürtünme uyarısı: sarı kıvılcım (kusurların üstünde) ---
  const u = tuval(sahne, 'parlat-uyari', w, h);
  sahne.add.image(alan.x, alan.y, 'parlat-uyari').setOrigin(0).setScale(PIKSEL).setDepth(1);
  /** bolgeler: { x, y } ekran konumları (çalışma alanına göre), önde olanlar */
  function uyarilariCiz(bolgeler) {
    u.context.clearRect(0, 0, w, h);
    for (const bl of bolgeler) {
      const x = Math.floor(bl.x / PIKSEL);
      const y = Math.floor(bl.y / PIKSEL);
      nokta(u.context, R_.uyari, x, y);
      for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) nokta(u.context, R_.uyari, x + dx, y + dy);
    }
    u.refresh();
  }

  // Aletlerin masadaki yeri (sanat pikseli, sol üst); oyuncu tıkladığı yere bırakabilir.
  const OLCU = { kavanoz: KAVANOZ, bez: BEZ };
  const ISARET = { kavanoz: { x: 6, y: 20 }, bez: { x: 6, y: 9 } };
  const api = { el, eldekiniGoster, uyarilariCiz, perdeyiCiz, isaretler: {} };
  function yerlestir(tur, x, y) {
    const o = OLCU[tur];
    masada[tur].setPosition(alan.x + (x - 1) * PIKSEL, alan.y + (y - 1) * PIKSEL);
    api[`${tur}Kutusu`] = kutu({ x, y, w: o.w, h: o.h }, 2);
    api.isaretler[tur] = oyun(x + ISARET[tur].x, y + ISARET[tur].y);
  }
  /** Aleti, ortası tıklanan noktaya gelecek şekilde masaya koyar (oyun koordinatı); çalışma alanının içinde kalır. */
  api.aletiKoy = (tur, nokta) => {
    const o = OLCU[tur];
    const x = Math.round((nokta.x - alan.x) / PIKSEL - o.w / 2);
    const y = Math.round((nokta.y - alan.y) / PIKSEL - o.h / 2);
    yerlestir(tur, Math.max(2, Math.min(w - o.w - 2, x)), Math.max(2, Math.min(h - o.h - 2, y)));
  };
  yerlestir('kavanoz', KAVANOZ.x, KAVANOZ.y);
  yerlestir('bez', BEZ.x, BEZ.y);
  return api;
}

/** Kavanoz (KAVANOZ boyutunda), (x, y) sol üst. */
function kavanozuCiz(c, x0, y0) {
  const k = { x: x0, y: y0, w: KAVANOZ.w, h: KAVANOZ.h };
  nokta(c, R_.cerceve, k.x - 1, k.y + 4, k.w + 2, k.h - 3);
  nokta(c, R_.cam, k.x, k.y + 5, k.w, k.h - 5);
  nokta(c, R_.camKoyu, k.x + k.w - 2, k.y + 5, 2, k.h - 5);
  nokta(c, R_.toz, k.x + 1, k.y + 12, k.w - 3, k.h - 13);
  nokta(c, R_.tozAcik, k.x + 1, k.y + 12, k.w - 3, 1);
  nokta(c, R_.tozKoyu, k.x + 1, k.y + k.h - 2, k.w - 3, 1);
  for (const [x, y] of [[4, 15], [9, 18], [6, 21], [11, 14]]) nokta(c, R_.tozAcik, k.x + x, k.y + y);
  nokta(c, '#ffffff', k.x + 2, k.y + 7, 1, 3); // camın ışığı
  nokta(c, R_.cerceve, k.x + 1, k.y - 1, k.w - 2, 6);
  nokta(c, R_.mantar, k.x + 2, k.y, k.w - 4, 4);
  nokta(c, R_.mantarKoyu, k.x + 2, k.y + 3, k.w - 4, 1);
}

/** Katlanmış bez (BEZ boyutunda), (x, y) sol üst. */
const IPEK_BEZ = { ...R_, bez: '#e4d6fa', bezAcik: '#fbf6ff', bezKoyu: '#a890cc' };
function bezCiz(c, x0, y0, R_) {
  const b = { x: x0, y: y0, w: BEZ.w, h: BEZ.h };
  nokta(c, R_.cerceve, b.x, b.y - 1, b.w, b.h + 2);
  nokta(c, R_.cerceve, b.x - 1, b.y, b.w + 2, b.h);
  nokta(c, R_.bez, b.x, b.y, b.w, b.h);
  nokta(c, R_.bezAcik, b.x + 1, b.y, b.w - 2, 1);
  nokta(c, R_.bezKoyu, b.x + 1, b.y + b.h - 1, b.w - 2, 1);
  nokta(c, R_.bezKoyu, b.x, b.y + 5, b.w, 1); // katın alt kenarı
  nokta(c, R_.bezAcik, b.x, b.y + 6, b.w, 1);
  for (const [x, y, uz] of [[5, 8, 3], [12, 9, 2], [19, 8, 3], [24, 2, 2]]) nokta(c, R_.bezKoyu, b.x + x, b.y + y, 1, uz);
  for (let i = 0; i < 5; i++) nokta(c, R_.bezAcik, b.x + b.w - 6 + i, b.y + 1, 1, 4 - Math.min(i, 3)); // köşe katı
}
