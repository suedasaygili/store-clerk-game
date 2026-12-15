// "Dükkânı düzenle" (Sueda, 2026-12-07: "oyuncu kendi dizsin, ona da alan ayarlayalım"): pencere görünümünde süsü
// sürükleyip izinli alana (duvar, tavan, tezgâh üstü) bırakır. Kurallar saf: yerlesimKurallari.js. Ceza yok: konamayan
// bırakış eski yerine döner, ileti nedenini söyler. Dünya ana kamerada (görüş 72 px aşağıdan), şerit ui kamerada.
// 2026-12-08 (Sueda): duvar rafı kendi yüzeyini açar (yeşil şerit; raf taşınınca üstündekiler de taşınır);
// şeritteki "Kutu"ya sürüklenen süs dükkândan kalkar, Kutu'ya tıklayınca kutudaki ilk süs ilk boş yere konur.
import Phaser from 'phaser';
import { GENISLIK, YUKSEKLIK, RENK, YAZI, SAYI } from '../ayarlar.js';
import { PIKSEL } from '../aletler/incele/kureCiz.js';
import { anahtarVarMi, vitrinEngelleri } from '../sandik/sandikKurallari.js';
import { tezgahCiz } from '../tezgah/tezgahCiz.js';
import { KOSELER } from '../tezgah/tezgahKurallari.js';
import { GORUS } from '../tezgah/bakis.js';
import { SUS_YERLERI, susGolgesi, susGorunumu, donerMi } from '../tezgah/susCiz.js';
import { susBul } from '../veri/susler.js';
import { kutuyaKaldir, kutudanCikar, kutudakiler, dukkanAlanlari } from '../tezgah/dukkan.js';
import { odaCiz } from '../tezgah/odaCiz.js';
import { odaAcikMi, catiAcikMi, odaAlanlari, alanlariBirlestir, cizimSirasi, TUM_ODA_ALANLARI } from './oda.js';
import { catiCiz } from '../tezgah/catiCiz.js';
import { BAKIS } from '../tezgah/bakis.js';
import { ALANLAR } from './alanlar.js';
import { konumOner, yerlesebilirMi, yerlestir, rafYuzeyleri, raftakiler, sonrakiYon } from './yerlesimKurallari.js';
import { yanDuvarNoktasi, yanDuvarinda, ekranKoseleri, ekranCercevesi, susuYerindeBoya, egikTestNoktasi } from './yanDuvar.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const ALAN_RENGI = { duvar: 0xf0c040, tavan: 0x50c8ff, yuzey: 0x70e070, zemin: 0xf08a40 };
const ODA_ILETISI = 'Arka oda. Süsü sürükle, koltuk, dolap ve sandık turuncu zemine konur.';
const SERIT = { x: 16, y: GORUS.y + GORUS.h + 6, w: GENISLIK - 32, h: 40 };
const ILK_ILETI = 'Süsü sarı duvara, mavi tavana, yeşil tezgâh üstüne ya da rafa sürükle. Kutu\'ya bırakırsan kalkar.';
const BOS_ILETI = 'Henüz süs yok. Katalog\'dan sikkeyle alabilirsin.';
const BOLGE_ILETISI = { pencere: ILK_ILETI, oda: ODA_ILETISI, cati: 'Çatı katı. Süsü sarı duvara, mavi kirişe ya da turuncu zemine sürükle.' };
const sanat = (k) => ({ x: k.x / PIKSEL, y: k.y / PIKSEL, w: k.w / PIKSEL, h: k.h / PIKSEL });
const YON_ADLARI = ['ön', 'sağ yan', 'arka', 'sol yan']; // Sueda 2026-12-09: süs 90° döner
const icinde = (p, k) => p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h;

export class DuzenleSahnesi extends Phaser.Scene {
  constructor() { super('Duzenle'); }

  get durum() { return this.registry.get('durum'); }

  /** Süsün yerleşim verisi (w, h, yer, yuzeyAcar); w, h dönmüş görünümünkü. */
  susBilgisi(id) { const g = this.gorunum(id); return { ...susBul(id), w: g.w, h: g.h }; }

