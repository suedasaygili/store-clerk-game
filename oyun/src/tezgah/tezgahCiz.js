// Ana ekranın dünyası (tezgâh arkasından bakış, Sueda'nın seçtiği A görünümü), piksel sanat. İki bakış (Sueda):
// üstte pencere görünümü (taş duvar, kemerli pencerede müşteri, iki kenarda yarım görünen raflar),
// altta tezgâh görünümü (gelen/hazır tepsileri, müşteri fişi, dört tamir köşesi: cam ve rün açık, ikisi kilitli).
import { PIKSEL } from '../aletler/incele/kureCiz.js';
import { bayer } from '../aletler/incele/pikselSanat.js';
import { musteriyiBoya, MUSTERI_BOYUT } from '../musteri/musteriCiz.js';
import { SAYI } from '../ayarlar.js';
import { sandikBoya, SANDIK_BOYUT, tilsimBoya } from '../sandik/sandikCiz.js';
import { VITRIN_KUTUSU } from '../sandik/sandikKurallari.js';

export const TEZGAH_RENK = {
  duvar: '#2a2440', harc: '#1c1730', tugla: '#332b4a',
  cerceve: '#a0683a', cerceveKoyu: '#5a3820', gok: '#2f5a8a', gokKoyu: '#264870', yildiz: '#cfe8f0', siluet: '#120f1c',
  tezgahUst: '#c08040', tezgahAcik: '#e0a060', golge: '#3b2416',
  yanTahta: '#4a2e1a', yanTahtaAcik: '#6a4428', // fareyle yana bakınca görünen tezgâh ucu
  cam: '#8a5a30', camKoyu: '#7a4e28', kilitli: '#3b2a20', kilitliKoyu: '#2e2118', ayrac: '#1c1410',
  kilit: '#8a8299', kilitKoyu: '#5a5466', tepsi: '#7a5a2a', tepsiKenar: '#b08a4a',
  raf: '#5a3820', rafAcik: '#7a4e2c', kure: '#9fd0f0', kureKoyu: '#4a7aa8', kureAcik: '#ffffff', ayak: '#5a3820',
};
import { SUS_YERLERI } from './susCiz.js';
import { susKonumu } from '../dekor/yerlesimKurallari.js';
import { cizimSirasi, ODA_ALANLARI } from '../dekor/oda.js';
import { susuYerindeBoya, egikTestNoktasi, ekranCercevesi } from '../dekor/yanDuvar.js';
import { susGolgesi, susGorunumu } from './susCiz.js';
import { YENI_CIZIMLER } from '../yeniEsyalar/cizimler.js';
const R = TEZGAH_RENK;

// Sanat pikseli cinsinden yerler. Dünya 330×260 (×4 = 1320×1040): üst yarı pencere görünümü, alt yarı tezgâh görünümü.
// Fareyle yana bakınca (Sueda) iki yanda `yan` sanat pikseli daha görünür: tuval x = -yan … w + yan.
export const DUNYA_SANAT = { w: 330, h: 260, ayrim: 130, yan: 16 };
const PENCERE = { x: 121, y: 6, w: 88, h: 106 };
const MUSTERI_OLCEK = 2;
const TEZGAH_UST = 118; // pencere görünümünün altında tezgâhın üst kenarı görünür
const ON = 170; // köşelerin başladığı satır (tezgâh görünümü)
export const KOSE_SINIRLARI = [[0, 83], [83, 166], [166, 248], [248, 330]];
const GELEN = { x: 140, y: 160, w: 16, h: 4 };
const HAZIR = { x: 176, y: 160, w: 16, h: 4 };
const FIS = { x: 76, y: 140, w: 58, h: 25 }; // müşteri fişi: gelen tepsisinin solunda kâğıt
const ESYA = { w: 12, h: 14 }; // küre + küçük ayak ya da tılsım
// Raflar ekranın iki kenarında kesik (Sueda: "kenardan raflar yarım gözüküyor"): her yanda 3 satır × 2 yuva
const RAF_SATIRLARI = [44, 76, 108];
const RAF_YUVALARI = [16, 42, 276, 302]; // ilk ikisi sol raf, son ikisi sağ raf
// Aletlerin eski (tek ekran) çiziminden yeni köşelere kayması, alet alet (köşeye dağınık ve dolu dursun)
const CAM_KAYMA = { buyutec: [3, 110], kiskac: [14, 110], lamba: [5, 133], tabla: [20, 119] };
const ORS = { x: 272, y: 204 }; // metal ve mekanik köşesi: örs ve üstünde çekiç (Çekiç)
const HALKA_ANAHTARI = { x: 256, y: 232 };
const BILEGI_TASI = { x: 290, y: 234 }; // metal köşesinin sağ altı: kaidede bileği taşı (Bile, hançer) // metal köşesinin sol altı: pirinç halka anahtarı (Halka hizala, pusula)
const IGNE_YASTIGI = { x: 192, y: 196 }; // kâğıt ve kumaş köşesi: iğne yastığı + iplik makarası (Dikiş)
const PENSE = { x: 132, y: 234 }; // kuyumcu pensesi: rün köşesinin sağ altı (Taş yuvası)
const AG_YERI = { x: 56, y: 208 }; // ateşböceği ağı: cam köşesinde huninin sağı (Işık, büyülü fener)
const PAKET_YERI = { x: 204, y: 146 }; // hediye paketi (yeni alet): hazır tepsisinin sağında, tezgâh üstünde kutu + makara
const VITRIN_YERI = { x: VITRIN_KUTUSU.x, y: VITRIN_KUTUSU.y + 11 }; // tılsım vitrini (sandık 4. adım): pencerenin sağında duvarda küçük raf; tılsım üstünde
const SANDIK_YERI = { x: 272, y: 144 }; // sandık (2026-12-11): tezgâhın üst şeridinin sağ ucu, boş yer
const SUNGER_YERI = { x: 118, y: 190 }; // sarı sünger: rün köşesinin ortası, kalemin altı (Sil, lanetli kolye)
const RUN_KAYMA = { kalem: [21, 114], sise: [41, 110], tabla: [28, 116] };

function tuval(sahne, anahtar, w, h) {
  if (sahne.textures.exists(anahtar)) sahne.textures.remove(anahtar);
  return sahne.textures.createCanvas(anahtar, w, h);
}
const nokta = (ctx, renk, x, y, w = 1, h = 1) => { ctx.fillStyle = renk; ctx.fillRect(x, y, w, h); };

/** Bir rafın arkalığı, tahtaları ve ekrana bakan yan dikmesi; x0–x1 arası, dikme `dikme` sütununda. */
function rafCiz(c, x0, x1, dikme) {
  nokta(c, R.kilitliKoyu, x0, 10, x1 - x0, TEZGAH_UST - 10);
  for (let y = 12; y < TEZGAH_UST; y += 9) nokta(c, R.kilitli, x0, y, x1 - x0, 1); // arkalık tahtaları
  nokta(c, R.raf, x0, 8, x1 - x0, 3); nokta(c, R.rafAcik, x0, 8, x1 - x0, 1);
  for (const ry of RAF_SATIRLARI) { nokta(c, R.raf, x0, ry, x1 - x0, 3); nokta(c, R.rafAcik, x0, ry, x1 - x0, 1); nokta(c, R.golge, x0, ry + 3, x1 - x0, 1); }
  nokta(c, R.cerceveKoyu, dikme, 8, 4, TEZGAH_UST - 8); nokta(c, R.raf, dikme + 1, 8, 2, TEZGAH_UST - 8);
}

/**
 * dunya: eşya ve sahne resimlerinin konacağı kap (ana kamera). esyalar: { pencere, raf, tepsi, hazir }.
 * Kutular DÜNYA koordinatında (0..1320 × 0..1040).
 */
