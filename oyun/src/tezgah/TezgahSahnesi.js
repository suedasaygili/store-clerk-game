// Ana ekran (1 · Gelen), iki bakışlı (Sueda): üstte PENCERE görünümü (müşteri, iki kenarda yarım görünen raflar),
// altta TEZGÂH görünümü (tepsiler, müşteri fişi, dört köşe). Aralarında kamera aşağı-yukarı kayar
// ("kafayı aşağı çevirme"). Sağ panel yok; ileti ve bakış düğmesi alttaki şeritte.
// Dünyadaki her şey `dunya` kabında ve ana kamerada; adım çubuğu, şerit ve eldeki eşya ikinci (ui) kamerada.
// Kutular içeride dünya koordinatında tutulur; dışarıya (testlere) o anki ekrandaki yerleriyle verilir.
import Phaser from 'phaser';
import { AletEkrani } from '../kalip/AletEkrani.js';
import { GENISLIK, YUKSEKLIK, RENK, YAZI, SAYI } from '../ayarlar.js';
import { sikkeKoy, SIKKE } from './sikkeCiz.js';
import { SUS_YERLERI } from './susCiz.js';
import { SUSLER, katalogSayfasi } from '../veri/susler.js';
import { kisayollariKur } from '../sahneler/kisayollar.js';
import { esyaBul } from '../veri/esyalar.js';
import { tezgahCiz, musteriDokusu } from './tezgahCiz.js';
import { KOSELER, koseIletisi } from './tezgahKurallari.js';
import { satinAl, susDurumu, musteriOf, sabirsizMi, fisSozu, penceredenAl, raftanSec, tezgahIletisi, koseHedefi, aletHedefi, bakisaGec, musteriIletisi } from './dukkan.js';
import { GORUS, BAKIS_Y, GECIS_MS, tusBakisi, tekerBakisi, ekranda, bakmaHedefi, yaklas } from './bakis.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const icinde = (p, k) => k && p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h;
const SERIT = { x: 16, y: GORUS.y + GORUS.h + 6, w: GENISLIK - 32, h: 40 };
const DUNYA_KUTULARI = ['pencereKutusu', 'pencereEsyaKutusu', 'gelenTepsisi', 'tepsiKutusu', 'hazirKutusu', 'fisKutusu'];

export class TezgahSahnesi extends AletEkrani {
  constructor() {
    super({ key: 'Tezgah', adim: 1, geri: null, ileri: null, panel: false }); // istasyonlara tıklanarak girilir (Sueda)
  }

  get alindi() { return Boolean(this.durum.esya) && this.durum.gelen.alindi; }

  get hazir() { return Boolean(this.durum.gelen.hazir); }

  get bakis() { return this.durum.bakis ?? 'pencere'; }

  // --- Testlere ve imlece: dünya kutularının o anki ekran yerleri ---
  ek(k) { return k ? ekranda(k, this.cameras.main.scrollY, this.cameras.main.scrollX) : null; }

  get susKutulari() {
    return Object.fromEntries(Object.entries(this.dk?.susKutulari ?? {}).map(([id, k]) => [id, { ...this.ek(k), test: ekranda({ ...k.test, w: 0, h: 0 }, this.cameras.main.scrollY, this.cameras.main.scrollX) }]));
  }

  get hatiraKutulari() { return Object.fromEntries(Object.entries(this.dk?.hatiraKutulari ?? {}).map(([id, k]) => [id, this.ek(k)])); }

  get rafKutulari() { return (this.dk?.rafKutulari ?? []).map((r) => ({ id: r.id, kutu: this.ek(r.kutu) })); }

  get aletKutulari() { return (this.dk?.aletKutulari ?? []).map((a) => ({ ...a, kutu: this.ek(a.kutu) })); }

  get koseKutulari() { return (this.dk?.koseKutulari ?? []).map((r) => ({ id: r.id, kutu: this.ek(r.kutu) })); }

  get runAletIsareti() {
    const n = this.dk?.runAletIsareti;
    return n ? { x: n.x - this.cameras.main.scrollX, y: GORUS.y + n.y - this.cameras.main.scrollY } : null;
  }

