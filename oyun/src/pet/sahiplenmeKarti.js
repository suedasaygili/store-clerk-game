// Sahiplenme kartı (Görev 8, 2026-12-09): yatak alınınca arka odada açılır; oyuncu türü ve rengi seçer, "Sahiplen ›".
// Yalnız odaya bakarken görünür (pencere/tezgâh oyununu örtmesin). Parçalar ui kamerasında (sahne kameraları kurmadan
// önce eklenir). Seçim kalıcı: bir dükkân, bir hayvan. İsim (Sueda 2026-12-09) isteğe bağlı: kart açıkken klavyeyle yazılır.
import Phaser from 'phaser';
import { RENK, YAZI } from '../ayarlar.js';
import { TURLER, HAZIR_TURLER, TUR_ADI, RENK_ADI, adHarfiEkle } from './petKurallari.js';
import { kareBoya } from './petCiz.js';
import { PET_BOY } from './petKurallari.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const P = { x: 330, y: 110, w: 660, h: 380 };
const DERIN = 30;

/**
 * acik: dükkân sahiplenme bekliyor mu. sahiplen(tur, renk, ad): seçim onaylanınca sahnenin çağıracağı işlev.
 * -> { parcalar, goster(gorunur), bilgi() }
 */
export function sahiplenmeKartiKur(sahne, acik, sahiplen) {
  const api = { tur: 'kedi', secili: TURLER.kedi[0], ad: '', gorunur: false, renkler: [], sekmeler: [], dugme: null };
  const parcalar = [];
  const ekle = (o) => { parcalar.push(o.setDepth(DERIN)); return o; };
  if (!acik) {
    api.goster = () => {};
    api.bilgi = () => ({ acik: false, tur: null, secili: null, renkler: [], sekmeler: [], dugme: null });
    api.parcalar = parcalar;
    return api;
  }
  ekle(sahne.add.graphics()).fillStyle(sayiRenk(RENK.panel)).fillRoundedRect(P.x, P.y, P.w, P.h, 8)
    .lineStyle(2, sayiRenk(RENK.vurgu)).strokeRoundedRect(P.x, P.y, P.w, P.h, 8);
  ekle(sahne.add.text(P.x + 24, P.y + 18, 'Yatağa kim gelsin?', { fontFamily: YAZI, fontSize: '22px', color: RENK.vurgu }));

  // Tür sekmeleri: hazır olmayan tür "yakında" yazar, tıklanmaz
  const sekmeCizimi = ekle(sahne.add.graphics());
  const turler = Object.keys(TURLER);
  const sw = (P.w - 48 - 2 * 12) / 3;
  api.sekmeler = turler.map((tur, i) => {
    const kutu = { x: P.x + 24 + i * (sw + 12), y: P.y + 60, w: sw, h: 38 };
    const hazir = HAZIR_TURLER.includes(tur);
    const yazi = ekle(sahne.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, hazir ? TUR_ADI[tur] : `${TUR_ADI[tur]} · yakında`,
      { fontFamily: YAZI, fontSize: '17px', color: hazir ? RENK.yazi : RENK.bekleyenYazi }).setOrigin(0.5));
    ekle(sahne.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: hazir }))
      .on('pointerup', () => { if (api.gorunur && hazir && api.tur !== tur) { api.tur = tur; api.secili = TURLER[tur][0]; renkleriKur(); } });
    return { tur, hazir, kutu, yazi };
  });

  // Renk örnekleri: oturan hayvanın küçük resmi + adı; seçili olan çerçeveli
  let renkParcalari = [];
  const secimCizimi = ekle(sahne.add.graphics());
  const secimiCiz = () => {
    secimCizimi.clear();
    sekmeCizimi.clear();
    for (const s of api.sekmeler) {
      if (s.tur === api.tur) sekmeCizimi.fillStyle(sayiRenk(RENK.vurgu)).fillRoundedRect(s.kutu.x, s.kutu.y, s.kutu.w, s.kutu.h, 4);
      else sekmeCizimi.lineStyle(2, sayiRenk(RENK.cizgi)).strokeRoundedRect(s.kutu.x, s.kutu.y, s.kutu.w, s.kutu.h, 4);
      s.yazi.setColor(s.tur === api.tur ? RENK.zemin : (s.hazir ? RENK.yazi : RENK.bekleyenYazi));
    }
    const r = api.renkler.find((x) => x.renk === api.secili);
    if (r) secimCizimi.lineStyle(3, sayiRenk(RENK.vurgu)).strokeRoundedRect(r.kutu.x, r.kutu.y, r.kutu.w, r.kutu.h, 6);
  };
  function renkleriKur() {
    for (const p of renkParcalari) p.destroy();
    renkParcalari = [];
    const renkler = TURLER[api.tur];
    const ara = 10;
    const kw = Math.min(96, (P.w - 48 - (renkler.length - 1) * ara) / renkler.length);
    const sol = P.x + (P.w - (renkler.length * kw + (renkler.length - 1) * ara)) / 2;
    const { w, h } = PET_BOY[api.tur];
    const olcek = Math.floor(Math.min((kw - 12) / w, 96 / h));
    api.renkler = renkler.map((renk, i) => {
      const kutu = { x: sol + i * (kw + ara), y: P.y + 118, w: kw, h: 150 };
      const g = sahne.add.graphics().setDepth(DERIN);
      g.fillStyle(sayiRenk(RENK.zemin)).fillRoundedRect(kutu.x, kutu.y, kutu.w, kutu.h, 6);
      const rx = Math.round(kutu.x + (kutu.w - w * olcek) / 2); const ry = kutu.y + 14;
      kareBoya(api.tur, renk, 'otur', 0, (c, x, y, pw = 1, ph = 1) => g.fillStyle(c).fillRect(rx + x * olcek, ry + y * olcek, pw * olcek, ph * olcek));
      const ad = sahne.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h - 22, RENK_ADI[renk], { fontFamily: YAZI, fontSize: '15px', color: RENK.yazi }).setOrigin(0.5).setDepth(DERIN);
      const z = sahne.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true }).setDepth(DERIN)
        .on('pointerup', () => { if (api.gorunur) { api.secili = renk; secimiCiz(); } });
      renkParcalari.push(g, ad, z);
      return { tur: api.tur, renk, kutu };
    });
    sahne.cameras.main?.ignore?.(renkParcalari); // sonradan kurulunca da yalnız ui kamerasında
    for (const p of renkParcalari) p.setVisible(api.gorunur);
    secimiCiz();
  }

  const dugme = { x: P.x + P.w - 200, y: P.y + P.h - 62, w: 176, h: 44 };
  api.dugme = dugme;
  ekle(sahne.add.graphics()).lineStyle(2, sayiRenk(RENK.vurgu)).strokeRoundedRect(dugme.x, dugme.y, dugme.w, dugme.h, 4);
  ekle(sahne.add.text(dugme.x + dugme.w / 2, dugme.y + dugme.h / 2, 'Sahiplen ›', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu }).setOrigin(0.5));
  ekle(sahne.add.zone(dugme.x, dugme.y, dugme.w, dugme.h).setOrigin(0).setInteractive({ useHandCursor: true }))
    .on('pointerup', () => { if (api.gorunur) sahiplen(api.tur, api.secili, api.ad); });

  // İsim kutusu: kart açıkken yazılan harfler buraya gelir (tıklamak gerekmez); Enter sahiplendirir
  const adKutusu = { x: P.x + 100, y: P.y + 278, w: 300, h: 34 };
  api.adKutusu = adKutusu;
  ekle(sahne.add.text(P.x + 24, adKutusu.y + adKutusu.h / 2, 'İsim:', { fontFamily: YAZI, fontSize: '17px', color: RENK.yazi }).setOrigin(0, 0.5));
  ekle(sahne.add.graphics()).fillStyle(sayiRenk(RENK.zemin)).fillRoundedRect(adKutusu.x, adKutusu.y, adKutusu.w, adKutusu.h, 4)
    .lineStyle(2, sayiRenk(RENK.cizgi)).strokeRoundedRect(adKutusu.x, adKutusu.y, adKutusu.w, adKutusu.h, 4);
  const adYazisi = ekle(sahne.add.text(adKutusu.x + 10, adKutusu.y + adKutusu.h / 2, '', { fontFamily: YAZI, fontSize: '17px', color: RENK.yazi }).setOrigin(0, 0.5));
  let imlec = true;
  const adiYaz = () => {
    if (api.ad) adYazisi.setText(api.ad + (imlec ? '|' : ' ')).setColor(RENK.yazi);
    else adYazisi.setText(imlec ? '|  yaz (isteğe bağlı)' : '   yaz (isteğe bağlı)').setColor(RENK.bekleyenYazi);
  };
  adiYaz();
  sahne.time?.addEvent({ delay: 500, loop: true, callback: () => { imlec = !imlec; if (api.gorunur) adiYaz(); } });
  // Telefonda klavye yok (Sueda 2026-12-10): kutuya dokununca gizli bir yazı kutusu odaklanır, ekran klavyesi açılır.
  const belge = globalThis.document;
  let gizliKutu = belge?.getElementById('petAdi');
  if (belge && !gizliKutu) {
    gizliKutu = belge.createElement('input');
    Object.assign(gizliKutu, { id: 'petAdi', type: 'text', autocomplete: 'off', enterKeyHint: 'done' });
    gizliKutu.setAttribute('aria-label', 'Hayvanın ismi');
    // 16 px: iPhone odaklanınca sayfayı yakınlaştırmasın; görünmez ama odaklanabilir
    gizliKutu.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px;border:0;padding:0;';
    belge.body.appendChild(gizliKutu);
  }
  if (gizliKutu) {
    gizliKutu.oninput = () => {
      if (!api.gorunur) return;
      api.ad = [...gizliKutu.value].reduce(adHarfiEkle, '');
      gizliKutu.value = api.ad;
      imlec = true; adiYaz();
    };
    ekle(sahne.add.zone(adKutusu.x, adKutusu.y, adKutusu.w, adKutusu.h).setOrigin(0).setInteractive({ useHandCursor: true }))
      .on('pointerup', () => { if (!api.gorunur) return; gizliKutu.value = api.ad; gizliKutu.focus(); });
  }
  const kutuOdakta = () => gizliKutu && belge.activeElement === gizliKutu;
  sahne.input.keyboard?.on('keydown', (e) => {
    if (!api.gorunur) return;
    if (kutuOdakta() && e.key !== 'Enter') return; // harfler yazı kutusundan (oninput) gelir
    if (e.key === 'Enter') { sahiplen(api.tur, api.secili, api.ad); return; }
    const yeni = adHarfiEkle(api.ad, e.key);
    if (yeni !== api.ad) { api.ad = yeni; imlec = true; adiYaz(); }
  });
  ekle(sahne.add.text(P.x + 24, P.y + P.h - 34, 'Bu seçim kalıcı, dükkânın tek hayvanı o olacak.', { fontFamily: YAZI, fontSize: '15px', color: RENK.bekleyenYazi }));

  renkleriKur();
  api.parcalar = parcalar;
  api.goster = (gorunur) => {
    api.gorunur = gorunur;
    if (!gorunur && kutuOdakta()) gizliKutu.blur();
    for (const p of [...parcalar, ...renkParcalari]) p.setVisible(gorunur);
  };
  api.bilgi = () => ({ acik: api.gorunur, tur: api.tur, secili: api.secili, ad: api.ad, adKutusu: api.adKutusu, renkler: api.renkler, sekmeler: api.sekmeler.map(({ tur, hazir, kutu }) => ({ tur, hazir, kutu })), dugme });
  api.goster(false);
  return api;
}