export function tezgahCiz(sahne, dunya, koseler, esyalar = {}) {
  const { w, h, ayrim, yan } = DUNYA_SANAT;
  const oyun = (k, pay = 0) => ({
    x: (k.x - pay) * PIKSEL, y: (k.y - pay) * PIKSEL, w: (k.w + 2 * pay) * PIKSEL, h: (k.h + 2 * pay) * PIKSEL,
  });
  const t = tuval(sahne, 'tezgah-sahne', w + 2 * yan, h);
  const c = t.context;
  c.save();
  c.translate(yan, 0); // çizim koordinatları değişmesin: 0..w eskisi gibi, yanlar eksi ve w'nin ötesi

  // --- Pencere görünümü (0..ayrim) ---
  nokta(c, R.duvar, -yan, 0, w + 2 * yan, TEZGAH_UST);
  for (let y = 0; y < TEZGAH_UST; y += 7) {
    nokta(c, R.harc, -yan, y, w + 2 * yan, 1);
    const kay = (y / 7) % 2 ? 6 : 0;
    for (let x = -kay - 24; x < w + yan; x += 12) {
      nokta(c, R.harc, x, y, 1, 7);
      if (((x * 7 + y * 3) >>> 0) % 5 === 0) nokta(c, R.tugla, x + 1, y + 1, 11, 1);
    }
  }
  rafCiz(c, -yan, 66, 66);
  rafCiz(c, 264, w + yan, 260);
  // Rafların dış uçları: yalnız yana bakınca görünür (Sueda: kenardan yarım görünen raflar)
  for (const x of [-yan, w + yan - 4]) { nokta(c, R.cerceveKoyu, x, 8, 4, TEZGAH_UST - 8); nokta(c, R.raf, x + 1, 8, 2, TEZGAH_UST - 8); }

  // Pencere: kemer, gece göğü, yıldızlar (müşteri ayrı doku: musteriCiz)
  const P = PENCERE;
  const kemerR = P.w / 2;
  const kx = P.x + kemerR;
  const kemerMi = (x, y, r) => y < P.y + kemerR && Math.hypot(x + 0.5 - kx, y + 0.5 - (P.y + kemerR)) > r;
  for (let y = P.y; y < P.y + P.h; y++) {
    for (let x = P.x; x < P.x + P.w; x++) {
      if (kemerMi(x, y, kemerR)) continue;
      const kenar = x < P.x + 3 || x >= P.x + P.w - 3 || kemerMi(x, y, kemerR - 3);
      nokta(c, kenar ? R.cerceve : (bayer(x, y) < (y - P.y) / P.h * 0.5 ? R.gokKoyu : R.gok), x, y);
    }
  }
  for (const [x, y] of [[138, 22], [190, 26], [150, 34], [198, 44], [176, 16]]) nokta(c, R.yildiz, x, y);
  nokta(c, R.cerceveKoyu, P.x - 3, P.y + P.h - 1, P.w + 6, 3); // pencere eşiği
  // Tezgâhın üst kenarı (aşağıda tezgâh olduğu belli olsun)
  nokta(c, R.tezgahUst, -yan, TEZGAH_UST, w + 2 * yan, ON - TEZGAH_UST);
  nokta(c, R.tezgahAcik, -yan, TEZGAH_UST, w + 2 * yan, 1);

  // --- Tezgâh görünümü (ayrim..h) ---
  nokta(c, R.golge, -yan, ayrim, w + 2 * yan, 1); // iki görünümün sınırı: tezgâhın ön kenarına bakış
  nokta(c, R.golge, -yan, ON - 1, w + 2 * yan, 1);
  // Köşelerin iki yanında tezgâhın koyu yan tahtası (yalnız yana bakınca görünür)
  for (const x of [-yan, w]) nokta(c, R.yanTahta, x, ON, yan, h - ON);
  nokta(c, R.yanTahtaAcik, -1, ON, 1, h - ON); nokta(c, R.yanTahtaAcik, w, ON, 1, h - ON);
  for (const tp of [GELEN, HAZIR]) { nokta(c, R.tepsiKenar, tp.x - 1, tp.y, tp.w + 2, tp.h); nokta(c, R.tepsi, tp.x, tp.y + 1, tp.w, tp.h - 2); }

  const koseKutulari = koseler.map((k, i) => {
    const [x0, x1] = KOSE_SINIRLARI[i];
    if (k.acik) {
      for (let y = ON; y < h; y++) for (let x = x0; x < x1; x++) nokta(c, bayer(x, y) < Math.max(0, (y - ON) / (h - ON) - 0.5) ? R.camKoyu : R.cam, x, y);
    } else {
      nokta(c, R.kilitli, x0, ON, x1 - x0, h - ON);
      const mx = Math.round((x0 + x1) / 2);
      const ky = ON + 44;
      nokta(c, R.kilitKoyu, mx - 3, ky, 6, 1); nokta(c, R.kilitKoyu, mx - 3, ky, 1, 4); nokta(c, R.kilitKoyu, mx + 2, ky, 1, 4);
      nokta(c, R.kilit, mx - 4, ky + 4, 8, 7); nokta(c, R.kilitKoyu, mx, ky + 6, 1, 3);
    }
    if (i > 0) nokta(c, R.ayrac, x0, ON, 1, h - ON);
    return { id: k.id, kutu: oyun({ x: x0, y: ON, w: x1 - x0, h: h - ON }) };
  });
  aletleriCiz(c);
  agiCiz(c);
  const runAcik = koseler.find((k) => k.id === 'run')?.acik;
  const runIsareti = runAcik ? runAletleriniCiz(c) : null;
  if (runAcik) penseyiCiz(c);
  if (runAcik) sungeriCiz(c);
  const kagitAcik = koseler.find((k) => k.id === 'kagit')?.acik;
  if (kagitAcik) dikisAletleriniCiz(c);
  const metalAcik = koseler.find((k) => k.id === 'mekanik')?.acik;
  if (metalAcik) cekicAletleriniCiz(c);
  if (metalAcik) halkaAnahtariniCiz(c);
  if (metalAcik) bilegiTasiniCiz(c);
  const { pencere = null, raf = [], tepsi = null, hazir = null, musteri = null, musteriIfadesi = 'normal', sira = 0, hatiralar = [], susler = [], yerlesim = {}, petTur, paketAleti = false, hazirPaketli = false, sandikAnahtarli = false, vitrin = null } = esyalar;
  if (paketAleti) paketAletiniCiz(c);
  sandikBoya(c, SANDIK_YERI.x, SANDIK_YERI.y, { anahtarli: sandikAnahtarli });
  if (sandikAnahtarli) { // vitrin rafı: sandık açılınca duvarda belirir
    nokta(c, R.golge, VITRIN_YERI.x + 1, VITRIN_YERI.y + 3, 16, 1);
    nokta(c, R.cerceveKoyu, VITRIN_YERI.x, VITRIN_YERI.y, 16, 3); nokta(c, R.raf, VITRIN_YERI.x, VITRIN_YERI.y, 16, 2); nokta(c, R.rafAcik, VITRIN_YERI.x, VITRIN_YERI.y, 16, 1);
    if (vitrin) tilsimBoya(c, vitrin, VITRIN_YERI.x + 3, VITRIN_YERI.y - 10);
  }
  const fisEsyasi = tepsi ?? hazir;
  if (fisEsyasi) { // fiş kâğıdı (yazıları sahne ekler)
    nokta(c, R.golge, FIS.x + 1, FIS.y + 1, FIS.w, FIS.h);
    nokta(c, '#efe3c4', FIS.x, FIS.y, FIS.w, FIS.h);
    nokta(c, '#c8b890', FIS.x, FIS.y + FIS.h - 1, FIS.w, 1);
    nokta(c, '#a0683a', FIS.x + FIS.w / 2 - 1, FIS.y, 2, 2); // raptiye
  }
  c.restore();
  t.refresh();
  dunya.add(sahne.add.image(-yan * PIKSEL, 0, 'tezgah-sahne').setOrigin(0).setScale(PIKSEL));

  // Pencerede hep tek müşteri (Sueda); bir müşteri pikseli = MUSTERI_OLCEK sanat pikseli. Uzattığı eşya önünde çizilir.
  let musteriKutusu = null;
  let musteriResmi = null;
  if (musteri) {
    const anahtar = musteriDokusu(sahne, musteri, musteriIfadesi);
    const mw = MUSTERI_BOYUT.w * MUSTERI_OLCEK;
    const mh = MUSTERI_BOYUT.h * MUSTERI_OLCEK;
    const mx = Math.round(P.x + (P.w - mw) / 2);
    const my = P.y + P.h - 1 - mh;
    musteriResmi = sahne.add.image(mx * PIKSEL, my * PIKSEL, anahtar).setOrigin(0).setScale(PIKSEL * MUSTERI_OLCEK);
    dunya.add(musteriResmi);
    musteriKutusu = oyun({ x: mx, y: my, w: mw, h: mh });
  }
  // Sırada bekleyenler: pencerenin sağında duvarda "+N" rozeti (sayılar Press Start 2P)
  let siraYazisi = null;
  let rozetKutusu = null;
  if (sira > 0) {
    const rx = (P.x + P.w + 5) * PIKSEL;
    const ry = (P.y + 58) * PIKSEL;
    const g = sahne.add.graphics();
    g.fillStyle(0x5a3820).fillRoundedRect(rx, ry, 76, 44, 8);
    g.fillStyle(0xefe0c0).fillRoundedRect(rx + 4, ry + 4, 68, 36, 6);
    siraYazisi = sahne.add.text(rx + 38, ry + 23, `+${sira}`, { fontFamily: SAYI, fontSize: '16px', color: '#5a3820' }).setOrigin(0.5);
    dunya.add([g, siraYazisi]);
    rozetKutusu = { x: rx, y: ry, w: 76, h: 44 };
  }

  // Özel müşterilerin hatıraları duvarda, pencerenin iki yanında (son ziyarette bırakılır)
  const hatiraKutulari = {};
  for (const id of hatiralar) {
    const h = HATIRALAR[id];
    if (!h) continue;
    const H = { x: P.x + h.x, y: P.y + h.y, w: h.w, h: h.h };
    const g = sahne.add.graphics();
    h.ciz((renk, x, y, w = 1, yk = 1) => g.fillStyle(renk).fillRect((H.x + x) * PIKSEL, (H.y + y) * PIKSEL, w * PIKSEL, yk * PIKSEL), H);
    dunya.add(g);
    hatiraKutulari[id] = oyun(H);
  }

  // Sikkeyle alınan süsler (Sueda, 2026-12-07): oyuncunun koyduğu yerde (dukkan.yerlesim), yoksa varsayılan yerinde
  const susKutulari = {};
  const susNesneleri = {}; // id → çizim nesnesi (evcil hayvan derinlikte bunların arasına girer)
  // Arka odanın zemininde arkadakiler önce çizilir, öndeki onu örter (Sueda 2026-12-09: "biraz depth")
  const konanlar = susler.filter((id) => SUS_YERLERI[id] && yerlesim?.[id]) // kutudaki süs (Sueda 2026-12-08) dükkânda görünmez
    .map((id) => { const c = susGorunumu(id, yerlesim[id].yon, { petTur }); return { id, ...susKonumu({ yerlesim }, id, c), w: c.w, h: c.h }; });
  for (const id of cizimSirasi(konanlar, ODA_ALANLARI)) {
    const yon = yerlesim[id].yon ?? 0; // Sueda 2026-12-09: süs 90° döner (yandan/arkadan çizim)
    const c = susGorunumu(id, yon, { petTur });
    const y = { ...c, ...susKonumu({ yerlesim }, id, c) }; // oyuncunun koyduğu yer
    const g = sahne.add.graphics();
    susGolgesi(id, (renk, x, yy, w, yk, a) => g.fillStyle(renk, a).fillRect((y.x + x) * PIKSEL, (y.y + yy) * PIKSEL, w * PIKSEL, yk * PIKSEL), c);
    // Yan duvardaki süs (2026-12-10) perspektifle, öbürleri düz
    susuYerindeBoya(c, y, (renk, x, yy, w, yk) => g.fillStyle(renk).fillRect(x * PIKSEL, yy * PIKSEL, w * PIKSEL, yk * PIKSEL));
    dunya.add(g);
    susNesneleri[id] = g;
    const t = egikTestNoktasi(c, y);
    susKutulari[id] = { ...oyun(ekranCercevesi({ ...y, w: c.w, h: c.h })), yon, test: { x: t.x * PIKSEL, y: t.y * PIKSEL } };
  }

  const dokuAnahtari = (e) => {
    if (e === hazir && hazirPaketli) return hediyeKutusuDokusu(sahne); // paketlenmiş hazır eşya kutu olarak görünür
    const anahtar = `tezgah-esya-${e.id}`;
    if (!sahne.textures.exists(anahtar)) {
      const et = sahne.textures.createCanvas(anahtar, ESYA.w, ESYA.h);
      esyaKucukBoya(et.context, e);
      et.refresh();
    }
    return anahtar;
  };
  const resimler = {};
  const koy = (e, sx, sy, ad = null) => {
    const r = sahne.add.image(sx * PIKSEL, sy * PIKSEL, dokuAnahtari(e)).setOrigin(0).setScale(PIKSEL);
    dunya.add(r);
    if (ad) resimler[ad] = r;
    return oyun({ x: sx, y: sy, w: ESYA.w, h: ESYA.h }, 1);
  };
  const api = { musteriKutusu, musteriResmi, siraYazisi, rozetKutusu, hatiraKutulari, susKutulari, susNesneleri, pencereKutusu: oyun(PENCERE), gelenTepsisi: oyun(GELEN), hazirTepsisi: oyun(HAZIR), koseKutulari };
  // Her alet kendi ekranını açar (Sueda: tıkladığım istasyona gireyim); sanat pikseli kutuları, 2 px pay
  const aletler = [
    ['cam', 'Incele', { x: 8, y: 178, w: 20, h: 20 }], ['cam', 'Sabitle', { x: 50, y: 180, w: 23, h: 19 }],
    ['cam', 'Onar', { x: 12, y: 226, w: 14, h: 19 }], ['cam', 'Parlat', { x: 48, y: 232, w: 25, h: 16 }],
    ['cam', 'Doldur', { x: 29, y: 202, w: 21, h: 16 }], ['cam', 'Isik', { x: AG_YERI.x, y: AG_YERI.y, w: 20, h: 12 }],
  ];
  if (runAcik) aletler.push(['run', 'Tas', { x: PENSE.x, y: PENSE.y, w: 22, h: 12 }]);
  if (runAcik) aletler.push(['run', 'Sil', { x: SUNGER_YERI.x, y: SUNGER_YERI.y, w: 16, h: 11 }]);
  if (kagitAcik) aletler.push(['kagit', 'Dikis', { x: IGNE_YASTIGI.x, y: IGNE_YASTIGI.y, w: 30, h: 16 }]);
  if (metalAcik) aletler.push(['mekanik', 'Cekic', { x: ORS.x, y: ORS.y - 6, w: 34, h: 24 }]);
  if (metalAcik) aletler.push(['mekanik', 'Bile', { x: BILEGI_TASI.x, y: BILEGI_TASI.y, w: 30, h: 10 }]);
  if (metalAcik) aletler.push(['mekanik', 'Halka', { x: HALKA_ANAHTARI.x, y: HALKA_ANAHTARI.y, w: 24, h: 13 }]);
  if (runAcik) aletler.push(['run', 'Run', { x: 95, y: 182, w: 19, h: 9 }], ['run', 'Run', { x: 140, y: 190, w: 12, h: 21 }], ['run', 'Run', { x: 100, y: 222, w: 24, h: 18 }]);
  api.aletKutulari = aletler.map(([kose, hedef, k]) => ({ kose, sahne: hedef, kutu: oyun(k, 2) }));
  if (runIsareti) api.runAletIsareti = { x: (runIsareti.x + 0.5) * PIKSEL, y: (runIsareti.y + 0.5) * PIKSEL };
  api.pencereEsyaKutusu = pencere ? koy(pencere, kx - ESYA.w / 2, P.y + P.h - ESYA.h - 1) : null;
  api.tepsiKutusu = tepsi ? koy(tepsi, GELEN.x + (GELEN.w - ESYA.w) / 2, GELEN.y - ESYA.h + 2) : null;
  api.hazirKutusu = hazir ? koy(hazir, HAZIR.x + (HAZIR.w - ESYA.w) / 2, HAZIR.y - ESYA.h + 2, 'hazir') : null;
  api.hazirResmi = resimler.hazir ?? null;
  api.paketKutusu = paketAleti ? oyun({ x: PAKET_YERI.x, y: PAKET_YERI.y, w: 22, h: 12 }, 2) : null;
  api.fisKutusu = fisEsyasi ? oyun(FIS) : null;
  api.sandikKutusu = oyun({ ...SANDIK_YERI, ...SANDIK_BOYUT }, 1);
  api.vitrinKutusu = sandikAnahtarli && vitrin ? oyun({ x: VITRIN_YERI.x + 3, y: VITRIN_YERI.y - 10, w: 10, h: 10 }) : null;
  // Elde taşınan hazır eşya: ekrana sabit, fareyi izler (bakış değişince elde kalır); dünyaya eklenmez
  api.elResmi = hazir ? sahne.add.image(0, 0, dokuAnahtari(hazir)).setScale(PIKSEL).setDepth(6).setVisible(false) : null;
  const yuvaSayisi = RAF_SATIRLARI.length * RAF_YUVALARI.length;
  api.rafKutulari = raf.slice(0, yuvaSayisi).map((e, i) => {
    const yan = Math.floor(i / 6); // önce sol rafın 6 yuvası, sonra sağ
    const j = i % 6;
    return { id: e.id, kutu: koy(e, RAF_YUVALARI[yan * 2 + (j % 2)], RAF_SATIRLARI[Math.floor(j / 2)] - ESYA.h) };
  });
  return api;
}