  calismaAlaniniKur() {
    // Yeniden çizimden gelen veri bir kez kullanılır: Phaser, veri verilmeden açılan sahnede eskisini tutar
    // (işten dönüşte eski "oncekiBakis" yüzünden kamera boşuna kayıyordu).
    const veri = this.sys.settings.data ?? {};
    this.sys.settings.data = {};
    this.ileti = veri.ileti ?? null; // yeniden çizimden önceki ileti
    const { esya, dukkan } = this.durum;
    this.dunya = this.add.container(0, 0);
    // Pencerede hep tek müşteri (Sueda): eşya hazırsa onun sahibi, değilse sıradaki; diğerleri "+N" rozetinde
    const sahibiBekliyor = this.alindi && this.hazir;
    const penceredeki = sahibiBekliyor ? esya.id : dukkan.pencere[0];
    this.musteriTipi = penceredeki ? musteriOf(this.durum, penceredeki) : null;
    this.penceredeki = penceredeki ?? null;
    this.musteriIfadesi = this.penceredekiIfade();
    this.sabirSayaci = 0;
    this.dk = tezgahCiz(this, this.dunya, KOSELER, {
      musteri: this.musteriTipi,
      musteriIfadesi: this.musteriIfadesi,
      hatiralar: dukkan.hikaye?.hatiralar ?? [],
      susler: dukkan.susler ?? [],
      yerlesim: dukkan.yerlesim ?? {},
      sira: sahibiBekliyor ? dukkan.pencere.length : Math.max(0, dukkan.pencere.length - 1),
      // Eşya hazırsa pencerede onun sahibi bekler; sıradaki müşteri eşyasını sonra uzatır
      pencere: dukkan.pencere.length && !sahibiBekliyor ? esyaBul(dukkan.pencere[0]) : null,
      raf: dukkan.raf.map(esyaBul),
      tepsi: this.alindi && !this.hazir ? esya : null,
      hazir: this.alindi && this.hazir ? esya : null,
    });
    for (const a of DUNYA_KUTULARI) Object.defineProperty(this, a, { get: () => this.ek(this.dk[a]), configurable: true });
    this.hazirResmi = this.dk.hazirResmi;
    this.siraYazisi = this.dk.siraYazisi;
    this.elResmi = this.dk.elResmi;
    this.fisiKur();
    this.tepsiEtiketleriniKur();
    this.eldeki = null; // elde taşınan hazır eşyanın kimliği
    this.seridiKur();
    this.sikkeSayaciniKur();
    this.katalogKur(Boolean(veri.katalogAcik), veri.katalogSayfa ?? 0);
    // Fareyle etrafa bakma (Sueda): yeniden çizimde yan bakış korunur; başka ekrandan gelince ortadan başlar
    this.fareX = veri.oncekiFareX ?? null;
    this.kameralariKur(veri.oncekiBakis ?? this.bakis, veri.oncekiX ?? 0);

    this.input.on('pointerdown', (p) => this.bas(p));
    this.input.on('gameout', () => { this.fareX = null; });
    this.input.on('pointermove', (p) => {
      this.fareX = p.x;
      if (this.eldeki) this.elResmi.setPosition(p.x, p.y);
      const d = this.dunyaNoktasi(p);
      const k = this.dk;
      const tiklanir = d && (icinde(d, k.hazirKutusu) || icinde(d, k.pencereEsyaKutusu) || (this.alindi && this.hazir && icinde(d, k.pencereKutusu))
        || k.aletKutulari.some((a) => icinde(d, a.kutu)) || k.rafKutulari.some((r) => icinde(d, r.kutu)) || k.koseKutulari.some((r) => icinde(d, r.kutu)));
      this.input.setDefaultCursor(tiklanir ? 'pointer' : 'default');
    });
    this.input.keyboard?.on('keydown', (e) => { const b = tusBakisi(e.key); if (b) this.bak(b); });
    this.input.on('wheel', (_p, _nesneler, _dx, dy) => { const b = tekerBakisi(dy); if (b) this.bak(b); }); // Sueda: tekerlek de
  }

