// Parlat ekranının çizimleri, piksel sanat: toz kavanozu (sağ üstte), katlanmış bez (sol altta),
// kürenin üstündeki bulanık perde ve toz. Küre, ayak ve kusurlar İncele çizimleriyle aynı (ayrıca çizilir).
// Önemli işaretler doğrudan pikselle; yarı saydam renk yok.
import { PIKSEL } from '../incele/kureCiz.js';
import { bayer } from '../incele/pikselSanat.js';
import { ekrandanKureye } from '../../mekanik/dondurme.js';
import { bolgeBul } from './parlatKurallari.js';

export const PARLAT_RENK = {
  toz: '#4fd1c5', tozAcik: '#a8f0e8', tozKoyu: '#2a8a80',
  perde: '#9a92b0', perdeKoyu: '#6e6688',
  bez: '#a77ad8', bezAcik: '#c9a6ff', bezKoyu: '#6a4a9a', cerceve: '#2a180e',
  cam: '#cfe8f0', camKoyu: '#7a9aa8', mantar: '#9a6a3c', mantarKoyu: '#5a3820',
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
export function parlatCiz(sahne, alan, kure) {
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
        if (toz > 0 && bayer(x + 2, y + 1) < 0.25 * toz) nokta(ctx, R_.toz, x, y);
      }
    }
    p.refresh();
  }

  // --- Aletler: bir kez ---
  const t = tuval(sahne, 'parlat-aletler', w, h);
  const c = t.context;
  // Kavanoz: mantar kapak, cam gövde, içinde turkuaz toz
  const k = KAVANOZ;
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
  // Bez: katlanmış mor kumaş; köşeleri yuvarlak, üstte katlanmış kat, birkaç düzensiz kıvrım
  const b = BEZ;
  nokta(c, R_.cerceve, b.x, b.y - 1, b.w, b.h + 2);
  nokta(c, R_.cerceve, b.x - 1, b.y, b.w + 2, b.h);
  nokta(c, R_.bez, b.x, b.y, b.w, b.h);
  nokta(c, R_.bezAcik, b.x + 1, b.y, b.w - 2, 1);
  nokta(c, R_.bezKoyu, b.x + 1, b.y + b.h - 1, b.w - 2, 1);
  nokta(c, R_.bezKoyu, b.x, b.y + 5, b.w, 1); // katın alt kenarı
  nokta(c, R_.bezAcik, b.x, b.y + 6, b.w, 1);
  for (const [x, y, uz] of [[5, 8, 3], [12, 9, 2], [19, 8, 3], [24, 2, 2]]) nokta(c, R_.bezKoyu, b.x + x, b.y + y, 1, uz);
  for (let i = 0; i < 5; i++) nokta(c, R_.bezAcik, b.x + b.w - 6 + i, b.y + 1, 1, 4 - Math.min(i, 3)); // köşe katı
  t.refresh();
  sahne.add.image(alan.x, alan.y, 'parlat-aletler').setOrigin(0).setScale(PIKSEL).setDepth(2);

  return {
    kavanozKutusu: kutu(KAVANOZ, 2),
    bezKutusu: kutu(BEZ, 2),
    isaretler: { kavanoz: oyun(k.x + 6, k.y + 20), bez: oyun(b.x + 6, b.y + 7) },
    perdeyiCiz,
  };
}