// Sueda: aletler tek sıra değil, tezgâhın yüzeyine dağınık ve daha büyük.
const R_KON = (c, renk, cx, cy, r) => {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r) nokta(c, renk, cx + x, cy + y);
};

/** Bir aleti kaydırarak çizer. */
function kaydir(c, [dx, dy], ciz) { c.save(); c.translate(dx, dy); ciz(); c.restore(); }

/** Cam köşesinin aletleri, tezgâha dağınık: büyüteç (sol üst), kıskaç, alev lambası, parlatma tablası, huni + kap (orta). */
function aletleriCiz(c) {
  const K = CAM_KAYMA;
  kaydir(c, K.buyutec, () => { // büyüteç: çerçeveli mercek ve çapraz sap
    R_KON(c, R.golge, 13, 76, 7);
    R_KON(c, R.ayrac, 12, 75, 7); R_KON(c, '#b08a4a', 12, 75, 6); R_KON(c, '#7a9aa8', 12, 75, 4); R_KON(c, '#cfe8f0', 11, 74, 3);
    nokta(c, '#ffffff', 9, 72, 2, 1);
    for (let k = 0; k < 7; k++) { nokta(c, R.ayrac, 17 + k, 80 + k, 3, 2); nokta(c, '#7a4e2c', 18 + k, 80 + k, 1, 1); }
  });
  kaydir(c, K.kiskac, () => { // kıskaç: taban, iki direk, vida mili, ahşap çeneler
    nokta(c, R.golge, 37, 87, 22, 2);
    nokta(c, '#5a5466', 36, 84, 22, 4); nokta(c, '#8a8299', 36, 84, 22, 1);
    nokta(c, '#8a8299', 37, 70, 3, 14); nokta(c, '#8a8299', 54, 70, 3, 14); nokta(c, '#5a5466', 39, 70, 1, 14); nokta(c, '#5a5466', 56, 70, 1, 14);
    nokta(c, '#cfc6dc', 40, 73, 14, 1);
    nokta(c, '#a0683a', 40, 76, 4, 6); nokta(c, '#a0683a', 50, 76, 4, 6); nokta(c, '#e0a060', 40, 76, 4, 1); nokta(c, '#e0a060', 50, 76, 4, 1);
  });
  kaydir(c, K.lamba, () => { // alev lambası: pirinç kaide, mor büyü alevi
    nokta(c, R.golge, 7, 110, 14, 2);
    nokta(c, '#7a5a2a', 8, 106, 12, 4); nokta(c, '#b08a4a', 8, 106, 12, 1); nokta(c, '#7a5a2a', 12, 103, 4, 3);
    nokta(c, '#f08a3a', 11, 96, 6, 7); nokta(c, '#ffe066', 12, 98, 4, 5); nokta(c, '#ffffff', 13, 100, 2, 2);
    nokta(c, '#c9a6ff', 13, 93, 2, 3); nokta(c, '#c9a6ff', 12, 95, 1, 1);
  });
  kaydir(c, K.tabla, () => { // parlatma tablası: tepsi, mor bez, toz kavanozu
    nokta(c, R.golge, 29, 127, 24, 2);
    nokta(c, '#5a3820', 28, 119, 24, 8); nokta(c, '#7a4e2c', 28, 119, 24, 1);
    nokta(c, '#a77ad8', 30, 120, 12, 5); nokta(c, '#8a5ab8', 30, 124, 12, 1);
    nokta(c, R.ayrac, 43, 114, 7, 9); nokta(c, '#4fd1c5', 44, 116, 5, 6); nokta(c, '#9a6a3c', 44, 113, 5, 2);
  });
  // Doldur: metal huni ve küçük bakır iksir kabı (ortada, büyütecin altında)
  nokta(c, R.golge, 31, 217, 18, 2);
  for (let y = 0; y < 6; y++) { // huni gövdesi daralır
    const yari = 6 - y;
    nokta(c, R.ayrac, 36 - yari, 203 + y, 2 * yari + 1, 1);
    if (y > 0) nokta(c, '#9aa4b8', 37 - yari, 203 + y, 2 * yari - 1, 1);
    if (y > 0) nokta(c, '#e0e6f0', 37 - yari, 203 + y, 1, 1);
  }
  nokta(c, '#3a3450', 32, 204, 9, 1);
  nokta(c, R.ayrac, 35, 209, 3, 7); nokta(c, '#9aa4b8', 36, 209, 1, 7);
  nokta(c, R.ayrac, 41, 209, 8, 8); nokta(c, '#b8703c', 42, 210, 6, 6); nokta(c, '#e09a5a', 42, 210, 1, 6);
  nokta(c, '#c83a4a', 42, 210, 6, 1); nokta(c, '#7a4426', 42, 214, 6, 1);
}