  /** Tezgâhtaki müşteri fişi: gelen tepsisinin yanında kâğıt (panel kalktı). */
  fisiKur() {
    const k = this.dk.fisKutusu;
    if (!k) { this.fisYazilari = null; return; }
    const { esya } = this.durum;
    const ad = this.add.text(k.x + 10, k.y + 6, esya.ad, { fontFamily: YAZI, fontSize: '16px', fontStyle: 'bold', color: RENK.fisYazi });
    const soz = this.add.text(k.x + 10, ad.y + ad.height + 2, fisSozu(this.durum), {
      fontFamily: YAZI, fontSize: '13px', color: RENK.fisYazi, wordWrap: { width: k.w - 20 }, lineSpacing: 1,
    });
    this.dunya.add([ad, soz]);
    this.fisYazilari = [ad.text, soz.text];
  }

  /** Tepsilerin altında ne oldukları (Sueda: iki yer var ama ikinci eşya konmuyordu, sağdaki hazır tepsisi). */
  tepsiEtiketleriniKur() {
    this.etiketler = [['Gelen', this.dk.gelenTepsisi], ['Hazır', this.dk.hazirTepsisi]].map(([yazi, k]) => {
      const t = this.add.text(k.x + k.w / 2, k.y + k.h + 2, yazi, { fontFamily: YAZI, fontSize: '14px', color: '#5a3820' }).setOrigin(0.5, 0);
      this.dunya.add(t);
      return { yazi, t };
    });
  }

  get tepsiEtiketleri() {
    const { scrollX, scrollY } = this.cameras.main;
    return (this.etiketler ?? []).map(({ yazi, t }) => ({ yazi, x: t.x - scrollX, y: GORUS.y + t.y - scrollY }));
  }

  /** Altın sikke sayacı (Sueda, 2026-12-07): sağ üstte, ui kamerasında (iki bakışta da görünür). */
  sikkeSayaciniKur() {
    const sag = GENISLIK - 24;
    this.sikkeSayaci = String(this.durum.dukkan?.sikke ?? 0);
    const sayi = this.add.text(sag, 32, this.sikkeSayaci, { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu })
      .setOrigin(1, 0.5).setLetterSpacing(1);
    const boy = SIKKE.boy * SIKKE.olcek;
    const sikke = sikkeKoy(this, sayi.x - sayi.width - 10 - boy, 32 - boy / 2);
    this.sikkeTestNoktasi = sikke.nokta;
  }

