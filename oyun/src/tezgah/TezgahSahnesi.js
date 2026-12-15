// Ana ekran (1 · Gelen), iki bakışlı (Sueda): üstte PENCERE görünümü (müşteri, iki kenarda yarım görünen raflar),
// altta TEZGÂH görünümü (tepsiler, müşteri fişi, dört köşe). Aralarında kamera aşağı-yukarı kayar
// ("kafayı aşağı çevirme"). Sağ panel yok; ileti ve bakış düğmesi alttaki şeritte.
// Dünyadaki her şey `dunya` kabında ve ana kamerada; adım çubuğu, şerit ve eldeki eşya ikinci (ui) kamerada.
// Kutular içeride dünya koordinatında tutulur; dışarıya (testlere) o anki ekrandaki yerleriyle verilir.
import Phaser from 'phaser';
import { dilSeciciKur } from '../dil/dilSecici.js';
import { yaziyiSigdir } from '../kalip/sigdir.js';
import { AletEkrani } from '../kalip/AletEkrani.js';
import { GENISLIK, YUKSEKLIK, RENK, YAZI, SAYI, playtestMi } from '../ayarlar.js';
import { sikkeKoy, SIKKE } from './sikkeCiz.js';
import { SUS_YERLERI } from './susCiz.js';
import { SUSLER, KATEGORILER, katalogSayfasi } from '../veri/susler.js';
import { YUKSELTMELER } from '../veri/yukseltmeler.js';
import { YUKSELTME_CIZIMLERI } from '../veri/yukseltmeCiz.js';