/** Rün köşesinin aletleri, tezgâha dağınık: rün kalemi (üst), ışık mürekkebi şişesi (sağ), taş tabla (sol alt). Şişedeki ışık pikselini döner. */
function runAletleriniCiz(c) {
  const K = RUN_KAYMA;
  kaydir(c, K.kalem, () => { // rün kalemi: çapraz, mor sap, gümüş gövde, ışık uç
    for (let k = 0; k < 18; k++) {
      const x = 74 + k;
      const y = 68 + Math.floor(k / 3);
      nokta(c, R.golge, x + 1, y + 2, 1, 1);
      nokta(c, k < 6 ? '#3a2a5a' : k < 16 ? '#cfd8e0' : '#7fe8ff', x, y, 1, 2);
    }
    nokta(c, '#7fe8ff', 77, 69, 1, 1);
  });
  kaydir(c, K.sise, () => { // ışık mürekkebi şişesi
    nokta(c, R.golge, 99, 99, 12, 2);
    nokta(c, R.ayrac, 99, 84, 11, 15); nokta(c, '#2a8aa8', 100, 88, 9, 10); nokta(c, '#7fe8ff', 101, 89, 4, 4); nokta(c, '#e8ffff', 101, 89, 1, 1);
    nokta(c, '#7a4e2c', 101, 80, 7, 4); nokta(c, '#9a6a3c', 101, 80, 7, 1);
  });
  kaydir(c, K.tabla, () => { // taş tabla, üstünde rün
    nokta(c, R.golge, 74, 122, 22, 2);
    nokta(c, '#6e6684', 72, 106, 22, 16); nokta(c, '#8a8299', 72, 106, 22, 1); nokta(c, '#4a4460', 72, 121, 22, 1);
    nokta(c, '#3a3450', 82, 109, 2, 10); nokta(c, '#3a3450', 78, 109, 4, 2); nokta(c, '#3a3450', 84, 109, 4, 2); nokta(c, '#3a3450', 79, 113, 8, 1);
  });
  return { x: 102 + K.sise[0], y: 90 + K.sise[1] }; // şişedeki ışık pikseli
}

