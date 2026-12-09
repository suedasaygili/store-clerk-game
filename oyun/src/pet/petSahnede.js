// Evcil hayvanı Tezgâh sahnesinin dünyasına koyar ve her karede yürütür (Görev 3, 2026-12-09).
// Kurallar saf (petKurallari.petAdimi); burada yalnız sprite, doku ve derinlik sırası.
import { PIKSEL } from '../aletler/incele/kureCiz.js';
import { ODA_ALANLARI, ZEMIN_ARKA, ZEMIN_ON, odaAcikMi } from '../dekor/oda.js';
import { susGorunumu } from '../tezgah/susCiz.js';
import { ilkHal, petAdimi, sev, PET, PET_BOY } from './petKurallari.js';
import { petDokusu, kareSec } from './petCiz.js';
import { sikkeDokusu, SIKKE } from '../tezgah/sikkeCiz.js';

/** 5×4 piksel kalp: [x, y, genişlik] satırları. */
const KALP = [[0, 0, 2], [3, 0, 2], [0, 1, 5], [1, 2, 3], [2, 3, 1]];
/** Pervazda hayvan 1,5 kat (Sueda 2026-12-09: "pencerede biraz küçük"); tam sayı ekran pikseli kalsın diye 6. */
const PERVAZ_OLCEK = PIKSEL * 1.5;
const ON_KENAR = 3; // yatağın kediyi örten ön kenarı (alt satır sayısı)
const UYKU_PAYI = 1; // uyuyan kedinin altı yatağın altından bu kadar yukarıda

/** Yerleşmiş süsün sanat pikseli kutusu { x, y, w, h } ya da null (kutudaysa). */
function susKutusu(yerlesim, id, petTur) {
  const k = yerlesim?.[id];
  if (!k) return null;
  const c = susGorunumu(id, k.yon ?? 0, { petTur });
  return { x: k.x, y: k.y, w: c.w, h: c.h };
}

/**
 * Hayvan yoksa, oda kapalıysa ya da yatak kutudaysa null. Değilse { sprite, anlik, guncelle(dt) }.
 * susNesneleri: tezgahCiz'in süs çizimleri (id → nesne); hayvan zeminde onların arasında derinliğe göre sıralanır.
 */
