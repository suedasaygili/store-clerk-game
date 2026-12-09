// Bile ekranının çizimi, piksel sanat (4×): keçe, ahşap kaide üstünde uzun bileği taşı, hançer (yandan).
// Hançerin ağzı uçtan sapa 6 bölüm: bilenen bölüm parlak, körü gri; uç 6 bölüm bilenince sivrilir; çentikler koyu.
import { PIKSEL } from '../incele/kureCiz.js';
import { bayer } from '../incele/pikselSanat.js';
import { BILE } from './bileKurallari.js';

const R = {
  kece: '#2e5238', keceKoyu: '#294a32', kontur: '#1b1020', golge: '#1f3826',
  tasAcik: '#8a94a8', tas: '#6a7488', tasKoyu: '#4a5468', kaide: '#7a4e2c', kaideAcik: '#a0683a', kaideKoyu: '#5a3820',
  celikAcik: '#e6ecf4', celik: '#b8c2d0', celikKoyu: '#7a8498', kor: '#8a8a96', keskin: '#ffffff', centik: '#3a3a4a',
  sap: '#5a2a5a', sapAcik: '#8a4a8a', kabze: '#e0a83a', kabzeKoyu: '#9a6a1c', tas2: '#7fe8ff',
};
const nokta = (c, renk, x, y, w = 1, h = 1) => { c.fillStyle = renk; c.fillRect(x, y, w, h); };

// Sanat pikseli: taşın üst yüzeyi ve yatay sınırları
export const TAS = { x0: 24, x1: 176, ust: 100 };
// Hançer dokusu: 64 × 12, solda sap, sağda ağız; ağzın alt kenarı y = 9, uç x = 63
export const HANCER = { w: 64, h: 12, agizBas: 23, kenar: 9 };

function zeminiBoya(c, w, h) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) nokta(c, bayer(x, y) < 0.18 ? R.keceKoyu : R.kece, x, y);
  const { x0, x1, ust } = TAS;
  nokta(c, R.golge, x0 + 2, ust + 25, x1 - x0, 3);
  nokta(c, R.kontur, x0 - 4, ust + 13, x1 - x0 + 8, 12); nokta(c, R.kaide, x0 - 3, ust + 14, x1 - x0 + 6, 10);
  nokta(c, R.kaideAcik, x0 - 3, ust + 14, x1 - x0 + 6, 1); nokta(c, R.kaideKoyu, x0 - 3, ust + 22, x1 - x0 + 6, 2);
  nokta(c, R.kontur, x0 - 1, ust - 1, x1 - x0 + 2, 15);
  for (let y = ust; y < ust + 13; y++) {
    for (let x = x0; x < x1; x++) nokta(c, y === ust ? R.tasAcik : y > ust + 9 ? R.tasKoyu : bayer(x, y) < 0.25 ? R.tasKoyu : R.tas, x, y);
  }
}

/** Hançer dokusunu boyar: bilenen (0–6), centik (çentik sayısı). */
export function hanceriBoya(c, bilenen, centik) {
  const { w, agizBas, kenar } = HANCER;
  c.clearRect(0, 0, w, HANCER.h);
  // Sap ve kabze
  nokta(c, R.kontur, 0, 3, 18, 6); nokta(c, R.sap, 1, 4, 16, 4); nokta(c, R.sapAcik, 1, 4, 16, 1);
  for (let x = 3; x < 17; x += 4) nokta(c, R.kabzeKoyu, x, 4, 1, 4); // sargı
  nokta(c, R.kontur, 0, 2, 3, 8); nokta(c, R.kabze, 1, 3, 1, 6); nokta(c, R.tas2, 1, 5, 1, 2); // topuz
  nokta(c, R.kontur, 18, 0, 5, 12); nokta(c, R.kabze, 19, 1, 3, 10); nokta(c, R.kabzeKoyu, 21, 1, 1, 10); // balçak
  // Ağız: üstte sırt (y 3), altta kenar (y 9); uç kırık: bilenene kadar küt
  const uc = bilenen >= BILE.bolum;
  const son = uc ? w - 1 : w - 6;
  for (let x = agizBas; x <= son; x++) {
    const daralma = uc ? Math.max(0, x - (w - 9)) : 0; // sivri uç: son 8 pikselde üst kenar iner
    const ustY = 3 + daralma;
    nokta(c, R.kontur, x, ustY - 1, 1, kenar - ustY + 3);
    if (ustY <= kenar) nokta(c, R.celikAcik, x, ustY, 1, 1);
    if (ustY + 1 <= kenar) nokta(c, R.celik, x, ustY + 1, 1, Math.max(0, kenar - ustY - 2));
    nokta(c, R.celikKoyu, x, Math.max(ustY, kenar - 1), 1, 1);
    // Kenar: uçtan sapa 6 bölüm (0 = uç)
    const bolum = Math.min(BILE.bolum - 1, Math.floor(((son - x) / (son - agizBas + 1)) * BILE.bolum));
    nokta(c, bolum < bilenen ? R.keskin : R.kor, x, kenar, 1, 1);
  }
  if (!uc) nokta(c, R.kontur, son + 1, 2, 1, 9); // küt, kırık uç
  for (let k = 0; k < centik; k++) { // çentikler: kenarda koyu küçük oyuklar
    const x = agizBas + 6 + ((k * 11) % (son - agizBas - 8));
    nokta(c, R.centik, x, kenar - 1, 2, 2);
  }
}

/** Çalışma alanını kurar. sekil: eşyanın kendi bıçağı { w, h, kenar, boya(c, bilenen, centik) } (yoksa hançer).
 *  Dönüş: { hancer (görüntü), boy (ekran px), tasUst (ekran px), tasX: [x0, x1] ekran px, ciz({ bilenen, centik }) }. */
export function bileCiz(sahne, alan, anahtar = 'bile', sekil = null) {
  const S = sekil ?? { ...HANCER, boya: hanceriBoya };
  const w = alan.w / PIKSEL;
  const h = alan.h / PIKSEL;
  if (sahne.textures.exists(`${anahtar}-zemin`)) sahne.textures.remove(`${anahtar}-zemin`);
  const zemin = sahne.textures.createCanvas(`${anahtar}-zemin`, w, h);
  zeminiBoya(zemin.context, w, h);
  zemin.refresh();
  sahne.add.image(alan.x, alan.y, `${anahtar}-zemin`).setOrigin(0).setScale(PIKSEL);
  if (sahne.textures.exists(`${anahtar}-hancer`)) sahne.textures.remove(`${anahtar}-hancer`);
  const t = sahne.textures.createCanvas(`${anahtar}-hancer`, S.w, S.h);
  // Köken: ucun alt kenarı (kenar çizgisi, en sağ); açı sapı kaldırır, uç taşta kalır
  const hancer = sahne.add.image(0, 0, `${anahtar}-hancer`).setScale(PIKSEL).setOrigin(1, (S.kenar + 1) / S.h).setDepth(3);
  return {
    hancer,
    boy: S.w * PIKSEL,
    tasUst: alan.y + TAS.ust * PIKSEL,
    tasX: [alan.x + TAS.x0 * PIKSEL, alan.x + TAS.x1 * PIKSEL],
    ciz({ bilenen, centik = 0 }) {
      S.boya(t.context, bilenen, centik);
      t.refresh();
    },
  };
}