/** Kuyumcu pensesi (Taş yuvası): solda gümüş ince ağız, ortada mafsal, sağa açılan iki mor saplı kol. */
/** Ateşböceği ağı (Işık): yuvarlak ağ çemberi, ahşap sap. */
function agiCiz(c) {
  const { x, y } = AG_YERI;
  nokta(c, R.golge, x + 1, y + 11, 19, 2);
  for (let j = 0; j < 12; j++) {
    for (let i = 0; i < 12; i++) {
      const u = Math.hypot(i + 0.5 - 6, j + 0.5 - 6);
      if (u > 5.8) continue;
      nokta(c, u > 4.6 ? R.siluet : (i + j) % 2 ? '#7a828a' : '#b8c0c8', x + i, y + j);
    }
  }
  nokta(c, R.siluet, x + 11, y + 5, 9, 3); nokta(c, '#7a4a2a', x + 12, y + 6, 8, 1);
}

/** Küçük tuhaf telefon (ESYA boyutunda): koyu kasa, lekeli karanlık ekran. */
function telefonuCiz(c) {
  nokta(c, R.siluet, 2, 0, 8, 14); nokta(c, '#3a3a44', 3, 1, 6, 12);
  nokta(c, '#1a2838', 3, 2, 6, 9); nokta(c, '#6a5a48', 4, 4, 2, 1); nokta(c, '#6a5a48', 5, 5, 2, 1); nokta(c, '#6a5a48', 4, 7, 3, 1);
  nokta(c, '#5a5a6a', 5, 12, 2, 1);
}

/** Küçük büyülü fener (ESYA boyutunda): halka, şapka, sönük cam, taban. */
function feneriCiz(c) {
  nokta(c, R.siluet, 4, 0, 4, 2); nokta(c, R.siluet, 2, 2, 8, 2); nokta(c, '#3a3a48', 3, 3, 6, 1);
  nokta(c, R.siluet, 2, 4, 8, 8); nokta(c, '#4a4030', 3, 4, 6, 8); nokta(c, '#3a3a48', 6, 4, 1, 8); nokta(c, '#7a6430', 4, 6, 1, 2);
  nokta(c, R.siluet, 1, 12, 10, 2); nokta(c, '#6a6a7a', 2, 12, 8, 1);
}

/** Hediye paketi aleti: mavi kutu (kırmızı kurdeleli) + yanında kurdele makarası. */
function paketAletiniCiz(c) {
  const { x, y } = PAKET_YERI;
  nokta(c, R.golge, x + 1, y + 11, 22, 2);
  hediyeKutusuBoya(c, x, y + 1, 12, 10);
  nokta(c, R.siluet, x + 14, y + 4, 8, 7); nokta(c, '#6a4428', x + 15, y + 5, 6, 1); nokta(c, '#6a4428', x + 15, y + 9, 6, 1);
  nokta(c, '#d84860', x + 15, y + 6, 6, 3); nokta(c, '#f08898', x + 15, y + 6, 6, 1);
}

/** Küçük hediye kutusu (w × h): kontur, mavi kâğıt, kırmızı çapraz kurdele, üstte fiyonk. */
function hediyeKutusuBoya(c, x, y, w, h) {
  nokta(c, R.siluet, x, y + 2, w, h - 2);
  nokta(c, '#5aa8c8', x + 1, y + 3, w - 2, h - 4); nokta(c, '#8ccbe0', x + 1, y + 3, w - 2, 1); nokta(c, '#3a7a9a', x + 1, y + h - 2, w - 2, 1);
  const mx = x + Math.floor(w / 2) - 1;
  nokta(c, '#d84860', mx, y + 3, 2, h - 4); nokta(c, '#d84860', x + 1, y + Math.floor(h / 2) + 1, w - 2, 1);
  nokta(c, R.siluet, mx - 3, y, 8, 3); nokta(c, '#d84860', mx - 2, y, 2, 2); nokta(c, '#d84860', mx + 2, y, 2, 2); nokta(c, '#9a2a40', mx, y + 1, 2, 1);
}

/** Paketlenmiş hazır eşyanın küçük resmi (ESYA ölçüsünde, alt kısımda kutu). */
function hediyeKutusuDokusu(sahne) {
  const anahtar = 'tezgah-hediye-kutusu';
  if (!sahne.textures.exists(anahtar)) {
    const et = sahne.textures.createCanvas(anahtar, ESYA.w, ESYA.h);
    hediyeKutusuBoya(et.context, 0, ESYA.h - 11, ESYA.w, 11);
    et.refresh();
  }
  return anahtar;
}

/** Sarı sünger (Sil): gölgesiyle, üstünde delikler. */
function sungeriCiz(c) {
  const { x, y } = SUNGER_YERI;
  nokta(c, R.golge, x + 1, y + 9, 15, 2);
  nokta(c, R.siluet, x, y, 16, 10); nokta(c, '#e8c040', x + 1, y + 1, 14, 8); nokta(c, '#f4dc78', x + 1, y + 1, 14, 1);
  for (const [dx, dy] of [[3, 3], [8, 4], [12, 3], [5, 6], [10, 6]]) nokta(c, '#b8902a', x + dx, y + dy);
}

function penseyiCiz(c) {
  const { x, y } = PENSE;
  nokta(c, R.golge, x + 1, y + 10, 21, 2);
  nokta(c, R.siluet, x, y + 4, 9, 4); nokta(c, '#cfd8e0', x + 1, y + 5, 8, 1); nokta(c, '#8a96a0', x + 1, y + 6, 8, 1); // ağız
  nokta(c, R.siluet, x + 8, y + 3, 4, 6); nokta(c, '#e0a83a', x + 9, y + 5, 2, 2); // mafsal (altın vida)
  for (let k = 0; k < 10; k++) { // iki kol, sağa doğru açılır
    const yuk = Math.floor(k / 3);
    nokta(c, R.siluet, x + 12 + k, y + 3 - yuk, 1, 3); nokta(c, k < 3 ? '#8a96a0' : '#a05ad8', x + 12 + k, y + 4 - yuk, 1, 1);
    nokta(c, R.siluet, x + 12 + k, y + 7 + yuk, 1, 3); nokta(c, k < 3 ? '#8a96a0' : '#5a2a8a', x + 12 + k, y + 8 + yuk, 1, 1);
  }
}