export function petiKur(sahne, dunya, dukkan, susNesneleri = {}, pencereKutusu = null) {
  const pet = dukkan?.pet;
  const yatak = susKutusu(dukkan?.yerlesim, 'pet-yatagi', pet?.tur);
  if (!pet || !yatak || !odaAcikMi(dukkan)) return null;
  const z = ODA_ALANLARI.zemin[0];
  const zemin = { x: z.x, w: z.w, ust: ZEMIN_ARKA, alt: ZEMIN_ON };
  const kap = susKutusu(dukkan.yerlesim, 'mama-kabi');
  // Zemindeki süsler (derinlik için): altı (y + h) ile birlikte
  const zemindekiler = Object.entries(susNesneleri)
    .map(([id, nesne]) => ({ nesne, kutu: susKutusu(dukkan.yerlesim, id) }))
    .filter((s) => s.kutu && s.kutu.x >= z.x - 1 && s.kutu.y + s.kutu.h >= ZEMIN_ARKA);
  const rastgele = () => (window.__petRastgele ?? Math.random)();
  const doku = (a) => petDokusu(sahne, pet.tur, pet.renk, a.hal, kareSec(pet.tur, a.hal, a.kare, { yuk: a.yuk ?? 0 }));

  const api = { anlik: ilkHal(zemin, yatak, pet.tur), yatak, kap };
  const boy = PET_BOY[pet.tur];
  const s = sahne.add.image(0, 0, doku(api.anlik)).setOrigin(0.5, 1).setScale(PIKSEL);
  dunya.add(s);
  api.sprite = s;

  /** Arkasında kalan zemin süslerinin hemen ardına, önündekilerin önüne girer. */
  // Uyurken kedi minderin üstünde, yatağın önünde çizilir; yatağın ön kenarı (alt 3 satır) kedinin üstüne yeniden boyanır
  const yatakYonu = dukkan.yerlesim['pet-yatagi'].yon ?? 0;
  const onKenar = sahne.add.graphics();
  const yg = susGorunumu('pet-yatagi', yatakYonu, { petTur: pet.tur });
  const onKenarVar = pet.tur !== 'kurbaga'; // nilüfer yassı: kurbağa yaprağın üstüne oturur, ön kenar örtmez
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
    onKenar.setVisible(onKenarVar && uyuyor());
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
    const y = uyuyor() ? yatak.y + yatak.h - (pet.tur === 'kurbaga' ? 3 : UYKU_PAYI) : a.y; // minderin üstünde
    s.setPosition(a.x * PIKSEL, (y - (a.yuk ?? 0)) * PIKSEL); // kurbağa zıplarken yükselir
    s.setFlipX(a.yon < 0);
    const k = doku(a);
    if (s.texture.key !== k) s.setTexture(k);
    siraya();
    if (api.buluntuResmi) dunya.bringToTop(api.buluntuResmi);
  };
  // Sevilince başının üstünde küçük kalp (Görev 4): kalkarak süzülür
  const kalp = sahne.add.graphics();
  for (const [x, y, w] of KALP) kalp.fillStyle(0xe8486c).fillRect(x * PIKSEL, y * PIKSEL, w * PIKSEL, PIKSEL);
  kalp.fillStyle(0xffb0c0).fillRect(PIKSEL, PIKSEL, PIKSEL, PIKSEL);
  kalp.setVisible(false);
  dunya.add(kalp);
  api.kalp = kalp;
  /** Hayvanın dünya kutusu (ekran ölçeğinde, tıklama için). */
  api.kutu = () => {
    const a = api.anlik;
    return { x: (a.x - boy.w / 2) * PIKSEL, y: (s.y / PIKSEL - boy.h) * PIKSEL, w: boy.w * PIKSEL, h: boy.h * PIKSEL };
  };
  api.sev = () => { api.anlik = sev(api.anlik); ciz(); };

  // Yataktaki buluntu (Görev 7): alınmamış sikke yatağın sağ ucunda parlar; tıklayınca alınır (sahne yönetir)
  const sikkeOlcek = PIKSEL / 2; // 11 piksellik sikke, sanat pikselinin yarısıyla (yatağın yanında küçük)
  const buluntuResmi = sahne.add.image((yatak.x + yatak.w - 4) * PIKSEL, (yatak.y + yatak.h - 2) * PIKSEL, sikkeDokusu(sahne))
    .setOrigin(0.5, 1).setScale(sikkeOlcek).setVisible((pet.buluntu ?? 0) > 0);
  dunya.add(buluntuResmi);
  api.buluntuResmi = buluntuResmi;
  const sb = SIKKE.boy * sikkeOlcek;
  api.buluntuKutusu = () => (buluntuResmi.visible ? { x: buluntuResmi.x - sb / 2 - 8, y: buluntuResmi.y - sb - 8, w: sb + 16, h: sb + 16 } : null);

  // Oyalama (Görev 6): hayvan pencere pervazına atlar, OYALAMA_MS boyunca müşteriye patiyle uzanır; odada görünmez
  const pv = pencereKutusu ?? { x: 121 * PIKSEL, y: 6 * PIKSEL, w: 88 * PIKSEL, h: 106 * PIKSEL };
  const pervaz = sahne.add.image(pv.x + (boy.w / 2 + 3) * PERVAZ_OLCEK, pv.y + pv.h, petDokusu(sahne, pet.tur, pet.renk, 'oyala', 0))
    .setOrigin(0.5, 1).setScale(PERVAZ_OLCEK).setVisible(false);
  dunya.add(pervaz);
  api.pervaz = pervaz;
  let oyalaKalan = 0; let oyalaKare = 0;
  api.oyala = () => { oyalaKalan = PET.OYALAMA_MS; oyalaKare = 0; pervaz.setVisible(true); s.setVisible(false); kalp.setVisible(false); dunya.bringToTop(pervaz); };
  api.guncelle = (dt) => {
    if (oyalaKalan > 0) {
      oyalaKalan -= dt; oyalaKare += dt;
      pervaz.setTexture(petDokusu(sahne, pet.tur, pet.renk, 'oyala', kareSec(pet.tur, 'oyala', Math.floor(oyalaKare / PET.KARE_MS))));
      if (oyalaKalan <= 0) { pervaz.setVisible(false); s.setVisible(true); }
      return; // pencerede: odadaki hâl bekler
    }
    api.anlik = petAdimi(api.anlik, dt, { rastgele, zemin, yatak, kap });
    ciz();
    const a = api.anlik;
    kalp.setVisible(a.hal === 'sevil');
    if (a.hal === 'sevil') {
      const gecen = 1 - a.kalan / PET.SEVIL_MS;
      kalp.setPosition((a.x + (a.yon < 0 ? -5 : 2)) * PIKSEL, (s.y / PIKSEL - boy.h - 5 - gecen * 4) * PIKSEL);
      dunya.bringToTop(kalp);
    }
  };
  ciz();
  return api;
}