  /** Süsün yönü: eldeyken döndürülmüşse eldeki yön, değilse konduğu yön (0 ön, 1 sağ yan, 2 arka, 3 sol yan). */
  yonu(id) { return this.surukle?.id === id && this.surukle.yon !== undefined ? this.surukle.yon : (this.durum.dukkan.yerlesim?.[id]?.yon ?? 0); }

  /** Süsün şimdiki görünümü { w, h, test, ciz }. */
  gorunum(id) { return susGorunumu(id, this.yonu(id), { petTur: this.durum.dukkan.pet?.tur }); }

  create(veri = {}) {
    const { dukkan } = this.durum;
    this.dunya = this.add.container(0, 0);
    // Arka oda (Oturum 24): açıksa odaya da bakılır ("Arka oda ▸"); süslerden önce eklenir ki arkada kalsın
    this.odaAcik = odaAcikMi(dukkan);
    odaCiz(this, this.dunya, { acik: this.odaAcik });
    this.catiAcik = catiAcikMi(dukkan); // çatı katı (genişletme 2): odanın üstünde
    this.cati = catiCiz(this, this.dunya, { odaAcik: this.odaAcik, catiAcik: this.catiAcik });
    this.dk = tezgahCiz(this, this.dunya, KOSELER, {
      hatiralar: dukkan.hikaye?.hatiralar ?? [],
      sira: Math.max(0, dukkan.pencere.length - 1),
      sandikAnahtarli: anahtarVarMi(dukkan), vitrin: dukkan.sandik?.vitrin ?? null, // vitrin rafı Düzenle'de de görünsün
    });
    // Engeller: hatıralar ve "+N" rozeti (pencerenin içi kuralda hep engel)
    this.engeller = [
      ...Object.values(this.dk.hatiraKutulari ?? {}).map((k) => ({ ...sanat(k), ad: 'hatıra' })),
      ...(this.dk.rozetKutusu ? [{ ...sanat(this.dk.rozetKutusu), ad: 'rozet' }] : []),
      ...vitrinEngelleri(dukkan), // sandık açıksa vitrin rafı
    ];
    this.alanlariCiz();
    this.rafCizimi = this.add.graphics();
    this.dunya.add(this.rafCizimi);
    this.susler = {};
    for (const id of dukkan.susler ?? []) if (SUS_YERLERI[id] && dukkan.yerlesim?.[id]) this.susuKur(id);
    this.raflariCiz();
    this.golgeCizimi = this.add.graphics();
    this.dunya.add(this.golgeCizimi);
    this.seciliCizimi = this.add.graphics();
    this.dunya.add(this.seciliCizimi);
    this.seciliId = null;
    this.siraya();
    this.surukle = null;

    const ana = this.cameras.main;
    ana.setViewport(GORUS.x, GORUS.y, GORUS.w, GORUS.h);
    // Hangi bölgeye bakılıyor: pencere, oda ya da çatı; yeniden çizimde (kutuya koyunca) aynı yerde kalır
    const istenen = veri.bolge ?? (veri.odada ? 'oda' : 'pencere');
    this.bolge = this.bolgeler().includes(istenen) ? istenen : 'pencere';
    ana.setScroll(BAKIS[this.bolge].x, BAKIS[this.bolge].y);
    this.seridiKur();
    this.cevirDugmesiniKur();
    if (veri.ileti) this.iletiYaz(veri.ileti);
    else if (!(dukkan.susler ?? []).length) this.iletiYaz(BOS_ILETI);
    else if (this.bolge !== 'pencere') this.iletiYaz(BOLGE_ILETISI[this.bolge]); // şeritteki Düzenle düğmesiyle süssüz gelinebilir
    this.ui = this.cameras.add(0, 0, GENISLIK, YUKSEKLIK);
    this.ui.ignore(this.dunya);
    ana.ignore(this.children.list.filter((o) => o !== this.dunya));

    // Sağ tık (Sueda 2026-12-09): eldeki süsü sürüklerken çevirir; elde süs yokken altındaki süsü çevirir. Tarayıcı menüsü açılmaz.
    this.input.mouse?.disableContextMenu();
    this.input.on('pointerdown', (p) => (p.button === 2 ? this.sagTik(p) : this.bas(p)));
    this.input.on('pointermove', (p) => this.tasi(p));
    this.input.on('pointerup', (p) => { if (p.button !== 2) this.birak(p); });
  }