/** Dikiş aletleri: kırmızı iğne yastığı (iğneler batık) ve yanında gümüş iplik makarası. */
function dikisAletleriniCiz(c) {
  const { x, y } = IGNE_YASTIGI;
  nokta(c, R.golge, x + 1, y + 14, 29, 2);
  for (let yy = 4; yy < 14; yy++) { // yastık: yarım daire
    for (let xx = 0; xx < 16; xx++) {
      const u = Math.hypot(xx + 0.5 - 8, (yy + 0.5 - 13) * 1.4);
      if (u > 8) continue;
      nokta(c, u > 7 ? R.siluet : xx + yy < 12 ? '#e0605a' : xx > 10 ? '#8a2a2a' : '#c03a3a', x + xx, y + yy);
    }
  }
  nokta(c, R.siluet, x, y + 13, 16, 2); nokta(c, '#7a4e2c', x + 1, y + 13, 14, 1); // taban
  for (const [ix, iy] of [[4, 2], [8, 0], [12, 3]]) { nokta(c, '#cfd8e0', x + ix, y + iy + 1, 1, 4); nokta(c, '#ffe066', x + ix, y + iy, 1, 1); } // iğneler
  const m = { x: x + 19, y: y + 2 }; // makara
  nokta(c, R.siluet, m.x, m.y, 10, 3); nokta(c, '#a0683a', m.x + 1, m.y + 1, 8, 1);
  nokta(c, R.siluet, m.x, m.y + 10, 10, 3); nokta(c, '#6a4424', m.x + 1, m.y + 11, 8, 1);
  nokta(c, R.siluet, m.x + 1, m.y + 3, 8, 7);
  for (let k = 0; k < 7; k++) nokta(c, k % 2 ? '#dfe6f4' : '#9aa4b8', m.x + 2, m.y + 3 + k, 6, 1);
}

/** Çekiç aletleri: koyu demir örs, üstüne yatırılmış ahşap saplı çekiç. */
function cekicAletleriniCiz(c) {
  const { x, y } = ORS;
  nokta(c, R.golge, x + 2, y + 17, 30, 2);
  nokta(c, R.siluet, x, y, 32, 6); nokta(c, '#6e6684', x + 1, y + 1, 30, 4); nokta(c, '#8a8299', x + 1, y + 1, 30, 1); // örs üstü
  nokta(c, R.siluet, x - 4, y + 1, 5, 3); nokta(c, '#6e6684', x - 3, y + 2, 4, 1); // boynuz
  nokta(c, R.siluet, x + 9, y + 6, 14, 7); nokta(c, '#4a4460', x + 10, y + 6, 12, 7); // gövde
  nokta(c, R.siluet, x + 5, y + 13, 22, 4); nokta(c, '#6e6684', x + 6, y + 14, 20, 2); // taban
  const cy = y - 6; // çekiç
  nokta(c, R.siluet, x + 6, cy, 7, 7); nokta(c, '#5a6078', x + 7, cy + 1, 5, 5); nokta(c, '#9aa4b8', x + 7, cy + 1, 5, 1);
  nokta(c, R.siluet, x + 12, cy + 2, 16, 3); nokta(c, '#7a4e2c', x + 13, cy + 3, 14, 1);
}

/** Halka anahtarı (Halka hizala): pirinç halka, yanında tutma kolu; halkanın üstünde camgöbeği işaret. */
function halkaAnahtariniCiz(c) {
  const { x, y } = HALKA_ANAHTARI;
  nokta(c, R.golge, x + 1, y + 12, 23, 2);
  for (let dy = 0; dy < 12; dy++) {
    for (let dx = 0; dx < 12; dx++) {
      const u = Math.hypot(dx + 0.5 - 6, dy + 0.5 - 6);
      if (u > 6 || u < 2.6) continue;
      nokta(c, u > 5.2 || u < 3.4 ? R.siluet : dx + dy < 11 ? '#ffe08a' : '#e0a83a', x + dx, y + dy);
    }
  }
  nokta(c, '#7fe8ff', x + 5, y + 1, 2, 1); // işaret
  nokta(c, R.siluet, x + 11, y + 4, 13, 4); nokta(c, '#9a6a1c', x + 12, y + 5, 11, 2); nokta(c, '#e0a83a', x + 12, y + 5, 11, 1); // kol
}

/** Bileği taşı (Bile): ahşap kaide üstünde gri, uzun taş. */
function bilegiTasiniCiz(c) {
  const { x, y } = BILEGI_TASI;
  nokta(c, R.golge, x + 1, y + 9, 30, 2);
  nokta(c, R.siluet, x, y + 5, 30, 4); nokta(c, '#7a4e2c', x + 1, y + 6, 28, 2); // kaide
  nokta(c, R.siluet, x + 2, y, 26, 6); nokta(c, '#6a7488', x + 3, y + 1, 24, 4); nokta(c, '#8a94a8', x + 3, y + 1, 24, 1); // taş
}

/** Küçük büyülü hançer (ESYA boyutunda): mor saplı, altın balçaklı, kırık uçlu çapraz hançer. */
function hanceriCiz(c) {
  for (let k = 0; k < 7; k++) nokta(c, R.siluet, 4 + k, 6 - k, 4, 4); // ağız (çapraz) konturu
  for (let k = 0; k < 7; k++) { nokta(c, '#e6ecf4', 5 + k, 7 - k, 1, 1); nokta(c, '#b8c2d0', 6 + k, 7 - k, 1, 1); nokta(c, '#7a8498', 6 + k, 8 - k, 1, 1); }
  nokta(c, R.siluet, 1, 8, 6, 3); nokta(c, '#e0a83a', 2, 9, 4, 1); // balçak
  nokta(c, R.siluet, 0, 10, 4, 4); nokta(c, '#5a2a5a', 1, 11, 2, 2); // sap
}

/** Küçük büyülü pusula (ESYA boyutunda): pirinç kasa, tepede halka tutamak, kâğıt kadranda kırmızı iğne. */
function pusulayiCiz(c) {
  nokta(c, R.siluet, 5, 0, 2, 2);
  for (let y = 1; y < 14; y++) {
    for (let x = 0; x < 12; x++) {
      const u = Math.hypot(x + 0.5 - 6, y + 0.5 - 7.5);
      if (u > 6) continue;
      nokta(c, u > 5.2 ? R.siluet : u > 4 ? (x + y < 13 ? '#ffe08a' : '#e0a83a') : u > 3.3 ? '#2e3a80' : '#efe3c4', x, y);
    }
  }
  nokta(c, '#d04040', 7, 5, 1, 2); nokta(c, '#d04040', 6, 7, 1, 1); nokta(c, '#9aa4b8', 5, 8, 1, 2); // iğne (yanlış yöne)
}

/** Küçük büyülü kalkan (ESYA boyutunda): altın kenarlı gümüş daire, ortasında göçük. */
function kalkaniCiz(c) {
  for (let y = 1; y < 13; y++) {
    for (let x = 0; x < 12; x++) {
      const u = Math.hypot(x + 0.5 - 6, y + 0.5 - 7);
      if (u > 6) continue;
      nokta(c, u > 5.2 ? R.siluet : u > 4.2 ? '#e0a83a' : u < 1.8 ? '#4a5268' : x + y < 12 ? '#e6ecf4' : '#b8c2d0', x, y);
    }
  }
}