  /**
   * Süs kataloğu (Sueda, 2026-12-07: sikke harcama, önce dekorasyon). Alt şeritteki "Katalog" düğmesi açar/kapatır.
   * Her kart: süsün resmi, adı, fiyatı ve "Satın al" düğmesi. Yetmezse ileti yönlendirir (ceza yok).
   */
  katalogKur(acik, sayfa = 0) {
    const dk = { x: this.kisayolDugmesi.x - 150, y: this.kisayolDugmesi.y, w: 140, h: this.kisayolDugmesi.h };
    this.katalogDugmesi = dk;
    this.add.graphics().lineStyle(2, sayiRenk(RENK.cizgi)).strokeRoundedRect(dk.x, dk.y, dk.w, dk.h, 4);
    this.add.text(dk.x + dk.w / 2, dk.y + dk.h / 2, 'Katalog', { fontFamily: YAZI, fontSize: '16px', color: RENK.vurgu }).setOrigin(0.5);
    this.add.zone(dk.x, dk.y, dk.w, dk.h).setOrigin(0).setInteractive({ useHandCursor: true })
      .on('pointerup', () => this.katalogGoster(!this.katalogAcik));

    const P = { x: 300, y: 120, w: 720, h: 380 };
    const parcalar = [];
    const g = this.add.graphics().setDepth(20);
    g.fillStyle(sayiRenk(RENK.panel)).fillRoundedRect(P.x, P.y, P.w, P.h, 8).lineStyle(2, sayiRenk(RENK.vurgu)).strokeRoundedRect(P.x, P.y, P.w, P.h, 8);
    parcalar.push(g, this.add.text(P.x + 24, P.y + 20, 'KATALOG · dükkânı süsle', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu }).setDepth(21));
    const kapat = { x: P.x + P.w - 120, y: P.y + 12, w: 104, h: 36 };
    parcalar.push(this.add.graphics().setDepth(21).lineStyle(2, sayiRenk(RENK.cizgi)).strokeRoundedRect(kapat.x, kapat.y, kapat.w, kapat.h, 4),
      this.add.text(kapat.x + kapat.w / 2, kapat.y + kapat.h / 2, 'Kapat ✕', { fontFamily: YAZI, fontSize: '16px', color: RENK.yazi }).setOrigin(0.5).setDepth(21),
      this.add.zone(kapat.x, kapat.y, kapat.w, kapat.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', () => { if (this.katalogAcik) this.katalogGoster(false); }));

    // Sayfalar (gece, 2026-12-07): sayfada 3 süs, altta ‹ 1 / 2 › (tek sayfada gizli)
    const ok = (ad, x, yazi, yon) => {
      const kutu = { x, y: P.y + P.h - 44, w: 56, h: 34 };
      const parca = [this.add.graphics().setDepth(21).lineStyle(2, sayiRenk(RENK.cizgi)).strokeRoundedRect(kutu.x, kutu.y, kutu.w, kutu.h, 4),
        this.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, yazi, { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu }).setOrigin(0.5).setDepth(21),
        this.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true })
          .on('pointerup', () => { if (this.katalogAcik && this.katalogOklari) this.katalogSayfasinaGec(this.katalogSayfa + yon); })];
      return { kutu, parca };
    };
    const geri = ok('geri', P.x + P.w / 2 - 110, '‹', -1);
    const ileri = ok('ileri', P.x + P.w / 2 + 54, '›', 1);
    const sayfaYazisi = this.add.text(P.x + P.w / 2, P.y + P.h - 27, '', { fontFamily: SAYI, fontSize: '12px', color: RENK.yazi }).setOrigin(0.5).setDepth(21);
    this.okParcalari = [...geri.parca, ...ileri.parca, sayfaYazisi];
    this.sayfaYazisi = sayfaYazisi;
    this.katalogParcalari = parcalar;
    this.katalogVerisi = { kapat, geri: geri.kutu, ileri: ileri.kutu };
    this.katalogPaneli = P;
    this.kartParcalari = [];
    this.katalogSayfasinaGec(sayfa);
    this.katalogGoster(acik);
  }

  /** Katalog'un `sayfa`. sayfasının kartlarını (yeniden) kurar. */
  katalogSayfasinaGec(sayfa) {
    const P = this.katalogPaneli;
    for (const p of this.kartParcalari) p.destroy();
    const { ogeler, sayfa: s, sayfaSayisi } = katalogSayfasi(SUSLER, sayfa);
    this.katalogSayfa = s;
    this.katalogSayfaSayisi = sayfaSayisi;
    this.katalogOklari = sayfaSayisi > 1;
    this.sayfaYazisi.setText(`${s + 1}/${sayfaSayisi}`);
    const parcalar = [];
    const kw = 208;
    this.katalogKartlari = ogeler.map((sus, i) => {
      const k = { x: P.x + 24 + i * (kw + 20), y: P.y + 64, w: kw, h: P.h - 120 };
      const hal = susDurumu(this.durum, sus.id);
      const kg = this.add.graphics().setDepth(21);
      kg.fillStyle(sayiRenk(RENK.zemin)).fillRoundedRect(k.x, k.y, k.w, k.h, 6).lineStyle(2, sayiRenk(RENK.cizgi)).strokeRoundedRect(k.x, k.y, k.w, k.h, 6);
      parcalar.push(kg);
      // Süsün resmi: ortada, 5× (geniş süs yalnız ilk 26 pikseliyle); çizimi yoksa "?"
      const y = SUS_YERLERI[sus.id];
      if (y) {
        const w = Math.min(y.w, 26);
        const olcek = 5;
        const rx = k.x + (k.w - w * olcek) / 2;
        const ry = k.y + 12 + (110 - y.h * olcek) / 2;
        y.ciz((renk, x, yy, pw = 1, ph = 1) => {
          if (x >= w) return;
          kg.fillStyle(renk).fillRect(rx + x * olcek, ry + yy * olcek, (Math.min(x + pw, w) - x) * olcek, ph * olcek);
        });
      } else {
        parcalar.push(this.add.text(k.x + k.w / 2, k.y + 67, '?', { fontFamily: SAYI, fontSize: '28px', color: RENK.bekleyenYazi }).setOrigin(0.5).setDepth(21));
      }
      const ad = this.add.text(k.x + k.w / 2, k.y + 132, sus.ad, { fontFamily: YAZI, fontSize: '17px', color: RENK.yazi }).setOrigin(0.5, 0).setDepth(21);
      const fiyat = this.add.text(k.x + k.w / 2 + 12, k.y + 168, String(sus.fiyat), { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu }).setOrigin(0, 0.5).setDepth(21);
      const sikke = sikkeKoy(this, fiyat.x - 8 - SIKKE.boy * SIKKE.olcek, k.y + 168 - (SIKKE.boy * SIKKE.olcek) / 2, 21);
      const dugme = { x: k.x + 16, y: k.y + k.h - 50, w: k.w - 32, h: 38 };
      const renk = hal === 'alinabilir' ? RENK.vurgu : RENK.bekleyenYazi;
      const dg = this.add.graphics().setDepth(21).lineStyle(2, sayiRenk(renk)).strokeRoundedRect(dugme.x, dugme.y, dugme.w, dugme.h, 4);
      const dy = this.add.text(dugme.x + dugme.w / 2, dugme.y + dugme.h / 2, hal === 'alindi' ? 'Dükkânda ✓' : 'Satın al ›', { fontFamily: YAZI, fontSize: '16px', color: renk }).setOrigin(0.5).setDepth(21);
      const z = this.add.zone(dugme.x, dugme.y, dugme.w, dugme.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', () => this.susAl(sus.id));
      parcalar.push(ad, fiyat, sikke.resim, dg, dy, z);
      return { id: sus.id, ad: sus.ad, fiyat: sus.fiyat, hal, kutu: k, dugme };
    });
    this.kartParcalari = parcalar;
    // Yeni parçalar yalnız ui kamerasında görünsün (ana kamera dünyayı gösterir)
    this.cameras.main?.ignore?.(parcalar);
    if (this.katalogAcik !== undefined) this.katalogGoster(this.katalogAcik);
  }

  get katalog() {
    return { acik: this.katalogAcik, ...this.katalogVerisi, kartlar: this.katalogKartlari, sayfa: this.katalogSayfa, sayfaSayisi: this.katalogSayfaSayisi, oklarGorunur: this.katalogAcik && this.katalogOklari };
  }

  katalogGoster(acik) {
    this.katalogAcik = acik;
    for (const p of this.katalogParcalari) p.setVisible(acik);
    for (const p of this.kartParcalari ?? []) p.setVisible(acik);
    for (const p of this.okParcalari ?? []) p.setVisible(acik && this.katalogOklari);
  }

  susAl(id) {
    if (!this.katalogAcik) return;
    const { durum, ileti } = satinAl(this.durum, id);
    if (ileti) { this.ileti = ileti; this.paneliGuncelle(); return; }
    this.yenidenCiz(durum, `${SUSLER.find((s) => s.id === id).ad} dükkâna kondu`, { katalogAcik: true, katalogSayfa: this.katalogSayfa });
  }

  /** Alt şerit: ileti, deneme kısayolları, bakış düğmesi. */
  seridiKur() {
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.zemin)).fillRoundedRect(SERIT.x, SERIT.y, SERIT.w, SERIT.h, 4);
    g.lineStyle(2, sayiRenk(RENK.cizgi)).strokeRoundedRect(SERIT.x, SERIT.y, SERIT.w, SERIT.h, 4);
    this.iletiYazisi = this.add.text(SERIT.x + 14, SERIT.y + SERIT.h / 2, '', { fontFamily: YAZI, fontSize: '17px', color: '#cfc6dc' }).setOrigin(0, 0.5);

    const bw = 220;
    const kutu = { x: SERIT.x + SERIT.w - bw - 4, y: SERIT.y + 2, w: bw, h: SERIT.h - 4 };
    this.bakisDugmesi = { kutu, g: this.add.graphics() };
    this.bakisDugmesi.yazi = this.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, '', { fontFamily: YAZI, fontSize: '17px', color: RENK.vurgu }).setOrigin(0.5);
    this.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true })
      .on('pointerup', () => this.bak(this.bakis === 'pencere' ? 'tezgah' : 'pencere'));

    this.kisayolDugmesi = { x: kutu.x - 186, y: kutu.y, w: 176, h: kutu.h };
    this.kisayollar = kisayollariKur(this, { x: GENISLIK - 620, alt: SERIT.y - 24, w: 590 }, this.kisayolDugmesi, 4, { zemin: true });
    this.paneliGuncelle();
  }

  /** Ana kamera dünyayı görüş alanında gösterir; ui kamerası sabit parçaları (çubuk, şerit, eldeki eşya). */
  kameralariKur(baslangic, x = 0) {
    const ana = this.cameras.main;
    ana.setViewport(GORUS.x, GORUS.y, GORUS.w, GORUS.h);
    ana.setScroll(x, BAKIS_Y[baslangic]);
    this.ui = this.cameras.add(0, 0, GENISLIK, YUKSEKLIK);
    this.ui.ignore(this.dunya);
    ana.ignore(this.children.list.filter((o) => o !== this.dunya));
    this.kayiyor = false;
    if (baslangic !== this.bakis) this.kay(this.bakis); // ör. raftan seçince pencereden tezgâha iner
  }

  /**
   * Her karede kamera fareye göre yana yaklaşır (yalnız pencere görünümünde; yalnız scrollX; yukarı-aşağı kaymayı tween yapar).
   * Testler `window.__fareBakisiKapali` ile kapatır: fare bir kutuya giderken kamera kayıp tıklama ıskalamasın.
   */
  /** Penceredeki müşterinin yüzü: sabır süresi dolduysa sabırsız (Claude'un önerisi, 6. adım). */
  penceredekiIfade() {
    return this.penceredeki && sabirsizMi(this.durum, this.penceredeki) ? 'sabirsiz' : 'normal';
  }

  update(_zaman, dt) {
    if (!this.dk) return;
    // Sabır: saniyede bir bakılır; yüz değiştiyse yalnız müşteri dokusu değişir
    this.sabirSayaci += dt;
    if (this.sabirSayaci >= 1000) {
      this.sabirSayaci = 0;
      const ifade = this.penceredekiIfade();
      if (ifade !== this.musteriIfadesi && this.dk.musteriResmi) {
        this.musteriIfadesi = ifade;
        this.dk.musteriResmi.setTexture(musteriDokusu(this, this.musteriTipi, ifade));
      }
    }
    // Sueda: tezgâhta yana kayma yok (fare sola gidince aletler kayıyordu); yalnız pencere görünümünde bakılır
    const kapali = window.__fareBakisiKapali || this.bakis === 'tezgah';
    this.bakmaHedefi = kapali ? 0 : bakmaHedefi(this.fareX, GENISLIK);
    const ana = this.cameras.main;
    if (ana.scrollX !== this.bakmaHedefi) ana.scrollX = yaklas(ana.scrollX, this.bakmaHedefi, dt);
  }

  /** Görüş alanındaki ekran noktasının dünyadaki yeri; görüş alanı dışındaysa null. */
  dunyaNoktasi(p) {
    if (p.y < GORUS.y || p.y > GORUS.y + GORUS.h) return null;
    return this.cameras.main.getWorldPoint(p.x, p.y);
  }

  /** Bakışı değiştir (düğme, tuş): durum güncellenir, kamera kayar. */
  bak(bakis) {
    if (this.kayiyor || bakis === this.bakis) return;
    this.registry.set('durum', bakisaGec(this.durum, bakis));
    this.ileti = null;
    this.kay(bakis);
  }

  kay(bakis) {
    this.kayiyor = true;
    this.paneliGuncelle();
    this.tweens.add({
      targets: this.cameras.main,
      scrollY: BAKIS_Y[bakis],
      duration: GECIS_MS,
      ease: 'Sine.easeInOut',
      onComplete: () => { this.kayiyor = false; },
    });
  }

  /** Durum değişince sahne baştan çizilir (raf, tepsi, fiş, adım çubuğu birlikte güncellensin). */
  yenidenCiz(durum, ileti = null, ek = {}) {
    const oncekiBakis = this.bakis;
    this.registry.set('durum', durum);
    this.input.setDefaultCursor('default');
    this.scene.restart({ ileti, oncekiBakis, oncekiX: this.cameras.main.scrollX, oncekiFareX: this.fareX, ...ek });
  }

  bas(p) {
    if (this.kayiyor || this.kisayollar.some((k) => k.gorunur()) || this.katalogAcik) return;
    const d = this.dunyaNoktasi(p);
    if (!d) return; // şerit ya da adım çubuğu: dünyaya tıklama değil
    const k = this.dk;
    if (this.alindi && this.hazir && icinde(d, k.hazirKutusu)) { // hazır eşyayı ele al ya da geri koy
      this.eldekiDegistir(this.eldeki ? null : this.durum.esya.id, p);
      return;
    }
    if (this.alindi && this.hazir && icinde(d, k.pencereKutusu)) { // müşteriye ver (Sueda: elle)
      if (!this.eldeki) { this.ileti = musteriIletisi(this.durum); this.paneliGuncelle(); return; }
      this.input.setDefaultCursor('default');
      this.scene.start('Teslim');
      return;
    }
    if (icinde(d, k.pencereEsyaKutusu)) {
      this.yenidenCiz(penceredenAl(this.durum));
      return;
    }
    const raftaki = k.rafKutulari.find((r) => icinde(d, r.kutu));
    if (raftaki) {
      const { durum, ileti } = raftanSec(this.durum, raftaki.id);
      if (ileti) { this.ileti = ileti; this.paneliGuncelle(); return; }
      this.yenidenCiz(durum); // eşya gelen tepsisine, kamera tezgâha iner
      return;
    }
    const alet = k.aletKutulari.find((a) => icinde(d, a.kutu));
    if (alet) { // tıklanan aletin kendi ekranı (Sueda)
      const hedef = aletHedefi(this.durum, alet.kose, alet.sahne);
      if (hedef.sahne) { this.input.setDefaultCursor('default'); this.scene.start(hedef.sahne); return; }
      this.ileti = hedef.ileti;
      this.paneliGuncelle();
      return;
    }
    const kose = k.koseKutulari.find((r) => icinde(d, r.kutu));
    if (kose) {
      const kilit = koseIletisi(KOSELER.find((x) => x.id === kose.id));
      const hedef = kilit ? { ileti: kilit } : koseHedefi(this.durum, kose.id);
      if (hedef.sahne) { this.input.setDefaultCursor('default'); this.scene.start(hedef.sahne); return; }
      this.ileti = hedef.ileti;
      this.paneliGuncelle();
    }
  }

  eldekiDegistir(id, p) {
    this.eldeki = id;
    this.hazirResmi.setVisible(!id);
    this.elResmi.setVisible(Boolean(id)).setPosition(p.x, p.y);
    this.ileti = null;
    this.paneliGuncelle();
  }

  paneliGuncelle() {
    this.iletiYazisi.setText(this.ileti ?? tezgahIletisi(this.durum, Boolean(this.eldeki)));
    const { kutu, g, yazi } = this.bakisDugmesi;
    g.clear().lineStyle(2, sayiRenk(RENK.vurgu)).strokeRoundedRect(kutu.x, kutu.y, kutu.w, kutu.h, 4);
    yazi.setText(this.bakis === 'pencere' ? 'Tezgâha bak ▼' : 'Pencereye bak ▲');
  }

  bittiMi() { return false; }
}
