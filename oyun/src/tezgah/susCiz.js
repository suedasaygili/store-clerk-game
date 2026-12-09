// Dükkân süslerinin çizimi (sikke harcama, 2. adım; Sueda 2026-12-07). Phaser içe aktarmaz.
// 2026-12-08: çizimler 7 kategorinin taslaklarından (veri/susler.js SUS_CIZIMLERI). Ölçüler sanat pikseli.
// px(renk, x, y, w, h) kutunun içine boyar. test: rengi kesin süsün olan bir piksel (testler için).
import { SUS_CIZIMLERI, susBul } from '../veri/susler.js';
import { DONUS_CIZIM as URETILEN_DONUS } from '../veri/dekorasyon/donusCiz.js';
import { PET_DONUS, PET_TURE_GORE } from '../veri/susler/pet.js';

/** Dönen süslerin yan/arka çizimleri: donus_cizim.py'nin ürettikleri + evcil hayvan yatağı. */
const DONUS_CIZIM = { ...URETILEN_DONUS, ...PET_DONUS };

export const SUS_YERLERI = SUS_CIZIMLERI;

/** Katalog küçük resmi ve Düzenle ekranı: süsü kendi kutusunda (0,0'dan) boyar. -> { w, h } */
export function susOnizle(id, px) {
  const y = SUS_YERLERI[id];
  y.ciz(px);
  return { w: y.w, h: y.h };
}

/** Testler için: süsün test pikselinin rengi (sayı). */
export function testRengi(id) {
  const c = SUS_YERLERI[id];
  let renk = null;
  c.ciz((r, x, y, w = 1, h = 1) => {
    if (c.test[0] >= x && c.test[0] < x + w && c.test[1] >= y && c.test[1] < y + h) renk = r;
  });
  return renk;
}

/**
 * Yere konabilen süsün altına yumuşak gölge (Sueda 2026-12-09: "biraz depth"): süsün dibinde, iki yanından içeride.
 * px(renk, x, y, w, h, saydamlik) süsün kendi kutusuna göre.
 */
export function susGolgesi(id, px, gorunum = SUS_YERLERI[id]) {
  const s = susBul(id);
  if (!s?.yer?.includes('zemin')) return;
  const { w, h } = gorunum;
  px(0x120a06, 2, h - 1, w - 4, 2, 0.35);
  px(0x120a06, 4, h + 1, w - 8, 1, 0.2);
}

/** Çizim işlevini (px) w genişliğindeki kutuda yatayda çevirir (ayna = true ise); gölgenin saydamlık gibi ek argümanları geçer. */
export const aynala = (px, w, ayna) => (ayna
  ? (renk, x, y, pw = 1, ph = 1, ...ek) => px(renk, w - x - pw, y, pw, ph, ...ek)
  : (renk, x, y, pw = 1, ph = 1, ...ek) => px(renk, x, y, pw, ph, ...ek));

/** Yalnız önden görünen ama her yandan aynı duran süsler (yuvarlak saksı): döner, çizimi değişmez. */
const HER_YANDAN_AYNI = ['buyuk_saksi', 'mama-kabi'];

/** Süs 90° döndürülebilir mi (Sueda 2026-12-09: "tam 90 derece çevirmek")? Zemin mobilyası ve büyük bitki. */
export const donerMi = (id) => Boolean(DONUS_CIZIM[id]) || HER_YANDAN_AYNI.includes(id);

const solYanlar = {};
/** Sol yan: sağ yanın aynası (aynı boy, test pikseli aynada). Aynı nesne döner. */
function solYan(id) {
  if (!solYanlar[id]) {
    const y = DONUS_CIZIM[id].yan;
    solYanlar[id] = { w: y.w, h: y.h, test: [y.w - 1 - y.test[0], y.test[1]], ciz: (px) => y.ciz(aynala(px, y.w, true)) };
  }
  return solYanlar[id];
}

/**
 * Süsün yöne göre görünümü { w, h, test, ciz }: 0 ön, 1 sağ yan, 2 arka, 3 sol yan.
 * petTur: hayvan yatağı türe göre çizilir (kurbağada nilüfer, her yandan aynı).
 */
export function susGorunumu(id, yon = 0, { petTur } = {}) {
  const tureGore = PET_TURE_GORE[id]?.[petTur];
  if (tureGore) return tureGore;
  const d = DONUS_CIZIM[id];
  if (!d || !yon) return SUS_YERLERI[id];
  if (yon === 1) return d.yan;
  if (yon === 2) return d.arka;
  return solYan(id);
}