/** Küçük lanetli kolye (ESYA boyutunda): V zincir, gümüş madalyon, ortasında mor (ters) rün. */
function kolyeyiCiz(c) {
  for (let i = 0; i < 4; i++) { nokta(c, '#9aa4b8', 2 + i, i); nokta(c, '#9aa4b8', 9 - i, i); } // zincir
  for (let y = 3; y < 14; y++) {
    for (let x = 0; x < 12; x++) {
      const u = Math.hypot(x + 0.5 - 6, y + 0.5 - 8.5);
      if (u > 5.2) continue;
      nokta(c, u > 4.4 ? R.siluet : x + y < 12 ? '#e6ecf4' : '#b8c2d0', x, y);
    }
  }
  nokta(c, '#5a1a6a', 6, 5, 1, 7); nokta(c, '#5a1a6a', 5, 9); nokta(c, '#5a1a6a', 4, 10); nokta(c, '#5a1a6a', 5, 11); // ters Wunjo
}

/** Küçük büyülü miğfer (ESYA boyutunda): gümüş kubbe, tepede göçük, deri siperlik, yanak korumaları. */
function migferiCiz(c) {
  for (let y = 2; y < 10; y++) {
    for (let x = 0; x < 12; x++) {
      const u = Math.hypot(x + 0.5 - 6, y + 0.5 - 10);
      if (u > 6) continue;
      nokta(c, u > 5.2 ? R.siluet : y === 9 ? '#e0a83a' : x + y < 10 ? '#e6ecf4' : '#b8c2d0', x, y);
    }
  }
  nokta(c, '#4a5268', 5, 4, 2, 2); // göçük
  nokta(c, R.siluet, 0, 10, 12, 2); nokta(c, '#7a4a28', 1, 10, 10, 1); // siperlik
  for (const x of [1, 8]) { nokta(c, R.siluet, x - 1, 11, 4, 3); nokta(c, '#b8c2d0', x, 11, 2, 2); } // yanaklar
}

/** Küçük büyülü pelerin (ESYA boyutunda): mor yaka, altın toka, koyu mavi gövde, ortada yırtık. */
function pelerinCiz(c) {
  nokta(c, R.siluet, 2, 0, 8, 3); nokta(c, '#6a2a5a', 3, 1, 6, 1); nokta(c, '#e0a83a', 5, 1, 2, 1);
  for (let y = 3; y < 14; y++) {
    const yari = 3 + Math.floor((y - 3) / 3);
    nokta(c, R.siluet, 6 - yari - 1, y, 2 * yari + 2, 1);
    nokta(c, '#2e3a80', 6 - yari, y, 2 * yari, 1);
    nokta(c, '#4a5ab0', 6 - yari, y, 1, 1);
  }
  nokta(c, '#3a1030', 6, 5, 1, 5); // yırtık
}

/** Küçük uçan süpürge (ESYA boyutunda): çapraz kahverengi sap, ucunda sarı çalı demeti, bir çalı sarkık. */
function supurgeyiCiz(c) {
  for (let i = 0; i < 9; i++) { nokta(c, R.siluet, 9 - i, i, 3, 2); nokta(c, '#7a4a2a', 10 - i, i, 1, 1); }
  nokta(c, R.siluet, 0, 8, 6, 6); nokta(c, '#d8a84a', 1, 9, 4, 4); nokta(c, '#f0cc6a', 1, 9, 1, 3); nokta(c, '#8a5a2a', 3, 8, 2, 1);
  nokta(c, '#d8a84a', 5, 13, 1, 1); // sarkan çalı
}

/** Küçük büyülü yüzük (ESYA boyutunda): altın halka, tepesinde mor taş. */
function yuzuguCiz(c) {
  for (let y = 4; y < 14; y++) {
    for (let x = 0; x < 12; x++) {
      const u = Math.hypot(x + 0.5 - 6, y + 0.5 - 9);
      if (u > 5 || u < 2.6) continue;
      nokta(c, u > 4.2 || u < 3.4 ? R.siluet : x + y < 13 ? '#ffe08a' : '#e0a83a', x, y);
    }
  }
  nokta(c, R.siluet, 3, 0, 6, 5); nokta(c, '#a05ad8', 4, 1, 4, 3); nokta(c, '#e6b8ff', 4, 1, 1, 1); nokta(c, '#5a2a8a', 7, 3, 1, 1);
}

/** Küçük kristal küre ayağıyla (ESYA boyutunda). */
function kureyiCiz(c) {
  for (let y = 0; y < 11; y++) {
    for (let x = 0; x < 12; x++) {
      const u = Math.hypot(x + 0.5 - 6, y + 0.5 - 5.5);
      if (u > 5.5) continue;
      nokta(c, u > 4.6 ? R.siluet : x + y < 9 ? R.kure : R.kureKoyu, x, y);
    }
  }
  nokta(c, R.kureAcik, 3, 3, 2, 2);
  nokta(c, R.siluet, 2, 10, 8, 4); nokta(c, R.ayak, 3, 11, 6, 2); nokta(c, '#b08a4a', 3, 10, 6, 1);
}

/** Küçük iksir şişesi (ESYA boyutunda): tıpa, boyun, yuvarlak gövde, yarısına kadar kırmızı iksir. */
function siseyiCiz(c) {
  nokta(c, '#6a4424', 5, 0, 2, 2); // tıpa
  nokta(c, R.siluet, 4, 2, 4, 3); nokta(c, R.kure, 5, 2, 2, 3); // boyun
  for (let y = 4; y < 14; y++) {
    for (let x = 0; x < 12; x++) {
      const u = Math.hypot(x + 0.5 - 6, y + 0.5 - 9);
      if (u > 5.2) continue;
      nokta(c, u > 4.3 ? R.siluet : y >= 9 ? (x + y < 15 ? '#b8323f' : '#8a2036') : x + y < 11 ? R.kure : R.kureKoyu, x, y);
    }
  }
  nokta(c, R.kureAcik, 3, 6, 1, 2);
}

/** Küçük koruyucu tılsım (ESYA boyutunda): kordon, bronz disk, sönük rün izleri. Ortası bronz. */
function tilsimiCiz(c) {
  nokta(c, '#7a4e2c', 5, 0, 2, 3); // kordon
  for (let y = 2; y < 14; y++) {
    for (let x = 0; x < 12; x++) {
      const u = Math.hypot(x + 0.5 - 6, y + 0.5 - 8);
      if (u > 5.8) continue;
      nokta(c, u > 4.9 ? R.golge : u > 4 ? R.cam : x + y < 10 ? R.tezgahAcik : R.tezgahUst, x, y);
    }
  }
  nokta(c, '#6a4424', 3, 6, 1, 3); nokta(c, '#6a4424', 8, 6, 1, 3); nokta(c, '#6a4424', 5, 10, 2, 1); // sönük rünler
}

/** Müşterinin pencere dokusu (ifadeye göre ayrı anahtar); yoksa çizilir. -> doku anahtarı */
export function musteriDokusu(sahne, musteri, ifade = 'normal') {
  const anahtar = `musteri-${musteri.tip}-${musteri.varyant}${musteri.ozel ? `-${musteri.ozel}` : ''}-${ifade}`;
  if (!sahne.textures.exists(anahtar)) {
    const mt = sahne.textures.createCanvas(anahtar, MUSTERI_BOYUT.w, MUSTERI_BOYUT.h);
    musteriyiBoya(mt.context, musteri, ifade);
    mt.refresh();
  }
  return anahtar;
}