/** Katalog sekmeleri: süs kategorileri + alet yükseltmeleri (2026-12-09). */
const KATALOG_SEKMELERI = [...KATEGORILER, { id: 'ALET', ad: 'Alet' }];
import { PIKSEL } from '../aletler/incele/kureCiz.js';
import { kisayollariKur } from '../sahneler/kisayollar.js';
import { esyaBul } from '../veri/esyalar.js';
import { tezgahCiz, musteriDokusu } from './tezgahCiz.js';
import { KOSELER, koseIletisi } from './tezgahKurallari.js';
import { satinAl, susDurumu, yukseltmeAl, yukseltmeDurumu, musteriOf, sabirsizMi, fisSozu, penceredekiSoz, penceredenAl, raftanSec, tezgahIletisi, koseHedefi, aletHedefi, bakisaGec, musteriIletisi, gunSonuKapat } from './dukkan.js';
import { GORUS, BAKIS, GECIS_MS, tusBakisi, tekerBakisi, ekranda, bakmaHedefi, yaklas, odaDugmesiHedefi, odaDugmesiYazisi, catiDugmesiHedefi, catiDugmesiYazisi, bakisDugmesiHedefi, bakisDugmesiYazisi } from './bakis.js';
import { SES_DUGMESI } from '../kalip/duzen.js';
import { odaCiz } from './odaCiz.js';
import { petiKur } from '../pet/petSahnede.js';
import { oyalayabilirMi, oyala, oyalamaIletisi, buluntuAl, sahiplen } from '../pet/petKurallari.js';
import { sahiplenmeKartiKur } from '../pet/sahiplenmeKarti.js';
import { odaAcikMi, odayiAc, odaIletisi, catiAcikMi, catiyiAc, catiIletisi } from '../dekor/oda.js';
import { catiCiz } from './catiCiz.js';
import { paketIletisi } from '../aletler/paket/paketKurallari.js';
import { anahtarVarMi, sandigaTikla, sandiktaMi, vitrinEngelleri } from '../sandik/sandikKurallari.js';
import { ziyaretciGorunurMu, teklifiReddet, oyunaBasla, miniOyunBul } from '../miniOyun/ziyaretciKurallari.js';
import { teklifKartiKur } from '../miniOyun/teklifKarti.js';
import { gunSonuKartiKur } from './gunSonuKarti.js';
import { rehberAdimi, rehberAcikMi, rehberiKapat } from '../rehber/rehberKurallari.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const icinde = (p, k) => k && p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h;
const SERIT = { x: 16, y: GORUS.y + GORUS.h + 6, w: GENISLIK - 32, h: 40 };
// Pencere balonu: pencerenin solundaki duvarda (sol raflar x 280'de biter), tavanın altından başlar
const PENCERE_BALONU = { w: 184, ic: 10, bosluk: 14, y: 110, sure: 7000, ustunde: 1500 }; // sure: müşteri gelince kaç ms görünür
const DUNYA_KUTULARI = ['pencereKutusu', 'pencereEsyaKutusu', 'gelenTepsisi', 'tepsiKutusu', 'hazirKutusu', 'fisKutusu', 'paketKutusu', 'sandikKutusu', 'vitrinKutusu'];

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

  get odaAcKutusu() { return this.ek(this.oda?.acKutusu); }
  get catiAcKutusu() { return this.ek(this.cati?.acKutusu); }
  get merdivenKutusu() { return this.ek(this.cati?.merdivenKutusu); }

  get petKutusu() { return this.ek(this.pet?.kutu()); }

  get buluntuKutusu() { return this.ek(this.pet?.buluntuKutusu()); }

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
    this.odaDugmesi = null; // önceki girişin yok edilmiş yazısına dokunmasın (seridiKur paneli odaDugmesiniKur'dan önce günceller)
    const { esya, dukkan } = this.durum;
    this.dunya = this.add.container(0, 0);
    // Arka oda (Oturum 24): süslerden önce eklenir ki arkada kalsın (tezgahCiz odadaki süsleri de yerleşimden çizer)
    this.oda = odaCiz(this, this.dunya, { acik: odaAcikMi(dukkan) });
    // Çatı katı (genişletme 2): odadaki merdiven ve odanın üstündeki çatı
    this.cati = catiCiz(this, this.dunya, { odaAcik: odaAcikMi(dukkan), catiAcik: catiAcikMi(dukkan) });
    // Pencerede hep tek müşteri (Sueda): eşya hazırsa onun sahibi, değilse sıradaki; diğerleri "+N" rozetinde
    const sahibiBekliyor = this.alindi && this.hazir;
    const penceredeki = sahibiBekliyor ? esya.id : dukkan.pencere[0];
    // Mini oyunlar (2026-12-09): pencere boşken dalganın ziyaretçisi gelir, oyun teklif eder
    this.ziyaretciVar = !penceredeki && ziyaretciGorunurMu(this.durum);
    this.musteriTipi = penceredeki ? musteriOf(this.durum, penceredeki) : this.ziyaretciVar ? dukkan.ziyaretci.tip : null;
    this.penceredeki = penceredeki ?? null;
    this.musteriIfadesi = this.penceredekiIfade();
    this.sabirSayaci = 0;
    this.dk = tezgahCiz(this, this.dunya, KOSELER, {
      musteri: this.musteriTipi,
      musteriIfadesi: this.musteriIfadesi,
      hatiralar: dukkan.hikaye?.hatiralar ?? [],
      susler: dukkan.susler ?? [],
      yerlesim: dukkan.yerlesim ?? {},
      petTur: dukkan.pet?.tur, // yatak türe göre çizilir (kurbağada nilüfer)
      sira: sahibiBekliyor ? dukkan.pencere.length : Math.max(0, dukkan.pencere.length - 1),
      // Eşya hazırsa pencerede onun sahibi bekler; sıradaki müşteri eşyasını sonra uzatır
      pencere: dukkan.pencere.length && !sahibiBekliyor ? esyaBul(dukkan.pencere[0]) : null,
      raf: dukkan.raf.map(esyaBul),
      tepsi: this.alindi && !this.hazir ? esya : null,
      hazir: this.alindi && this.hazir ? esya : null,
      // Hediye paketi (yeni alet, 2026-12-09): alındıysa tezgâhta; paketli hazır eşya kutu olarak
      paketAleti: (dukkan.yukseltmeler ?? []).includes('hediye-paketi'),
      hazirPaketli: Boolean(this.alindi && this.hazir && this.durum.gelen.paket),
      vitrin: dukkan.sandik?.vitrin ?? null, // pencerenin sağındaki rafta satılık tılsım (sandık 4. adım)
      sandikAnahtarli: anahtarVarMi(dukkan), // sandık (2026-12-11): anahtar alınınca kilit açık çizilir
    });
    // Merdiven duvara yaslı: sol yan duvardaki süsler (2026-12-10) onun arkasında kalır
    for (const o of this.cati.onPlan) this.dunya.bringToTop(o);
    // Evcil hayvan (2026-12-09): arka odanın zemininde, süslerin arasında derinliğe göre
    this.pet = petiKur(this, this.dunya, dukkan, this.dk.susNesneleri, this.dk.pencereKutusu);
    for (const a of DUNYA_KUTULARI) Object.defineProperty(this, a, { get: () => this.ek(this.dk[a]), configurable: true });
    this.hazirResmi = this.dk.hazirResmi;
    this.siraYazisi = this.dk.siraYazisi;
    this.elResmi = this.dk.elResmi;
    this.fisiKur();
    this.tepsiEtiketleriniKur();
    this.koseTabelalariniKur();
    this.eldeki = null; // elde taşınan hazır eşyanın kimliği
    this.seridiKur();
    this.sikkeSayaciniKur();
    this.odaDugmesiniKur();
    this.dilKutulari = dilSeciciKur(this, { engel: () => this.katalogAcik || this.kayiyor });
    this.katalogKur(Boolean(veri.katalogAcik), veri.katalogSayfa ?? 0, veri.katalogKategori ?? 'A');
    // Sahiplenme kartı (Görev 8): yatak alınmış, hayvan seçilmemişse odaya bakınca açılır
    this.sahiplenme = sahiplenmeKartiKur(this, Boolean(dukkan.petBekliyor && !dukkan.pet), (tur, renk, ad) => {
      const r = sahiplen(this.durum, tur, renk, ad);
      if (r.durum === this.durum) { this.ileti = r.ileti; this.paneliGuncelle(); return; }
      this.yenidenCiz(r.durum, r.ileti);
    });
    this.teklif = teklifKartiKur(this, this.ziyaretciVar ? dukkan.ziyaretci : null, {
      oyna: () => { this.registry.set('durum', oyunaBasla(this.durum)); this.input.setDefaultCursor('default'); this.scene.start(miniOyunBul(dukkan.ziyaretci.oyun).sahne); },
      reddet: () => { const r = teklifiReddet(this.durum); this.yenidenCiz(r.durum, r.ileti); },
    });
    // Gün sonu kartı (Sueda 2026-12-11): günün son teslimiyle dönünce açılır; kapatınca yeni gün başlar
    this.gunSonu = gunSonuKartiKur(this, dukkan.gunSonu ?? null, () => this.yenidenCiz(gunSonuKapat(this.durum)));
    if (this.ziyaretciVar && this.dk.musteriKutusu) { // başının yanında oyun balonu
      const m = this.dk.musteriKutusu;
      this.ziyaretciBalonu = this.add.text(m.x + m.w - 8, m.y + 8, '♦ Oyun?', { fontFamily: YAZI, fontSize: '16px', color: '#2a1a10', backgroundColor: '#f4e9c8', padding: { x: 8, y: 4 } }).setOrigin(0, 1);
      this.dunya.add(this.ziyaretciBalonu);
    }
    // Pencere balonu (Sueda 2026-12-11): eşyasını uzatan müşterinin sözü pencerenin solunda, duvarda
    this.pencereBalonu = null;
    if (!sahibiBekliyor && penceredeki && this.dk.musteriKutusu) this.pencereBalonunuKur(penceredekiSoz(this.durum, penceredeki));
    this.kartiGuncelle();
    // Fareyle etrafa bakma (Sueda): yeniden çizimde yan bakış korunur; başka ekrandan gelince ortadan başlar
    this.fareX = veri.oncekiFareX ?? null;
    this.kameralariKur(veri.oncekiBakis ?? this.bakis, veri.oncekiX ?? 0);

    this.input.on('pointerdown', (p) => this.bas(p));
    this.input.on('gameout', () => { this.fareX = null; });
    this.input.on('pointermove', (p) => {
      this.fareX = p.wasTouch ? null : p.x; // telefonda parmak kaydırınca kamera kaymasın (bakma yalnız fareyle)
      if (this.eldeki) this.elResmi.setPosition(p.x, p.y);
      const d = this.dunyaNoktasi(p);
      const k = this.dk;
      this.balonaBak(d);
      const tiklanir = d && (icinde(d, k.hazirKutusu) || icinde(d, k.pencereEsyaKutusu) || (this.alindi && this.hazir && icinde(d, k.pencereKutusu))
        || (this.ziyaretciVar && icinde(d, k.pencereKutusu)) || icinde(d, this.oda.acKutusu) || icinde(d, this.cati.merdivenKutusu) || (this.pet && (icinde(d, this.pet.kutu()) || icinde(d, this.pet.buluntuKutusu()))) || k.aletKutulari.some((a) => icinde(d, a.kutu)) || icinde(d, k.paketKutusu) || icinde(d, k.sandikKutusu) || k.rafKutulari.some((r) => icinde(d, r.kutu)) || k.koseKutulari.some((r) => icinde(d, r.kutu)));
      this.input.setDefaultCursor(tiklanir ? 'pointer' : 'default');
    });
    this.input.keyboard?.on('keydown', (e) => { // sahiplenme kartı açıkken tuşlar isme gider
      if (this.sahiplenme?.gorunur || this.gunSonu?.gorunur) return;
      const b = tusBakisi(e.key, this.bakis, catiAcikMi(this.durum.dukkan)); if (b) this.bak(b);
    });
    this.input.on('wheel', (_p, _nesneler, _dx, dy) => { if (this.gunSonu?.gorunur) return; const b = tekerBakisi(dy, this.bakis, catiAcikMi(this.durum.dukkan)); if (b) this.bak(b); }); // Sueda: tekerlek de
  }

  /** Pencere balonunun yazısı (sözü ölçmek için de): pencerenin solunda, sağ kenarı çerçeveye yakın. */
  pencereBalonuYazisi(soz) {
    const p = this.dk.pencereKutusu;
    return this.add.text(p.x - PENCERE_BALONU.bosluk - PENCERE_BALONU.w + PENCERE_BALONU.ic, PENCERE_BALONU.y + PENCERE_BALONU.ic, soz, {
      fontFamily: YAZI, fontSize: '14px', color: RENK.fisYazi, wordWrap: { width: PENCERE_BALONU.w - 2 * PENCERE_BALONU.ic }, lineSpacing: 2,
    });
  }

  /** Balonun kutusu (dünya koordinatı), çizmeden; testler en uzun sözü ölçer. */
  pencereBalonuOlc(soz) {
    const t = this.pencereBalonuYazisi(soz);
    const k = { x: t.x - PENCERE_BALONU.ic, y: PENCERE_BALONU.y, w: PENCERE_BALONU.w, h: t.height + 2 * PENCERE_BALONU.ic };
    t.destroy();
    return k;
  }

  pencereBalonunuKur(soz) {
    if (!soz) return;
    const yazi = this.pencereBalonuYazisi(soz);
    const k = { x: yazi.x - PENCERE_BALONU.ic, y: PENCERE_BALONU.y, w: PENCERE_BALONU.w, h: yazi.height + 2 * PENCERE_BALONU.ic };
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.fisBaslik)).fillRoundedRect(k.x - 3, k.y - 3, k.w + 6, k.h + 6, 6);
    g.fillStyle(sayiRenk(RENK.fisZemin)).fillRoundedRect(k.x, k.y, k.w, k.h, 6);
    const ky = k.y + 28; // kuyruk müşterinin yüzüne doğru (sağa)
    g.fillStyle(sayiRenk(RENK.fisBaslik)).fillTriangle(k.x + k.w, ky - 10, k.x + k.w, ky + 10, k.x + k.w + PENCERE_BALONU.bosluk + 2, ky);
    g.fillStyle(sayiRenk(RENK.fisZemin)).fillTriangle(k.x + k.w - 2, ky - 7, k.x + k.w - 2, ky + 7, k.x + k.w + PENCERE_BALONU.bosluk - 3, ky);
    this.balonKabi = this.add.container(0, 0, [g, yazi]);
    this.dunya.add(this.balonKabi);
    // Duvardaki süs ve hatıraları sürekli kapatmasın: müşteri yeni gelince birkaç saniye, sonra fareyle üstüne gelince
    const ilkKez = this.registry.get('pencereBalonuGosterilen') !== this.penceredeki;
    this.registry.set('pencereBalonuGosterilen', this.penceredeki);
    this.pencereBalonuBitis = ilkKez ? Date.now() + PENCERE_BALONU.sure : 0;
    this.balonKabi.setAlpha(ilkKez ? 1 : 0);
    this.pencereBalonu = { yazi: yazi.text, kutu: k, gorunur: ilkKez };
  }

  /** Fare (ya da telefonda parmak) müşterinin üstündeyse balon biraz daha görünür kalır. */
  balonaBak(d) {
    if (this.pencereBalonu && d && icinde(d, this.dk.musteriKutusu)) this.pencereBalonuBitis = Math.max(this.pencereBalonuBitis, Date.now() + PENCERE_BALONU.ustunde);
  }

  /** Balon görünürlüğü: süre dolunca yavaşça söner, fare müşterinin üstündeyse görünür. */
  pencereBalonunuGuncelle(dt) {
    if (!this.pencereBalonu) return;
    const gorunur = Date.now() < this.pencereBalonuBitis;
    this.pencereBalonu.gorunur = gorunur;
    const a = this.balonKabi.alpha;
    this.balonKabi.setAlpha(a + ((gorunur ? 1 : 0) - a) * Math.min(1, dt / 120));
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

  /** Köşe tabelaları (Sueda 2026-12-11: "tezgâhlara isim yazmalıyız"): her köşenin üst kenarında, ortada ahşap tabela. */
  koseTabelalariniKur() {
    this.tabelalar = this.dk.koseKutulari.map((kose, i) => {
      const k = kose.kutu;
      const t = this.add.text(k.x + k.w / 2, k.y + 4 + 9, KOSELER[i].ad, { fontFamily: YAZI, fontSize: '14px', color: '#f4e9c8' }).setOrigin(0.5);
      const kutu = { x: t.x - t.width / 2 - 8, y: k.y + 4, w: t.width + 16, h: 18 };
      const g = this.add.graphics();
      g.fillStyle(0x3b2516).fillRoundedRect(kutu.x - 1, kutu.y - 1, kutu.w + 2, kutu.h + 3, 3);
      g.fillStyle(0x6b4424).fillRoundedRect(kutu.x, kutu.y, kutu.w, kutu.h, 3);
      this.dunya.add([g, t]);
      return { yazi: KOSELER[i].ad, kutu };
    });
  }

  get koseTabelalari() { return (this.tabelalar ?? []).map((t) => ({ yazi: t.yazi, kutu: this.ek(t.kutu) })); }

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

  /** Üst çubukta, sikke sayacının solunda: "Arka oda ↻" (odadayken "Pencere ↻"). Yana dönüp arka odaya bakar. */
  odaDugmesiniKur() {
    const k = { x: SES_DUGMESI.x - 10 - 150, y: 14, w: 150, h: 36 }; // sağında ses düğmesi (Oturum 34)
    const g = this.add.graphics().lineStyle(2, sayiRenk(RENK.vurgu)).strokeRoundedRect(k.x, k.y, k.w, k.h, 4);
    const yazi = this.add.text(k.x + k.w / 2, k.y + k.h / 2, odaDugmesiYazisi(this.bakis), { fontFamily: YAZI, fontSize: '16px', color: RENK.vurgu }).setOrigin(0.5);
    this.add.zone(k.x, k.y, k.w, k.h).setOrigin(0).setInteractive({ useHandCursor: true })
      .on('pointerup', () => { if (!this.katalogAcik) this.bak(odaDugmesiHedefi(this.bakis)); });
    this.odaDugmesi = { kutu: k, g, yazi };
    // Çatı katı düğmesi (yalnız çatı açıkken, odada ya da çatıda görünür)
    this.catiDugmesiVeri = null;
    if (catiAcikMi(this.durum.dukkan)) {
      const ck = { x: k.x - 160, y: k.y, w: 150, h: k.h };
      const cg = this.add.graphics().lineStyle(2, sayiRenk(RENK.vurgu)).strokeRoundedRect(ck.x, ck.y, ck.w, ck.h, 4);
      const cyazi = this.add.text(ck.x + ck.w / 2, ck.y + ck.h / 2, catiDugmesiYazisi(this.bakis), { fontFamily: YAZI, fontSize: '16px', color: RENK.vurgu }).setOrigin(0.5);
      const alan = this.add.zone(ck.x, ck.y, ck.w, ck.h).setOrigin(0).setInteractive({ useHandCursor: true })
        .on('pointerup', () => { if (!this.katalogAcik && this.catiDugmesi) this.bak(catiDugmesiHedefi(this.bakis)); });
      this.catiDugmesiVeri = { kutu: ck, parcalar: [cg, cyazi, alan], yazi: cyazi };
      this.catiDugmesiGuncelle();
    }
  }

  /** Çatı düğmesi yalnız odada ya da çatıdayken (test: `catiDugmesi` görünürken { kutu, yazi }). */
  catiDugmesiGuncelle() {
    const v = this.catiDugmesiVeri;
    if (!v) return;
    const gorunur = this.bakis === 'oda' || this.bakis === 'cati';
    for (const o of v.parcalar) o.setVisible(gorunur);
    v.yazi.setText(catiDugmesiYazisi(this.bakis));
  }

  get catiDugmesi() {
    const v = this.catiDugmesiVeri;
    return v && v.yazi.visible ? { kutu: v.kutu, yazi: v.yazi.text } : null;
  }

  /**
   * Süs kataloğu (Sueda, 2026-12-07: sikke harcama, önce dekorasyon). Alt şeritteki "Katalog" düğmesi açar/kapatır.
   * 2026-12-08: üstte 7 kategori sekmesi (Bitki, Işık…), her sekmede sayfada 4 kart. Her kart: resim, ad, fiyat, düğme.
   * Yetmezse, yer yoksa ya da süs yere konuyorsa (zemin henüz yok) ileti yönlendirir (ceza yok).
   */
  katalogKur(acik, sayfa = 0, kategori = 'A') {
    const dk = { x: this.kisayolDugmesi.x - 130, y: this.kisayolDugmesi.y, w: 120, h: this.kisayolDugmesi.h };
    this.katalogDugmesi = dk;
    this.add.graphics().lineStyle(2, sayiRenk(RENK.cizgi)).strokeRoundedRect(dk.x, dk.y, dk.w, dk.h, 4);
    this.add.text(dk.x + dk.w / 2, dk.y + dk.h / 2, 'Katalog', { fontFamily: YAZI, fontSize: '16px', color: RENK.vurgu }).setOrigin(0.5);
    this.add.zone(dk.x, dk.y, dk.w, dk.h).setOrigin(0).setInteractive({ useHandCursor: true })
      .on('pointerup', () => this.katalogGoster(!this.katalogAcik));
    this.duzenleDugmesiniKur(dk);

    const P = { x: 260, y: 56, w: 800, h: 480 };
    const parcalar = [];
    const g = this.add.graphics().setDepth(20);
    g.fillStyle(sayiRenk(RENK.panel)).fillRoundedRect(P.x, P.y, P.w, P.h, 8).lineStyle(2, sayiRenk(RENK.vurgu)).strokeRoundedRect(P.x, P.y, P.w, P.h, 8);
    parcalar.push(g, this.add.text(P.x + 24, P.y + 20, 'KATALOG · süsler ve aletler', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu }).setDepth(21));
    const kapat = { x: P.x + P.w - 120, y: P.y + 12, w: 104, h: 36 };
    parcalar.push(this.add.graphics().setDepth(21).lineStyle(2, sayiRenk(RENK.cizgi)).strokeRoundedRect(kapat.x, kapat.y, kapat.w, kapat.h, 4),
      this.add.text(kapat.x + kapat.w / 2, kapat.y + kapat.h / 2, 'Kapat ✕', { fontFamily: YAZI, fontSize: '16px', color: RENK.yazi }).setOrigin(0.5).setDepth(21),
      this.add.zone(kapat.x, kapat.y, kapat.w, kapat.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', () => { if (this.katalogAcik) this.katalogGoster(false); }));

    // Kategori sekmeleri: seçili sekme dolu, ötekiler çerçeveli (çizimi katalogSayfasinaGec yeniler)
    const sw = (P.w - 48 - (KATALOG_SEKMELERI.length - 1) * 8) / KATALOG_SEKMELERI.length;
    this.sekmeCizimi = this.add.graphics().setDepth(21);
    parcalar.push(this.sekmeCizimi);
    this.sekmeler = KATALOG_SEKMELERI.map((kat, i) => {
      const kutu = { x: P.x + 24 + i * (sw + 8), y: P.y + 58, w: sw, h: 34 };
      const yazi = this.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, kat.ad, { fontFamily: YAZI, fontSize: '16px', color: RENK.yazi }).setOrigin(0.5).setDepth(22);
      const z = this.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true })
        .on('pointerup', () => { if (this.katalogAcik) this.katalogSayfasinaGec(0, kat.id); });
      parcalar.push(yazi, z);
      return { id: kat.id, ad: kat.ad, kutu, yazi };
    });

    // Sayfalar: altta ‹ 1 / 2 › (tek sayfada gizli)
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
    this.katalogKategori = kategori;
    this.katalogSayfasinaGec(sayfa, kategori);
    this.katalogGoster(acik);
  }

  /** Katalog'un `kategori` sekmesinde `sayfa`. sayfasının kartlarını (yeniden) kurar. */
  katalogSayfasinaGec(sayfa, kategori = this.katalogKategori) {
    const P = this.katalogPaneli;
    for (const p of this.kartParcalari) p.destroy();
    this.katalogKategori = kategori;
    // Sekmeler: seçili olan dolu
    this.sekmeCizimi.clear();
    for (const sk of this.sekmeler) {
      const secili = sk.id === kategori;
      if (secili) this.sekmeCizimi.fillStyle(sayiRenk(RENK.vurgu)).fillRoundedRect(sk.kutu.x, sk.kutu.y, sk.kutu.w, sk.kutu.h, 4);
      else this.sekmeCizimi.lineStyle(2, sayiRenk(RENK.cizgi)).strokeRoundedRect(sk.kutu.x, sk.kutu.y, sk.kutu.w, sk.kutu.h, 4);
      sk.yazi.setColor(secili ? RENK.zemin : RENK.yazi);
    }
    // Alet sekmesi: yükseltmeler (kart resmi, açıklama, "Takılı ✓"); öteki sekmeler süsler
    const alet = kategori === 'ALET';
    const liste = alet ? YUKSELTMELER : SUSLER.filter((x) => x.kategori === kategori);
    const { ogeler, sayfa: s, sayfaSayisi } = katalogSayfasi(liste, sayfa);
    this.katalogSayfa = s;
    this.katalogSayfaSayisi = sayfaSayisi;
    this.katalogOklari = sayfaSayisi > 1;
    this.sayfaYazisi.setText(`${s + 1}/${sayfaSayisi}`);
    const parcalar = [];
    const ara = 16;
    const kw = (P.w - 48 - 3 * ara) / 4;
    const ust = P.y + 106;
    const kh = P.h - 106 - 56;
    this.katalogKartlari = ogeler.map((sus, i) => {
      const k = { x: P.x + 24 + i * (kw + ara), y: ust, w: kw, h: kh };
      const hal = alet ? yukseltmeDurumu(this.durum, sus.id) : susDurumu(this.durum, sus.id);
      const kg = this.add.graphics().setDepth(21);
      kg.fillStyle(sayiRenk(RENK.zemin)).fillRoundedRect(k.x, k.y, k.w, k.h, 6).lineStyle(2, sayiRenk(RENK.cizgi)).strokeRoundedRect(k.x, k.y, k.w, k.h, 6);
      parcalar.push(kg);
      // Süsün resmi: üstte, 120 × 110 kutuya sığan en büyük tam ölçek (en çok 5×)
      const y = alet ? YUKSELTME_CIZIMLERI[sus.id] : SUS_YERLERI[sus.id];
      const olcek = Math.max(1, Math.min(5, Math.floor(120 / y.w), Math.floor(110 / y.h)));
      const rx = Math.round(k.x + (k.w - y.w * olcek) / 2);
      const ry = Math.round(k.y + 10 + (110 - y.h * olcek) / 2);
      y.ciz((renk, x, yy, pw = 1, ph = 1) => kg.fillStyle(renk).fillRect(rx + x * olcek, ry + yy * olcek, pw * olcek, ph * olcek));
      const ad = this.add.text(k.x + k.w / 2, k.y + 128, sus.ad, { fontFamily: YAZI, fontSize: '16px', color: RENK.yazi, align: 'center', wordWrap: { width: k.w - 16 } }).setOrigin(0.5, 0).setDepth(21);
      const fy = k.y + k.h - 76;
      const fiyat = this.add.text(k.x + k.w / 2 + 12, fy, String(sus.fiyat), { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu }).setOrigin(0, 0.5).setDepth(21);
      const sikke = sikkeKoy(this, fiyat.x - 8 - SIKKE.boy * SIKKE.olcek, fy - (SIKKE.boy * SIKKE.olcek) / 2, 21);
      const dugme = { x: k.x + 12, y: k.y + k.h - 50, w: k.w - 24, h: 38 };
      const renk = hal === 'alinabilir' ? RENK.vurgu : RENK.bekleyenYazi;
      const dugmeYazisi = { alindi: alet ? 'Takılı ✓' : 'Dükkânda ✓', yakinda: 'Yakında' }[hal] ?? 'Satın al ›';
      const dg = this.add.graphics().setDepth(21).lineStyle(2, sayiRenk(renk)).strokeRoundedRect(dugme.x, dugme.y, dugme.w, dugme.h, 4);
      const dy = this.add.text(dugme.x + dugme.w / 2, dugme.y + dugme.h / 2, dugmeYazisi, { fontFamily: YAZI, fontSize: '16px', color: renk }).setOrigin(0.5).setDepth(21);
      const z = this.add.zone(dugme.x, dugme.y, dugme.w, dugme.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', () => (alet ? this.yukseltmeyiAl(sus.id) : this.susAl(sus.id)));
      parcalar.push(ad, fiyat, sikke.resim, dg, dy, z);
      if (alet) {
        parcalar.push(this.add.text(k.x + k.w / 2, ad.y + ad.height + 6, sus.aciklama, { fontFamily: YAZI, fontSize: '14px', color: RENK.bekleyenYazi, align: 'center', wordWrap: { width: k.w - 16 } })
          .setOrigin(0.5, 0).setDepth(21));
      }
      return { id: sus.id, ad: sus.ad, fiyat: sus.fiyat, hal, dugmeYazisi, kutu: k, dugme };
    });
    this.kartParcalari = parcalar;
    // Yeni parçalar yalnız ui kamerasında görünsün (ana kamera dünyayı gösterir)
    this.cameras.main?.ignore?.(parcalar);
    if (this.katalogAcik !== undefined) this.katalogGoster(this.katalogAcik);
  }

  get katalog() {
    return { acik: this.katalogAcik, ...this.katalogVerisi, kartlar: this.katalogKartlari, sayfa: this.katalogSayfa, sayfaSayisi: this.katalogSayfaSayisi,
      oklarGorunur: this.katalogAcik && this.katalogOklari, kategori: this.katalogKategori, sekmeler: this.sekmeler?.map(({ id, ad, kutu }) => ({ id, ad, kutu })) };
  }

  katalogGoster(acik) {
    this.katalogAcik = acik;
    this.kartiGuncelle();
    for (const p of this.katalogParcalari) p.setVisible(acik);
    for (const p of this.kartParcalari ?? []) p.setVisible(acik);
    for (const p of this.okParcalari ?? []) p.setVisible(acik && this.katalogOklari);
  }

  /** Hatıralar ve "+N" rozeti (sanat pikseli): satın alınan süs bunların üstüne konmaz. */
  susEngelleri() {
    const sanat = (k) => ({ x: k.x / PIKSEL, y: k.y / PIKSEL, w: k.w / PIKSEL, h: k.h / PIKSEL });
    return [
      ...Object.values(this.dk?.hatiraKutulari ?? {}).map((k) => ({ ...sanat(k), ad: 'hatıra' })),
      ...(this.dk?.rozetKutusu ? [{ ...sanat(this.dk.rozetKutusu), ad: 'rozet' }] : []),
      ...vitrinEngelleri(this.durum.dukkan), // sandık açıksa vitrin rafı
    ];
  }

  susAl(id) {
    if (!this.katalogAcik) return;
    const { durum, ileti } = satinAl(this.durum, id, { engeller: this.susEngelleri() });
    if (durum === this.durum) { this.ileti = ileti; this.paneliGuncelle(); return; }
    this.yenidenCiz(durum, ileti ?? `${SUSLER.find((s) => s.id === id).ad} dükkâna kondu`, { katalogAcik: true, katalogSayfa: this.katalogSayfa, katalogKategori: this.katalogKategori });
  }

  /** Alet yükseltmesini al (Katalog'un Alet sekmesi): ceza yok, yetmezse ileti; alınınca katalog aynı sekmede açık kalır. */
  yukseltmeyiAl(id) {
    if (!this.katalogAcik) return;
    const { durum, ileti } = yukseltmeAl(this.durum, id);
    if (durum === this.durum) { this.ileti = ileti; this.paneliGuncelle(); return; }
    this.yenidenCiz(durum, ileti, { katalogAcik: true, katalogSayfa: 0, katalogKategori: 'ALET' });
  }

  /** Şeritte "Düzenle" (2026-12-08): Dükkânı düzenle ekranını açar (Katalog'un solunda). */
  duzenleDugmesiniKur(katalogKutusu) {
    const k = { x: katalogKutusu.x - 130, y: katalogKutusu.y, w: 120, h: katalogKutusu.h };
    this.duzenleDugmesi = k;
    this.add.graphics().lineStyle(2, sayiRenk(RENK.cizgi)).strokeRoundedRect(k.x, k.y, k.w, k.h, 4);
    this.add.text(k.x + k.w / 2, k.y + k.h / 2, 'Düzenle', { fontFamily: YAZI, fontSize: '16px', color: RENK.vurgu }).setOrigin(0.5);
    this.add.zone(k.x, k.y, k.w, k.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', () => {
      if (this.katalogAcik || this.kayiyor) return;
      this.scene.start('Duzenle', { bolge: ['oda', 'cati'].includes(this.bakis) ? this.bakis : 'pencere' }); // baktığın yerde açılır
    });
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
      .on('pointerup', () => this.bak(bakisDugmesiHedefi(this.bakis)));

    this.rehberiKur();

    if (playtestMi()) { // playtest: deneme kısayolları yok; Katalog bakış düğmesinin hemen solunda
      this.kisayolDugmesi = { x: kutu.x, y: kutu.y, w: 0, h: kutu.h };
      this.kisayollar = [];
    } else {
      this.kisayolDugmesi = { x: kutu.x - 186, y: kutu.y, w: 176, h: kutu.h };
      this.kisayollar = kisayollariKur(this, { x: GENISLIK - 1050, alt: SERIT.y - 24, w: 1020 }, this.kisayolDugmesi, 8, { zemin: true });
    }
    this.paneliGuncelle();
  }

  /**
   * İlk gün rehberi (2026-12-11): Orin'in sözü şeritteki iletinin yerinde, sağında "Rehberi geç ›"; tıklanacak yerde
   * yanıp sönen altın çerçeve (ui kamerasında; kameralar kurulmadan eklenir). Hiçbir tıklamayı kilitlemez.
   */
  rehberiKur() {
    this.rehberCercevesi = this.add.graphics().setDepth(30);
    this.rehberZamani = 0;
    if (!rehberAcikMi(this.durum)) { this.rehber = { bilgi: () => ({ gorunur: false }) }; return; }
    const gec = this.add.text(SERIT.x + 600, SERIT.y + SERIT.h / 2, 'Rehberi geç ›', { fontFamily: YAZI, fontSize: '14px', color: RENK.bekleyenYazi }).setOrigin(1, 0.5);
    const gecKutusu = { x: gec.x - gec.width - 6, y: SERIT.y + 4, w: gec.width + 12, h: SERIT.h - 8 };
    this.add.zone(gecKutusu.x, gecKutusu.y, gecKutusu.w, gecKutusu.h).setOrigin(0).setInteractive({ useHandCursor: true })
      .on('pointerup', () => { if (!this.kayiyor && !this.gunSonu?.gorunur) this.yenidenCiz(rehberiKapat(this.durum)); });
    this.rehber = {
      gecKutusu,
      bilgi: () => {
        const a = this.rehberAdimi();
        return { gorunur: Boolean(a), soz: a?.soz ?? null, hedef: a?.hedef ?? null, cerceve: this.rehberCerceveKutusu ?? null, gecKutusu, yazi: this.iletiYazisi.text, yaziSag: this.iletiYazisi.x + this.iletiYazisi.width };
      },
    };
  }

  rehberAdimi() { return rehberAdimi(this.durum, { eldeki: Boolean(this.eldeki) }); }

  /** Rehberin gösterdiği yerin o anki ekran kutusu; yoksa null. */
  rehberHedefKutusu(hedef) {
    if (!hedef) return null;
    if (hedef === 'bakisDugmesi') return this.bakisDugmesi.kutu;
    if (hedef === 'pencereEsya') return this.pencereEsyaKutusu;
    if (hedef === 'hazir') return this.hazirKutusu;
    if (hedef === 'pencere') return this.pencereKutusu;
    if (hedef.startsWith('raf:')) return this.rafKutulari.find((r) => r.id === hedef.slice(4))?.kutu ?? null;
    if (hedef.startsWith('alet:')) return this.aletKutulari.find((a) => a.sahne === hedef.slice(5))?.kutu ?? null;
    return null;
  }

  /** Her karede: çerçeve hedefin üstünde, yavaşça yanıp söner; kayarken ya da bir kart açıkken gizli. */
  rehberCercevesiniGuncelle(dt) {
    const g = this.rehberCercevesi;
    if (!g) return;
    g.clear();
    this.rehberCerceveKutusu = null;
    const kapali = this.kayiyor || this.katalogAcik || this.gunSonu?.gorunur || this.sahiplenme?.gorunur || this.teklif?.gorunur || this.kisayollar?.some((k) => k.gorunur());
    const a = rehberAcikMi(this.durum) && !kapali ? this.rehberAdimi() : null;
    const k = this.rehberHedefKutusu(a?.hedef);
    if (!k) return;
    this.rehberZamani += dt;
    const p = 6;
    const c = { x: k.x - p, y: k.y - p, w: k.w + 2 * p, h: k.h + 2 * p };
    this.rehberCerceveKutusu = c;
    const alfa = 0.55 + 0.45 * Math.sin(this.rehberZamani / 260);
    g.lineStyle(3, sayiRenk(RENK.vurgu), alfa).strokeRoundedRect(c.x, c.y, c.w, c.h, 6);
  }

  /** Ana kamera dünyayı görüş alanında gösterir; ui kamerası sabit parçaları (çubuk, şerit, eldeki eşya). */
  kameralariKur(baslangic, x = 0) {
    const ana = this.cameras.main;
    ana.setViewport(GORUS.x, GORUS.y, GORUS.w, GORUS.h);
    ana.setScroll(baslangic === 'pencere' ? x : BAKIS[baslangic].x, BAKIS[baslangic].y); // yana bakış yalnız pencerede korunur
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
    this.pet?.guncelle(dt);
    this.rehberCercevesiniGuncelle(dt);
    this.pencereBalonunuGuncelle(dt);
    // Sabır: saniyede bir bakılır; yüz değiştiyse yalnız müşteri dokusu değişir
    this.sabirSayaci += dt;
    if (this.sabirSayaci >= 1000) {
      this.sabirSayaci = 0;
      // Evcil hayvan sabırsız müşteriyi oyalar (Görev 6): sabrı baştan başlar, dalgada en çok 2 kez
      if (this.pet && oyalayabilirMi(this.durum, this.penceredeki, Date.now(), { uyuyor: this.pet.anlik.hal === 'uyu' })) {
        const d = oyala(this.durum, this.penceredeki, Date.now());
        this.registry.set('durum', d);
        this.pet.oyala();
        this.ileti = oyalamaIletisi(d.dukkan.pet);
        this.paneliGuncelle();
      }
      const ifade = this.penceredekiIfade();
      if (ifade !== this.musteriIfadesi && this.dk.musteriResmi) {
        this.musteriIfadesi = ifade;
        this.dk.musteriResmi.setTexture(musteriDokusu(this, this.musteriTipi, ifade));
      }
    }
    // Sueda: tezgâhta yana kayma yok (fare sola gidince aletler kayıyordu); yalnız pencere görünümünde bakılır.
    // Arka odaya dönerken kamerayı tween kaydırır; o sırada karışma.
    if (this.kayiyor) return;
    const kapali = window.__fareBakisiKapali || this.bakis !== 'pencere';
    this.bakmaHedefi = BAKIS[this.bakis].x + (kapali ? 0 : bakmaHedefi(this.fareX, GENISLIK));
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
      scrollX: BAKIS[bakis].x,
      scrollY: BAKIS[bakis].y,
      duration: GECIS_MS,
      ease: 'Sine.easeInOut',
      onComplete: () => { this.kayiyor = false; this.kartiGuncelle(); },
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
    if (this.kayiyor || this.kisayollar.some((k) => k.gorunur()) || this.katalogAcik || this.sahiplenme?.gorunur || this.teklif?.gorunur || this.gunSonu?.gorunur) return;
    const d = this.dunyaNoktasi(p);
    if (!d) return; // şerit ya da adım çubuğu: dünyaya tıklama değil
    this.balonaBak(d); // telefonda müşteriye dokununca balon yine görünür
    const k = this.dk;
    if (this.pet && icinde(d, this.pet.buluntuKutusu())) { // yataktaki sikkeyi al (Görev 7)
      const { durum, ileti } = buluntuAl(this.durum);
      this.yenidenCiz(durum, ileti);
      return;
    }
    if (this.pet && icinde(d, this.pet.kutu())) { this.pet.sev(); return; } // evcil hayvanı sev (Görev 4)
    if (this.ziyaretciVar && icinde(d, k.pencereKutusu)) { this.teklif.goster(true); return; } // ziyaretçinin teklifi
    if (icinde(d, this.cati.merdivenKutusu)) { // merdiven: çatı açıksa çık, değilse sikkeyle aç (ceza yok)
      if (catiAcikMi(this.durum.dukkan)) { this.bak('cati'); return; }
      const { durum, ileti } = catiyiAc(this.durum);
      if (durum === this.durum) { this.ileti = ileti; this.paneliGuncelle(); return; }
      this.yenidenCiz(durum, ileti);
      return;
    }
    if (icinde(d, this.oda.acKutusu)) { // arka odayı sikkeyle aç (ceza yok: yetmezse ileti)
      const { durum, ileti } = odayiAc(this.durum);
      if (durum === this.durum) { this.ileti = ileti; this.paneliGuncelle(); return; }
      this.yenidenCiz(durum, ileti);
      return;
    }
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
      const ilk = this.durum.dukkan.pencere[0];
      if (sandiktaMi(this.durum.dukkan, ilk)) { this.ileti = `Önce sandıktaki ${esyaBul(ilk).ad} bitsin.`; this.paneliGuncelle(); return; }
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
    if (icinde(d, k.sandikKutusu)) { // sandık (2026-12-11): kilitliyse ileti, anahtar varsa kendi ekranı
      const hedef = sandigaTikla(this.durum.dukkan);
      if (hedef.ileti) { this.ileti = hedef.ileti; this.paneliGuncelle(); return; }
      this.input.setDefaultCursor('default');
      this.scene.start(hedef.sahne);
      return;
    }
    if (icinde(d, k.paketKutusu)) { // hediye paketi: yalnız hazır eşyaya; paketliyse yine açılır (fiyonk görünür)
      const ileti = paketIletisi(this.durum);
      if (ileti) { this.ileti = ileti; this.paneliGuncelle(); return; }
      this.input.setDefaultCursor('default');
      this.scene.start('Paket');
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

  /** Sahiplenme kartı yalnız odaya bakarken (kayma bitince, Katalog kapalıyken) görünür. */
  kartiGuncelle() {
    this.sahiplenme?.goster(this.bakis === 'oda' && !this.kayiyor && !this.katalogAcik && Boolean(this.durum.dukkan.petBekliyor));
  }

  paneliGuncelle() {
    const varsayilan = this.bakis === 'cati' ? catiIletisi() : this.bakis === 'oda' ? odaIletisi(this.durum.dukkan) : tezgahIletisi(this.durum, Boolean(this.eldeki)); // ziyaretçiyi balonu gösterir
    const orin = ['pencere', 'tezgah'].includes(this.bakis) ? this.rehberAdimi() : null; // ilk gün rehberi: Orin konuşur
    this.iletiYazisi.setText(this.ileti ?? (orin ? `Orin: ${orin.soz}` : varsayilan)).setColor(!this.ileti && orin ? RENK.vurgu : '#cfc6dc');
    // Şeritteki ileti Düzenle düğmesine (rehberde "Rehberi geç"e) kadar sığar; uzun (İngilizce) iletide yazı küçülür
    const sinir = this.rehber?.gecKutusu?.x ?? (this.kisayolDugmesi.x - 260);
    yaziyiSigdir(this.iletiYazisi, sinir - 10 - this.iletiYazisi.x);
    const { kutu, g, yazi } = this.bakisDugmesi;
    g.clear().lineStyle(2, sayiRenk(RENK.vurgu)).strokeRoundedRect(kutu.x, kutu.y, kutu.w, kutu.h, 4);
    yazi.setText(bakisDugmesiYazisi(this.bakis));
    this.odaDugmesi?.yazi.setText(odaDugmesiYazisi(this.bakis));
    this.catiDugmesiGuncelle();
    this.kartiGuncelle();
  }

  bittiMi() { return false; }
}