  alanlariCiz() {
    const g = this.add.graphics();
    for (const [alan, kutular] of Object.entries(alanlariBirlestir(ALANLAR, odaAlanlari(this.durum.dukkan)))) {
      for (const r of kutular) {
        // Tavan, tezgâh üstü ve zemin ince şerit (süs oraya asılır / üstüne konur); duvar sütunu dolu kutu. Üst üste binmesin.
        const k = alan === 'tavan' ? { ...r, h: 3 } : (alan === 'yuzey' || alan === 'zemin') ? { ...r, y: r.y + r.h - 3, h: 3 } : r;
        if (yanDuvarinda(k)) { // yan duvar (2026-12-10): perspektifli yamuk
          const nk = ekranKoseleri(k).map((n) => ({ x: n.x * PIKSEL, y: n.y * PIKSEL }));
          g.fillStyle(ALAN_RENGI[alan], 0.14).fillPoints(nk, true);
          g.lineStyle(2, ALAN_RENGI[alan], 0.8).strokePoints(nk, true, true);
          continue;
        }
        g.fillStyle(ALAN_RENGI[alan], alan === 'duvar' ? 0.14 : 0.55).fillRect(k.x * PIKSEL, k.y * PIKSEL, k.w * PIKSEL, k.h * PIKSEL);
        g.lineStyle(2, ALAN_RENGI[alan], 0.8).strokeRect(k.x * PIKSEL, k.y * PIKSEL, k.w * PIKSEL, k.h * PIKSEL);
      }
    }
    this.dunya.add(g);
  }

  /** Rafların yüzeyi: tahtanın üstünde ince yeşil şerit (tezgâh üstü gibi). */
  raflariCiz() {
    const g = this.rafCizimi.clear();
    for (const r of rafYuzeyleri(this.kutular())) {
      const serit = { x: r.x, y: r.y + r.h - 1, w: r.w, h: 1 };
      if (yanDuvarinda(serit)) { g.fillStyle(ALAN_RENGI.yuzey, 0.55).fillPoints(ekranKoseleri(serit).map((n) => ({ x: n.x * PIKSEL, y: n.y * PIKSEL })), true); continue; }
      g.fillStyle(ALAN_RENGI.yuzey, 0.55).fillRect(r.x * PIKSEL, (r.y + r.h - 1) * PIKSEL, r.w * PIKSEL, PIKSEL);
    }
  }

  susuKur(id) {
    const g = this.add.graphics();
    const k = this.durum.dukkan.yerlesim[id];
    this.dunya.add(g);
    this.susler[id] = { g, x: k.x, y: k.y };
    this.susuBoya(id, k.x, k.y);
  }

  /**
   * Süsü (x, y) sanat pikseline boyar (gölge + çizim), dönmüşse yandan/arkadan (Sueda 2026-12-09: "tam 90 derece
   * çevirmek"); yan duvardaysa perspektifle (2026-12-10). Konumu değişince yeniden boyanır (yan duvarda şekli değişir).
   */
  susuBoya(id, x = this.susler[id].gx ?? this.susler[id].x, y = this.susler[id].gy ?? this.susler[id].y) {
    const s = this.susler[id];
    const c = this.gorunum(id);
    s.gx = x; s.gy = y;
    const g = s.g.clear().setPosition(0, 0);
    susGolgesi(id, (renk, gx, gy, w, h, a) => g.fillStyle(renk, a).fillRect((x + gx) * PIKSEL, (y + gy) * PIKSEL, w * PIKSEL, h * PIKSEL), c);
    susuYerindeBoya(c, { x, y }, (renk, px, py, w, h) => g.fillStyle(renk).fillRect(px * PIKSEL, py * PIKSEL, w * PIKSEL, h * PIKSEL));
  }