// Hatıraların yeri (pencereye göre, sanat pikseli) ve çizimi. px(renk, x, y, w, h) kutunun içine boyar.
const CERCEVE = 0x5a3820;
const HATIRALAR = {
  'yildiz-haritasi': { x: -36, y: 34, w: 26, h: 20, ciz(px) { // Yaşlı Orin
    px(CERCEVE, 0, 0, 26, 20); px(0x1c2a48, 2, 2, 22, 16);
    const yildizlar = [[5, 5], [9, 8], [14, 6], [18, 10], [21, 5], [7, 13], [12, 15], [19, 14]];
    for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 4], [5, 6], [6, 7], [7, 3]]) {
      const [x1, y1] = yildizlar[a]; const [x2, y2] = yildizlar[b];
      for (let i = 1; i < 6; i++) px(0x4a6a9a, Math.round(x1 + (x2 - x1) * i / 6), Math.round(y1 + (y2 - y1) * i / 6));
    }
    for (const [x, y] of yildizlar) px(0xf0e070, x, y);
    px(CERCEVE, 12, -2, 2, 2); // çivi
  } },
  'gumus-tuy': { x: -30, y: 62, w: 14, h: 22, ciz(px) { // Lirael
    px(CERCEVE, 0, 0, 14, 22); px(0x2c3a2c, 2, 2, 10, 18);
    for (let i = 0; i < 14; i++) px(0xc8d4e0, 4 + Math.floor(i / 3), 17 - i); // tüyün sapı
    for (let i = 2; i < 13; i += 2) { px(0xe8eef4, 2 + Math.floor(i / 3), 17 - i, 2, 1); px(0xe8eef4, 6 + Math.floor(i / 3), 16 - i, 2, 1); }
    px(CERCEVE, 6, -2, 2, 2);
  } },
  nal: { x: 98, y: 30, w: 14, h: 14, ciz(px) { // Grimsa
    px(0x8a8a94, 1, 1, 3, 11); px(0x8a8a94, 10, 1, 3, 11); px(0x8a8a94, 3, 11, 8, 3); // U biçimi
    px(0xb8b8c4, 1, 1, 1, 10); px(0xb8b8c4, 10, 1, 1, 10); // parlama
    for (const y of [3, 7]) { px(0x3a3a44, 2, y); px(0x3a3a44, 11, y); } // çivi delikleri
    px(CERCEVE, 6, 0, 2, 2);
  } },
  'bakir-para': { x: 98, y: 80, w: 14, h: 14, ciz(px) { // Pip
    px(CERCEVE, 0, 0, 14, 14); px(0x2a2030, 2, 2, 10, 10);
    px(0xc87a3a, 4, 3, 6, 8); px(0xc87a3a, 3, 4, 8, 6); px(0xe8a060, 4, 4, 2, 2); // bakır para
    px(0x8a4a20, 6, 6, 2, 2); // ortası
  } },
  arma: { x: -48, y: 6, w: 14, h: 16, ciz(px) { // Kemikçi Bay Tak: kale arması
    px(0x8a8a94, 0, 0, 14, 11); px(0x8a8a94, 1, 11, 12, 2); px(0x8a8a94, 3, 13, 8, 2); px(0x8a8a94, 5, 15, 4, 1); // kalkan kenarı
    px(0xa83030, 1, 1, 12, 10); px(0xa83030, 2, 11, 10, 2); px(0xa83030, 4, 13, 6, 1);
    px(0xf0c040, 6, 2, 2, 10); px(0xf0c040, 3, 5, 8, 2); // altın haç
    px(CERCEVE, 6, -2, 2, 2);
  } },
  'ejderha-pulu': { x: -28, y: 8, w: 14, h: 14, ciz(px) { // Ser Tüylü
    px(CERCEVE, 0, 0, 14, 14); px(0x2a2030, 2, 2, 10, 10);
    px(0x2e8a6a, 4, 3, 6, 6); px(0x2e8a6a, 5, 9, 4, 1); px(0x2e8a6a, 6, 10, 2, 1); // yeşil pul
    px(0x5ac09a, 5, 4, 2, 3); px(0x1c5a44, 4, 8, 6, 1); // parlama, gölge
    px(CERCEVE, 6, -2, 2, 2);
  } },
  'solgun-gul': { x: -44, y: 88, w: 26, h: 14, ciz(px) { // Soluk Hanım: kurutulmuş gül
    px(CERCEVE, 0, 0, 26, 14); px(0xe8e0d0, 2, 2, 22, 10);
    for (let i = 0; i < 14; i++) px(0x7a9a6a, 4 + i, 8 - Math.floor(i / 7)); // sap
    px(0x7a9a6a, 9, 9, 2, 1); px(0x7a9a6a, 13, 6, 2, 1); // yapraklar
    px(0xc8a0b0, 17, 4, 4, 4); px(0xe0c0cc, 18, 5, 2, 2); px(0xa07888, 17, 7, 4, 1); // soluk gül
    px(CERCEVE, 12, -2, 2, 2);
  } },
  'posta-pulu': { x: 98, y: 8, w: 14, h: 14, ciz(px) { // Mırnav
    px(0xf0e8d0, 0, 0, 14, 14);
    for (let i = 1; i < 14; i += 2) { px(0x2a2030, i, 0); px(0x2a2030, i, 13); px(0x2a2030, 0, i); px(0x2a2030, 13, i); } // dişli kenar
    px(0x3a5a8a, 3, 3, 8, 8); px(0xe0a050, 5, 6, 4, 3); px(0xe0a050, 5, 5); px(0xe0a050, 8, 5); // mavi pul, kedi başı
    px(CERCEVE, 6, -2, 2, 2);
  } },
  telefon: { x: 120, y: 8, w: 10, h: 16, ciz(px) { // Yabancı: çalışmayan telefon
    px(0x20202a, 0, 0, 10, 16); px(0x3a3a48, 1, 2, 8, 11); // kasa, kararmış ekran
    px(0x5a5a6a, 2, 3, 2, 1); px(0x5a5a6a, 3, 4); px(0x5a5a6a, 5, 7); px(0x5a5a6a, 6, 8, 2, 1); // ekran çatlağı
    px(0x5a5a6a, 4, 14, 2, 1); // düğme
    px(CERCEVE, 4, -2, 2, 2);
  } },
  supurge: { x: 120, y: 32, w: 10, h: 60, ciz(px) { // Morla Teyze: eski süpürge
    px(0x7a4a2a, 4, 0, 2, 42); px(0x9a6a3a, 4, 0, 1, 42); // sap
    px(0xa83030, 3, 40, 4, 3); // bağ
    px(0xd8b060, 2, 43, 6, 5); px(0xd8b060, 1, 48, 8, 6); px(0xd8b060, 0, 54, 10, 6); // saman
    for (const x of [2, 4, 6, 8]) px(0xa88040, x, 50, 1, 10); // saman çizgileri
    px(CERCEVE, 4, -2, 2, 2);
  } },
};

/** Eşyanın küçük resmi (ESYA_KUCUK ölçüsünde, raf/tepsi çizimi); Sandık ekranı da kullanır. */
export function esyaKucukBoya(c, e) {
  if (YENI_CIZIMLER[e.cizim]) YENI_CIZIMLER[e.cizim].kucuk(c); else if (e.cizim === 'sise') siseyiCiz(c); else if (e.cizim === 'yuzuk') yuzuguCiz(c); else if (e.cizim === 'pelerin') pelerinCiz(c); else if (e.cizim === 'kalkan') kalkaniCiz(c); else if (e.cizim === 'pusula') pusulayiCiz(c); else if (e.cizim === 'hancer') hanceriCiz(c); else if (e.cizim === 'migfer') migferiCiz(c); else if (e.cizim === 'kolye') kolyeyiCiz(c); else if (e.cizim === 'supurge') supurgeyiCiz(c); else if (e.cizim === 'fener') feneriCiz(c); else if (e.cizim === 'telefon') telefonuCiz(c); else if (e.kure) kureyiCiz(c); else tilsimiCiz(c);
}
export const ESYA_KUCUK = ESYA;
