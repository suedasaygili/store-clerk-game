// Evcil hayvanı Tezgâh sahnesinin dünyasına koyar ve her karede yürütür (Görev 3, 2026-12-09).
// Kurallar saf (petKurallari.petAdimi); burada yalnız sprite, doku ve derinlik sırası.
import { PIKSEL } from '../aletler/incele/kureCiz.js';
import { ODA_ALANLARI, ZEMIN_ARKA, ZEMIN_ON, odaAcikMi } from '../dekor/oda.js';
import { susGorunumu } from '../tezgah/susCiz.js';
import { ilkHal, petAdimi } from './petKurallari.js';
import { petDokusu, kareSec } from './petCiz.js';

const ON_KENAR = 3; // yatağın kediyi örten ön kenarı (alt satır sayısı)
const UYKU_PAYI = 1; // uyuyan kedinin altı yatağın altından bu kadar yukarıda

/** Yerleşmiş süsün sanat pikseli kutusu { x, y, w, h } ya da null (kutudaysa). */
function susKutusu(yerlesim, id) {
  const k = yerlesim?.[id];
  if (!k) return null;
  const c = susGorunumu(id, k.yon ?? 0);
  return { x: k.x, y: k.y, w: c.w, h: c.h };
}

/**
 * Hayvan yoksa, oda kapalıysa ya da yatak kutudaysa null. Değilse { sprite, anlik, guncelle(dt) }.
 * susNesneleri: tezgahCiz'in süs çizimleri (id → nesne); hayvan zeminde onların arasında derinliğe göre sıralanır.
 */
export function petiKur(sahne, dunya, dukkan, susNesneleri = {}) {
  const pet = dukkan?.pet;
  const yatak = susKutusu(dukkan?.yerlesim, 'pet-yatagi');
  if (!pet || !yatak || !odaAcikMi(dukkan)) return null;
  const z = ODA_ALANLARI.zemin[0];
  const zemin = { x: z.x, w: z.w, ust: ZEMIN_ARKA, alt: ZEMIN_ON };
  const kap = susKutusu(dukkan.yerlesim, 'mama-kabi');
  // Zemindeki süsler (derinlik için): altı (y + h) ile birlikte
  const zemindekiler = Object.entries(susNesneleri)
    .map(([id, nesne]) => ({ nesne, kutu: susKutusu(dukkan.yerlesim, id) }))
    .filter((s) => s.kutu && s.kutu.x >= z.x - 1 && s.kutu.y + s.kutu.h >= ZEMIN_ARKA);
  const rastgele = () => (window.__petRastgele ?? Math.random)();
  const doku = (a) => petDokusu(sahne, pet.tur, pet.renk, a.hal, kareSec(pet.tur, a.hal, a.kare));

  const api = { anlik: ilkHal(zemin, yatak, pet.tur), yatak, kap };
  const s = sahne.add.image(0, 0, doku(api.anlik)).setOrigin(0.5, 1).setScale(PIKSEL);
  dunya.add(s);
  api.sprite = s;

  /** Arkasında kalan zemin süslerinin hemen ardına, önündekilerin önüne girer. */
  // Uyurken kedi minderin üstünde, yatağın önünde çizilir; yatağın ön kenarı (alt 3 satır) kedinin üstüne yeniden boyanır
  const yatakYonu = dukkan.yerlesim['pet-yatagi'].yon ?? 0;
  const onKenar = sahne.add.graphics();
  const yg = susGorunumu('pet-yatagi', yatakYonu);
  yg.ciz((renk, x, y, w = 1, h = 1) => {
    const y0 = Math.max(y, yg.h - ON_KENAR); const y1 = y + h;
    if (y1 > y0) onKenar.fillStyle(renk).fillRect((yatak.x + x) * PIKSEL, (yatak.y + y0) * PIKSEL, w * PIKSEL, (y1 - y0) * PIKSEL);
  });
  dunya.add(onKenar);
  api.onKenar = onKenar;
  const yatakNesnesi = susNesneleri['pet-yatagi'];
  const uyuyor = () => api.anlik.hal === 'uyu' && Math.abs(api.anlik.x - (yatak.x + yatak.w / 2)) < 1;
  const siraya = () => {
    const simdi = dunya.getIndex(s);
    onKenar.setVisible(uyuyor());
    if (uyuyor() && yatakNesnesi) { // yatağın hemen önünde, ön kenarın arkasında
      const i = dunya.getIndex(yatakNesnesi);
      if (simdi !== i + 1) dunya.moveTo(s, simdi < i ? i : i + 1);
      dunya.moveTo(onKenar, dunya.getIndex(s) + 1);
      return;
    }
    const ayak = api.anlik.y;
    const arkada = zemindekiler.filter((k) => k.kutu.y + k.kutu.h <= ayak).map((k) => dunya.getIndex(k.nesne));
    const onde = zemindekiler.filter((k) => k.kutu.y + k.kutu.h > ayak).map((k) => dunya.getIndex(k.nesne));
    if (onde.length && simdi > Math.min(...onde)) dunya.moveTo(s, Math.min(...onde));
    else if (arkada.length && simdi < Math.max(...arkada)) dunya.moveTo(s, Math.max(...arkada));
  };
  const ciz = () => {
    const a = api.anlik;
    const y = uyuyor() ? yatak.y + yatak.h - UYKU_PAYI : a.y; // minderin üstünde
    s.setPosition(a.x * PIKSEL, y * PIKSEL);
    s.setFlipX(a.yon < 0);
    const k = doku(a);
    if (s.texture.key !== k) s.setTexture(k);
    siraya();
  };
  api.guncelle = (dt) => {
    api.anlik = petAdimi(api.anlik, dt, { rastgele, zemin, yatak, kap });
    ciz();
  };
  ciz();
  return api;
}