  /** Kutunun ekrandaki köşeleri (ekran pikseli, dünya); düz kutuda pay kadar dışa açılır. */
  koseler(k, pay = 0) {
    if (yanDuvarinda(k)) return ekranKoseleri(k).map((n) => ({ x: n.x * PIKSEL, y: n.y * PIKSEL }));
    const x0 = k.x * PIKSEL - pay; const y0 = k.y * PIKSEL - pay; const x1 = (k.x + k.w) * PIKSEL + pay; const y1 = (k.y + k.h) * PIKSEL + pay;
    return [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }];
  }

  /** Üst çubukta "Çevir ⇄" (ve R tuşu): seçili süsü 90° döndürür. Süse tıklayınca seçilir, boşluğa tıklayınca bırakılır. */
  cevirDugmesiniKur() {
    const k = { x: GENISLIK - 200, y: 14, w: 180, h: 36 };
    this.sesDugmesiYeri = { x: k.x - 8 - 44, y: 10 }; // ses düğmesi Çevir'in solunda (Oturum 34)
    this.cevirDugmesiVeri = { kutu: k, g: this.add.graphics() };
    this.cevirDugmesiVeri.yazi = this.add.text(k.x + k.w / 2, k.y + k.h / 2, 'Çevir ⇄', { fontFamily: YAZI, fontSize: '17px', color: RENK.vurgu }).setOrigin(0.5);
    this.add.zone(k.x, k.y, k.w, k.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', () => this.cevir());
    this.input.keyboard?.on('keydown', (e) => { if (e.key === 'r' || e.key === 'R') this.cevir(); });
    this.seciliGoster();
  }

  /**
   * id: döndürülecek süs; verilmezse eldeki, o da yoksa seçili süs. Ön › sağ yan › arka › sol yan.
   * Konmuş süs ortası ve altı yerinde döner; yeni hâli sığmazsa dönmez. Eldeki süs elde döner, bırakınca yerleşir.
   */
  cevir(id = this.surukle?.id ?? this.seciliId) {
    if (!id) { this.iletiYaz('Önce döndüreceğin süse tıkla'); return; }
    const ad = susBul(id).ad;
    if (!donerMi(id)) { this.iletiYaz(`${ad} dönmez: yalnızca yere konan mobilya ve büyük bitki döner`); return; }
    const gor = (yon) => susGorunumu(id, yon, { petTur: this.durum.dukkan.pet?.tur });
    if (this.surukle?.id === id) {
      const eski = this.gorunum(id);
      const yon = (this.yonu(id) + 1) % 4;
      const yeni = gor(yon);
      this.surukle.yon = yon;
      this.surukle.tutX += Math.floor(yeni.w / 2) - Math.floor(eski.w / 2);
      this.surukle.tutY += yeni.h - eski.h;
      this.susuBoya(id);
      if (this.surukle.p) this.tasi(this.surukle.p);
      return;
    }
    const s = this.susler[id];
    const r = sonrakiYon({ x: s.x, y: s.y, yon: this.yonu(id) }, gor);
    const digerleri = this.kutular([id]);
    const g = gor(r.yon ?? 0);
    const sonuc = yerlesebilirMi({ ...susBul(id), w: g.w, h: g.h }, r, { digerleri, engeller: this.engeller, ekAlanlar: this.ekAlanlar(digerleri) });
    if (!sonuc.tamam) { this.iletiYaz(`${ad} burada dönmez: ${sonuc.neden}`); return; }
    const yerlesim = { ...this.durum.dukkan.yerlesim, [id]: r };
    this.registry.set('durum', { ...this.durum, dukkan: { ...this.durum.dukkan, yerlesim } });
    s.x = r.x; s.y = r.y;
    this.susuBoya(id, r.x, r.y);
    this.siraya();
    this.seciliGoster();
    this.iletiYaz(`${ad} döndü: ${YON_ADLARI[r.yon ?? 0]}`);
  }

  sagTik(p) {
    if (this.surukle) { this.cevir(this.surukle.id); return; }
    if (p.y > GORUS.y + GORUS.h || p.y < GORUS.y) return;
    const id = this.ustteki(this.sanatNoktasi(p));
    if (!id) return;
    this.seciliId = id;
    this.seciliGoster();
    this.cevir(id);
  }

  /** Noktadaki en öndeki süs (yoksa undefined). */
  ustteki(n) {
    return cizimSirasi(this.kutular(), TUM_ODA_ALANLARI).reverse().find((i) => {
      const s = this.susler[i]; const c = this.gorunum(i);
      return n.x >= s.x && n.x <= s.x + c.w && n.y >= s.y && n.y <= s.y + c.h;
    });
  }

  /** Seçili süsün çevresinde ince çerçeve; Çevir düğmesi seçim yokken soluk. */
  seciliGoster() {
    const g = this.seciliCizimi.clear();
    const id = this.seciliId;
    if (id && this.susler[id]) {
      const s = this.susler[id]; const c = this.gorunum(id);
      g.lineStyle(2, 0xf6ead2, 0.9).strokePoints(this.koseler({ x: s.x, y: s.y, w: c.w, h: c.h }, 3), true, true);
    }
    const d = this.cevirDugmesiVeri;
    if (!d) return;
    const renk = id ? RENK.vurgu : RENK.bekleyenYazi;
    d.g.clear().lineStyle(2, sayiRenk(renk)).strokeRoundedRect(d.kutu.x, d.kutu.y, d.kutu.w, d.kutu.h, 4);
    d.yazi.setColor(renk);
  }

  get cevirDugmesi() { return this.cevirDugmesiVeri ? { kutu: this.cevirDugmesiVeri.kutu } : null; }

  get seciliSus() { return this.seciliId ?? null; }

  /** Süsleri çizim sırasına diz (arka odanın zemininde öndeki arkadakini örter); raf şeritleri ve gölge en üstte. */
  siraya() {
    for (const id of cizimSirasi(this.kutular(), TUM_ODA_ALANLARI)) this.dunya.bringToTop(this.susler[id].g);
    for (const o of this.cati.onPlan) this.dunya.bringToTop(o); // merdiven yan duvardaki süslerin önünde (2026-12-10)
    this.dunya.bringToTop(this.rafCizimi);
    this.dunya.bringToTop(this.golgeCizimi);
    if (this.seciliCizimi) this.dunya.bringToTop(this.seciliCizimi);
  }

  /** Dükkândaki süslerin kutuları { id, x, y, w, h, yuzeyAcar? } (sanat pikseli). */
  kutular(haric = []) {
    return Object.entries(this.susler).filter(([i]) => !haric.includes(i)).map(([i, s]) => {
      const b = this.susBilgisi(i);
      return { id: i, x: s.x, y: s.y, w: b.w, h: b.h, ...(b.yuzeyAcar ? { yuzeyAcar: b.yuzeyAcar } : {}) };
    });
  }

  /** Ekran noktası → sanat pikseli (dünya). */
  sanatNoktasi(p) {
    const n = { x: (p.x - GORUS.x + this.cameras.main.scrollX) / PIKSEL, y: (p.y - GORUS.y + this.cameras.main.scrollY) / PIKSEL };
    const yan = yanDuvarNoktasi(this.durum.dukkan, n.x, n.y); // yan duvarın şeridinde: sanal duvara çevir (2026-12-10)
    return yan ? { x: yan.x, y: yan.y } : n;
  }

  /** Bakılabilen bölgeler sırayla (görünüm düğmesi bu sırada döner). */
  bolgeler() { return ['pencere', ...(this.odaAcik ? ['oda'] : []), ...(this.catiAcik ? ['cati'] : [])]; }

  /** Görünüm düğmesinin gideceği bölge ve yazısı. */
  sonrakiBolge() { const b = this.bolgeler(); return b[(b.indexOf(this.bolge) + 1) % b.length]; }

  bolgeYazisi() { return { pencere: '◂ Pencere', oda: 'Arka oda ▸', cati: 'Çatı katı ▲' }[this.sonrakiBolge()]; }

  get odada() { return this.bolge !== 'pencere'; }

  /** Ek alanlar: açık arka oda + rafların yüzeyleri (digerleri: süs kutuları). */
  ekAlanlar(digerleri) { return dukkanAlanlari(this.durum.dukkan, digerleri); }

  bas(p) {
    if (p.y > GORUS.y + GORUS.h || p.y < GORUS.y) return;
    const n = this.sanatNoktasi(p);
    const id = this.ustteki(n); // öndeki (son çizilen) önce
    this.seciliId = id ?? null; // tıklanan süs seçilir (Çevir için); boşluğa tıklamak seçimi bırakır
    this.seciliGoster();
    if (!id) return;
    const s = this.susler[id];
    // Raf tutulunca üstündekiler de onunla gider
    const cocuklar = susBul(id).yuzeyAcar ? raftakiler(this.kutular(), this.kutular().find((k) => k.id === id)) : [];
    this.surukle = { id, tutX: n.x - s.x, tutY: n.y - s.y, cocuklar };
    for (const i of [id, ...cocuklar]) { this.susler[i].g.setAlpha(0.8); this.dunya.bringToTop(this.susler[i].g); }
    this.tasi(p);
  }

  /** Sürüklenen süsü (ve raftakileri) dx, dy kadar kaymış çiz (sanat pikseli; konmuş yerlerine göre). */
  goster(dx, dy) {
    const { id, cocuklar } = this.surukle;
    for (const i of [id, ...cocuklar]) {
      const s = this.susler[i];
      if (s.gx !== s.x + dx || s.gy !== s.y + dy) this.susuBoya(i, s.x + dx, s.y + dy);
    }
  }

  tasi(p) {
    if (!this.surukle) return;
    this.surukle.p = { x: p.x, y: p.y }; // elde döndürünce gölge yeniden hesaplanır
    const { id, tutX, tutY } = this.surukle;
    this.golgeCizimi.clear();
    if (icinde(p, this.kutuDugmesi)) { // Kutu'nun üstünde: bırakınca kalkar
      this.surukle.kutuya = true;
      this.surukle.konum = null;
      this.surukle.sonuc = null;
      this.goster(0, 0);
      this.iletiYaz('Bırakınca kutuya girer');
      return;
    }
    this.surukle.kutuya = false;
    const n = this.sanatNoktasi(p);
    const sus = this.susBilgisi(id);
    const k = konumOner(sus, n.x - tutX, n.y - tutY, this.ekAlanlar(this.kutular([id])));
    const sonuc = k ? this.dene(id, k) : { tamam: false, neden: 'Bu süsün konacağı yer henüz yok' };
    this.surukle.konum = k;
    this.surukle.sonuc = sonuc;
    if (k) {
      const renk = sonuc.tamam ? 0x70e070 : 0xff5050;
      const nk = this.koseler({ ...k, w: sus.w, h: sus.h });
      this.golgeCizimi.fillStyle(renk, 0.25).fillPoints(nk, true).lineStyle(3, renk, 1).strokePoints(nk, true, true);
      const s = this.susler[id];
      this.goster(k.x - s.x, k.y - s.y); // süs eldeyken gölgenin içinde
    }
    this.iletiYaz(sonuc.tamam ? 'Bırakınca buraya konur' : sonuc.neden);
  }

  /** id'yi k'ye koymak geçerli mi? Raf ise üstündekiler de aynı kayışla yeni yerlerinde denenir. */
  dene(id, k) {
    const cocuklar = this.surukle?.id === id ? this.surukle.cocuklar : [];
    const digerleri = this.kutular([id, ...cocuklar]);
    const sonuc = yerlesebilirMi(this.susBilgisi(id), k, { digerleri, engeller: this.engeller, ekAlanlar: this.ekAlanlar(digerleri) });
    if (!sonuc.tamam || !cocuklar.length) return sonuc;
    const s = this.susler[id];
    const yeniRaf = { id, ...k, w: this.susBilgisi(id).w, h: this.susBilgisi(id).h, yuzeyAcar: this.susBilgisi(id).yuzeyAcar };
    const yerlesen = [...digerleri, yeniRaf];
    for (const c of cocuklar) {
      const cs = this.susler[c];
      const ck = { x: cs.x + k.x - s.x, y: cs.y + k.y - s.y };
      const r = yerlesebilirMi(this.susBilgisi(c), ck, { digerleri: yerlesen, engeller: this.engeller, ekAlanlar: this.ekAlanlar(yerlesen) });
      if (!r.tamam) return { tamam: false, neden: `Raftaki süs sığmaz: ${r.neden}` };
      yerlesen.push({ id: c, ...ck, w: this.susBilgisi(c).w, h: this.susBilgisi(c).h });
    }
    return sonuc;
  }

  birak() {
    if (!this.surukle) return;
    const { id, konum, sonuc, cocuklar, kutuya, yon } = this.surukle;
    for (const i of [id, ...cocuklar]) this.susler[i].g.setAlpha(1);
    this.golgeCizimi.clear();
    this.surukle = null;
    if (yon !== undefined) this.susuBoya(id); // konmazsa eski yönüne döner
    if (kutuya) {
      this.registry.set('durum', kutuyaKaldir(this.durum, id));
      this.scene.restart({ bolge: this.bolge, ileti: `${susBul(id).ad} kutuya kondu${cocuklar.length ? ' (raftakilerle)' : ''}` });
      return;
    }
    const s = this.susler[id];
    if (!konum || !sonuc?.tamam) { // eski yerine döner
      for (const i of [id, ...cocuklar]) this.susuBoya(i, this.susler[i].x, this.susler[i].y);
      this.siraya();
      this.seciliGoster();
      this.iletiYaz(sonuc?.neden ?? ILK_ILETI);
      return;
    }
    const dx = konum.x - s.x; const dy = konum.y - s.y;
    let dukkan = this.durum.dukkan;
    for (const i of [id, ...cocuklar]) {
      const t = this.susler[i];
      t.x += dx; t.y += dy;
      this.susuBoya(i, t.x, t.y);
      dukkan = yerlestir(dukkan, i, { x: t.x, y: t.y });
    }
    if (yon !== undefined) { // elde döndürülen süs yeni yönüyle konur
      const { yon: _eski, ...yer } = dukkan.yerlesim[id];
      dukkan = { ...dukkan, yerlesim: { ...dukkan.yerlesim, [id]: yon ? { ...yer, yon } : yer } };
      this.registry.set('durum', { ...this.durum, dukkan });
      this.susuBoya(id);
    }
    this.registry.set('durum', { ...this.durum, dukkan });
    this.raflariCiz();
    this.siraya();
    this.seciliGoster();
    this.iletiYaz('Konuldu');
  }

  /** Kutu'ya tıklayınca kutudaki ilk süs ilk boş yere konur. */
  kutudanAl() {
    const ilk = kutudakiler(this.durum.dukkan)[0];
    if (!ilk) { this.iletiYaz('Kutu boş. Süsü buraya sürüklersen dükkândan kalkar.'); return; }
    const { durum, ileti } = kutudanCikar(this.durum, ilk, { engeller: this.engeller });
    if (ileti) { this.iletiYaz(`${ileti}: önce başka bir süsü kutuya koy`); return; }
    this.registry.set('durum', durum);
    this.scene.restart({ bolge: this.bolge, ileti: `${susBul(ilk).ad} kutudan çıktı` });
  }

  seridiKur() {
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.zemin)).fillRoundedRect(SERIT.x, SERIT.y, SERIT.w, SERIT.h, 4);
    g.lineStyle(2, sayiRenk(RENK.cizgi)).strokeRoundedRect(SERIT.x, SERIT.y, SERIT.w, SERIT.h, 4);
    this.ileti = this.add.text(SERIT.x + 14, SERIT.y + SERIT.h / 2, ILK_ILETI, { fontFamily: YAZI, fontSize: '17px', color: '#cfc6dc' }).setOrigin(0, 0.5);
    const bw = 180;
    const k = { x: SERIT.x + SERIT.w - bw - 4, y: SERIT.y + 2, w: bw, h: SERIT.h - 4 };
    g.lineStyle(2, sayiRenk(RENK.vurgu)).strokeRoundedRect(k.x, k.y, k.w, k.h, 4);
    this.add.text(k.x + k.w / 2, k.y + k.h / 2, 'Bitti ›', { fontFamily: YAZI, fontSize: '17px', color: RENK.vurgu }).setOrigin(0.5);
    this.add.zone(k.x, k.y, k.w, k.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', () => {
      if (this.surukle) return;
      this.registry.set('durum', { ...this.durum, bakis: 'pencere' });
      this.scene.start('Tezgah', {});
    });
    this.bittiDugmesi = k;
    // Kutu: Bitti'nin solunda; içindeki süs sayısı sağda (rakamlar Press Start 2P)
    const kk = { x: k.x - 170, y: k.y, w: 160, h: k.h };
    this.kutuDugmesi = kk;
    g.lineStyle(2, sayiRenk(RENK.cizgi)).strokeRoundedRect(kk.x, kk.y, kk.w, kk.h, 4);
    this.add.text(kk.x + 16, kk.y + kk.h / 2, 'Kutu', { fontFamily: YAZI, fontSize: '17px', color: RENK.vurgu }).setOrigin(0, 0.5);
    this.kutuSayisi = this.add.text(kk.x + kk.w - 16, kk.y + kk.h / 2 + 1, String(kutudakiler(this.durum.dukkan).length), { fontFamily: SAYI, fontSize: '14px', color: RENK.yazi, letterSpacing: 1 }).setOrigin(1, 0.5);
    this.add.zone(kk.x, kk.y, kk.w, kk.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', () => {
      if (!this.surukle) this.kutudanAl(); // sürükleyip bırakmak kutuya koyar (birak), tıklamak kutudan alır
    });
    // Arka oda düğmesi (yalnız oda açıkken): Kutu'nun solunda; pencere duvarı ↔ arka oda
    this.odaDugmesiVeri = null;
    if (this.odaAcik) {
      const ok = { x: kk.x - 170, y: k.y, w: 160, h: k.h };
      g.lineStyle(2, sayiRenk(RENK.vurgu)).strokeRoundedRect(ok.x, ok.y, ok.w, ok.h, 4);
      const yazi = this.add.text(ok.x + ok.w / 2, ok.y + ok.h / 2, this.bolgeYazisi(), { fontFamily: YAZI, fontSize: '17px', color: RENK.vurgu }).setOrigin(0.5);
      this.add.zone(ok.x, ok.y, ok.w, ok.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', () => {
        if (this.surukle) return;
        this.bolge = this.sonrakiBolge();
        this.cameras.main.setScroll(BAKIS[this.bolge].x, BAKIS[this.bolge].y);
        yazi.setText(this.bolgeYazisi());
        this.iletiYaz(BOLGE_ILETISI[this.bolge]);
      });
      this.odaDugmesiVeri = { kutu: ok, yazi };
    }
    this.baslik = this.add.text(16, 24, 'Dükkânı düzenle', { fontFamily: YAZI, fontSize: '22px', color: RENK.yazi });
  }

  iletiYaz(metin) { this.ileti.setText(metin); }

  // --- Testlere: ekrandaki yerler ---
  get iletiYazisi() { return this.ileti?.text; }

  get kutudakiler() { return kutudakiler(this.durum.dukkan); }

  get odaDugmesi() { return this.odaDugmesiVeri ? { kutu: this.odaDugmesiVeri.kutu, yazi: this.odaDugmesiVeri.yazi.text } : null; }

  get susKutulari() {
    return Object.fromEntries(Object.entries(this.susler ?? {}).map(([id, s]) => {
      const c = this.gorunum(id);
      const { scrollX: sx, scrollY: sy } = this.cameras.main; // odada ya da çatıdayken kamera kaymış
      const e = ekranCercevesi({ x: s.x, y: s.y, w: c.w, h: c.h }); // yan duvarda yamuğun çevresi
      const t = egikTestNoktasi(c, s);
      return [id, { x: e.x * PIKSEL - sx, y: GORUS.y + e.y * PIKSEL - sy, w: e.w * PIKSEL, h: e.h * PIKSEL,
        yon: this.yonu(id), yanDuvar: yanDuvarinda({ x: s.x, y: s.y })?.ad ?? null, test: { x: t.x * PIKSEL - sx, y: GORUS.y + t.y * PIKSEL - sy } }];
    }));
  }

  get alanKutulari() {
    return Object.fromEntries(Object.entries(ALANLAR).map(([a, ks]) => [a, ks.map((r) => ({ x: r.x * PIKSEL, y: GORUS.y + r.y * PIKSEL, w: r.w * PIKSEL, h: r.h * PIKSEL }))]));
  }

  get golge() { return this.surukle?.konum ? { id: this.surukle.id, tamam: this.surukle.sonuc.tamam, ...this.surukle.konum } : null; }
}
