// Teslim ekranı: onarılmış küre ayağında; müşteri kalıcı izlere bakıp sözlü tepki verir (para/yıldız yok).
// "Yeni müşteri ›" oyunu baştan başlatır. Eli boşken küre sürüklenerek çevrilebilir (beğenmek için).
import { silCiz } from '../sil/silCiz.js';
import { lanetHucreleri } from '../sil/silKurallari.js';
import { isikCiz } from '../isik/isikCiz.js';
import { FENER } from '../isik/isikKurallari.js';
import Phaser from 'phaser';
import { AletEkrani } from '../../kalip/AletEkrani.js';
import { RENK, YAZI, SAYI, ALAN } from '../../ayarlar.js';
import { parlatGuncelle } from '../../durum/oyunDurumu.js';
import { alaniCiz, kureSanati, esyaSecenegi, kusurTuvali, PIKSEL } from '../incele/kureCiz.js';
import { gorunenKusurlar, surukle, kureUstundeMi } from '../../mekanik/dondurme.js';
import { buyumusKusurlar } from '../sabitle/sabitleKurallari.js';
import { musteriTepkisi, teslimSatirlari } from './teslimKurallari.js';
import { anahtarVerilirMi, malzemeDususu, malzemeBul, vitrinOdemesi, tilsimBul } from '../../sandik/sandikKurallari.js';
import { teslimEt, musteriOf, sabirsizMi, ozelSoz, teslimOdemesi, konusanAdi } from '../../tezgah/dukkan.js';
import { sikkeKoy } from '../../tezgah/sikkeCiz.js';
import { musteriyiBoya } from '../../musteri/musteriCiz.js';
import { titizlik, ton } from '../../veri/musteriTipleri.js';

// Balonda müşterinin yalnız başı: 40 × 46 müşteriden x 7–32, ilk 32 satır (2× = 52 × 64 px, yazıya değmez)
const BAS_KIRP = { x: 7, w: 26, h: 32 };
import { runCiz } from '../run/runCiz.js';
import { YENI_CIZIMLER } from '../../yeniEsyalar/cizimler.js';
import { tasCiz } from '../tas/tasCiz.js';
import { dikisCiz, YAKA } from '../dikis/dikisCiz.js';
import { cekicCiz } from '../cekic/cekicCiz.js';
import { halkaCiz, PUSULA } from '../halka/halkaCiz.js';
import { bileCiz } from '../bile/bileCiz.js';
import { lekeCiz } from '../doldur/doldurCiz.js';
import { RUNLER, esyaRunleri, runParcalari } from '../run/runKurallari.js';
import { teslimBahsisi } from '../paket/paketKurallari.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const IZ_YARICAP = 14;
const BALON_KUYRUK = 16; // balon kuyruğunun boyu (px)
const alanda = (p) => ({ x: p.x - ALAN.x, y: p.y - ALAN.y });

export class TeslimSahnesi extends AletEkrani {
  constructor() {
    super({
      key: 'Teslim',
      adim: 7,
      geri: null, // eşya müşteriye verildi
      // Eşya müşteriye verilir, tepsi boşalır; raftaki eşyalar ve penceredeki müşteriler bekler (Sueda: raftan seç)
      ileri: { etiket: 'Pencereye dön ›', sahne: 'Tezgah', oncesinde: (s) => s.registry.set('durum', teslimEt(s.durum)) },
    });
  }

  get aci() { return this.durum.parlat.aci ?? this.durum.sabitle.aci; }

  calismaAlaniniKur(alan) {
    const yeni = YENI_CIZIMLER[this.durum.esya.cizim];
    if (yeni) { // listeden kalan eşyalar: çizimi kendi grubunun dosyasında (src/yeniEsyalar/)
      this.balonuKur(alan);
      yeni.teslim(this, alan);
      return;
    }
    if (this.durum.esya.cizim === 'pusula') { // pusula: iki halka yerinde, iğne kuzeyde; hızlı çevirme çizikleri kasada
      const cizikler = this.durum.hasarlar.filter((h) => h.tur === 'kasa-cizik').map((h) => h.halka);
      // Kuzey çentiği balon kuyruğunun altında kalsın (pelerin dersi): yer balonun gerçek kutusundan, en çok alanın dibine kadar
      this.balonuKur(alan);
      const bk = this.balonKutusu;
      const ust = Math.ceil((bk.y + bk.h + BALON_KUYRUK + 4 - alan.y) / PIKSEL);
      const asagi = Math.min(alan.h / PIKSEL - 2 - (PUSULA.cy + PUSULA.kasa), Math.max(0, ust - (PUSULA.cy - PUSULA.kasa)));
      this.pusula = halkaCiz(this, alan, 'teslim-halka', asagi);
      this.pusula.ciz({ acilar: [0, 0], kilitli: [0, 1], cizikler, bitti: true });
      return;
    }
    if (this.durum.esya.cizim === 'hancer') { // hançer: bilenmiş, taşın üstünde yatıyor; dik açı çentikleri ağızda
      const centik = this.durum.hasarlar.filter((h) => h.tur === 'centik').length;
      this.bileCizimi = bileCiz(this, alan, 'teslim-bile');
      this.bileCizimi.ciz({ bilenen: 6, centik });
      const [x0, x1] = this.bileCizimi.tasX;
      this.bileCizimi.hancer.setPosition((x0 + x1) / 2 + 128, this.bileCizimi.tasUst);
      this.balonuKur(alan);
      return;
    }
    if (['kalkan', 'migfer'].includes(this.durum.esya.cizim)) { // kalkan/miğfer: göçük düzelmiş; sert vuruşlar çekiç izi
      const izler = this.durum.hasarlar.filter((h) => h.tur === 'cekic-izi').length;
      cekicCiz(this, alan, { alet: false, anahtar: 'teslim-cekic', sekil: this.durum.esya.cizim }).ciz({ duzelenler: [0, 1, 2, 3, 4, 5], izler });
      this.balonuKur(alan);
      return;
    }
    if (['pelerin', 'supurge'].includes(this.durum.esya.cizim)) { // pelerin/süpürge: yırtık zikzak dikilmiş; gevşek iz varsa bir dikiş sarkık
      const gevsek = this.durum.hasarlar.some((h) => h.tur === 'gevsek');
      // Sueda: yaka balonun altında kalıyordu → önce balon, pelerin balon kuyruğunun 8 px altından başlar
      this.balonuKur(alan);
      const b = this.balonKutusu;
      this.pelerinAsagi = Math.max(0, Math.ceil((b.y + b.h + BALON_KUYRUK + 8 - alan.y) / PIKSEL) - YAKA.y);
      dikisCiz(this, alan, { aletler: false, anahtar: 'teslim-dikis', asagi: this.pelerinAsagi, sekil: this.durum.esya.cizim })
        .ciz({ dikilenler: this.durum.dikis.dikilenler, iplik: true, gevsekler: gevsek ? [4] : [] });
      return;
    }
    if (this.durum.esya.cizim === 'telefon') { // telefon: ekran tertemiz ama karanlık (açılmıyor)
      const hucreler = lanetHucreleri(this.durum.esya);
      silCiz(this, alan, this.durum.esya, hucreler, { anahtar: 'teslim-sil', alet: false }).lanetiCiz(hucreler.map(() => 1));
      this.balonuKur(alan);
      return;
    }
    if (this.durum.esya.cizim === 'fener') { // fener: 5 ateşböceği içinde, cam pırıl pırıl
      isikCiz(this, alan, { alet: false, anahtar: 'teslim-isik' }).feneriCiz(FENER.bocekSayisi);
      this.balonuKur(alan);
      return;
    }
    if (this.durum.esya.cizim === 'yuzuk') { // yüzük: taş yuvada, tırnaklar kapalı; eğri iz varsa eğri
      const egri = this.durum.hasarlar.some((h) => h.tur === 'egri');
      tasCiz(this, alan, 'teslim-tas').ciz({ yuvada: true, kapali: [0, 1, 2, 3], egri });
      this.balonuKur(alan);
      return;
    }
    if (!this.durum.esya.kure) { // tılsım (ya da kolye): bütün rünler yanmış
      const parcalar = runParcalari(esyaRunleri(this.durum.esya));
      runCiz(this, alan, { kalem: false, anahtar: 'teslim-run', esya: this.durum.esya }).runleriCiz(parcalar, parcalar.map((_, i) => i));
      this.balonuKur(alan);
      return;
    }
    this.kure = this.durum.esya.kure;
    alaniCiz(this, alan, this.kure, esyaSecenegi(this.durum));
    this.kureResmi = kureSanati(this, alan, this.kure, esyaSecenegi(this.durum));
    this.kusurKatmani = kusurTuvali(this, alan, 'teslim-kusurlar');
    this.kureyiCiz();
    if (this.durum.hasarlar.some((h) => h.tur === 'tasma')) lekeCiz(this, { x: alan.x + this.kure.x, y: alan.y + this.kure.y }, this.kure.r);
    this.balonuKur(alan);

    this.surukleniyor = false;
    this.input.on('pointerdown', (p) => {
      if (kureUstundeMi(alanda(p), this.kure)) { this.surukleniyor = true; this.sonX = p.x; }
    });
    this.input.on('pointermove', (p) => {
      if (!this.surukleniyor) return;
      this.registry.set('durum', parlatGuncelle(this.durum, { aci: surukle(this.aci, p.x - this.sonX) }));
      this.sonX = p.x;
      this.kureyiCiz();
    });
    const birak = () => { this.surukleniyor = false; };
    this.input.on('pointerup', birak);
    this.input.on('pointerupoutside', birak);
    this.input.on('gameout', birak);
  }

  /** Bütün kusurlar onarılmış hâliyle (altın dikiş), sızıntı mühürlü (görünmez), kalıcı izlerle. */
  kureyiCiz() {
    const { aci } = this;
    this.kureResmi.ciz(aci);
    const kusurlar = buyumusKusurlar(this.durum.esya.kusurlar, this.durum.hasarlar)
      .filter((k) => k.renk !== 'sizinti')
      .map((k) => ({ ...k, renk: 'onarildi' }));
    const izler = this.durum.hasarlar
      .filter((h) => typeof h === 'object' && h.boylam !== undefined) // küre üstündeki izler (taşma lekesi ayrı)
      .map((h, i) => ({ id: `iz-${i}`, boylam: h.boylam, enlem: h.enlem, r: IZ_YARICAP, ...(h.tur === 'cizik' ? { renk: 'cizik' } : {}) }));
    this.kusurKatmani.ciz(gorunenKusurlar([...kusurlar, ...izler], aci, this.kure), aci, this.kure);
  }

  balonuKur(alan) {
    const tip = musteriOf(this.durum, this.durum.esya?.id).tip;
    this.musteriTitizligi = titizlik(tip);
    this.musteriTonu = ton(tip);
    this.musteriSabirsiz = sabirsizMi(this.durum, this.durum.esya?.id);
    const tepki = musteriTepkisi(this.durum.hasarlar, this.durum.esya, this.musteriTitizligi, this.musteriTonu, this.musteriSabirsiz, musteriOf(this.durum, this.durum.esya?.id).varyant ?? 0);
    this.ruh = tepki.ruh;
    this.balonYazisi = [...tepki.sozler, ozelSoz(this.durum)].filter(Boolean).join(' '); // özel müşteri sözü sonda
    const ad = konusanAdi(this.durum); if (ad) this.balonYazisi = `${ad}: ${this.balonYazisi}`; // hatırlama: müşterinin adı
    const kutu = { x: alan.x + 16, y: alan.y + 12, w: alan.w - 32, h: 0 };
    const g = this.add.graphics().setDepth(5);
    this.balon = this.add.text(kutu.x + 76, kutu.y + 14, this.balonYazisi, {
      fontFamily: YAZI, fontSize: '17px', color: RENK.fisYazi, wordWrap: { width: kutu.w - 96 }, lineSpacing: 4,
    }).setDepth(6);
    kutu.h = Math.max(76, this.balon.height + 28);
    g.fillStyle(sayiRenk(RENK.fisBaslik)).fillRoundedRect(kutu.x - 3, kutu.y - 3, kutu.w + 6, kutu.h + 6, 6);
    g.fillStyle(sayiRenk(RENK.fisZemin)).fillRoundedRect(kutu.x, kutu.y, kutu.w, kutu.h, 6);
    // Balonun kuyruğu (küreye doğru)
    g.fillStyle(sayiRenk(RENK.fisZemin)).fillTriangle(kutu.x + 300, kutu.y + kutu.h, kutu.x + 330, kutu.y + kutu.h, kutu.x + 320, kutu.y + kutu.h + BALON_KUYRUK);
    this.balonKutusu = kutu;
    this.yuzuCiz(kutu.x + 12, kutu.y + 6);
  }

  /** Eşyayı getiren müşterinin başı (Sueda: müşteri tipleri); ifadesi ruh hâline göre. */
  yuzuCiz(x, y) {
    this.musteriTipi = musteriOf(this.durum, this.durum.esya?.id);
    this.musteriIfadesi = this.ruh;
    const anahtar = 'teslim-musteri';
    if (this.textures.exists(anahtar)) this.textures.remove(anahtar);
    const t = this.textures.createCanvas(anahtar, BAS_KIRP.w, BAS_KIRP.h);
    musteriyiBoya(t.context, this.musteriTipi, this.ruh, 1, -BAS_KIRP.x, 0);
    t.refresh();
    this.add.image(x, y, anahtar).setOrigin(0).setScale(2).setDepth(6);
  }

  bilgiPaneliniKur(bolge) {
    const { adimlar, izSayisi } = teslimSatirlari(this.durum.hasarlar, this.durum.esya);
    let y = bolge.y;
    const baslik = this.add.text(bolge.x, y, 'TESLİM', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    y += 28;
    const satirlar = adimlar.map((s, i) => this.add.text(bolge.x, y + i * 28, s, { fontFamily: YAZI, fontSize: '18px', color: '#cfe8d8' }));
    y += adimlar.length * 28 + 10;
    const izYazi = this.add.text(bolge.x, y, 'Kalıcı iz:', { fontFamily: YAZI, fontSize: '18px', color: izSayisi ? RENK.sizinti : '#cfe8d8' });
    const izSayi = this.add.text(izYazi.x + izYazi.width + 8, y + 3, String(izSayisi), {
      fontFamily: SAYI, fontSize: '14px', color: izSayisi ? RENK.sizinti : '#cfe8d8',
    });
    // Altın sikke (Sueda, 2026-12-07): müşteri işin kalitesine göre öder; "Pencereye dön ›" ile sayaca eklenir
    y += 36;
    this.odeme = teslimOdemesi(this.durum);
    const odemeYazi = this.add.text(bolge.x, y, 'Ödeme:', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu });
    const sikke = sikkeKoy(this, odemeYazi.x + odemeYazi.width + 8, y - 2);
    this.sikkeTestNoktasi = sikke.nokta;
    const odemeSayi = this.add.text(odemeYazi.x + odemeYazi.width + 8 + sikke.boy + 8, y + 3, `+${this.odeme}`, {
      fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu,
    });
    this.panelYazilari = [baslik.text, ...satirlar.map((s) => s.text), izYazi.text, izSayi.text, odemeYazi.text, odemeSayi.text];
    // Hediye paketi (yeni alet): paketli eşyaya müşteri bahşiş verir (teslimEt sikkeye ekler)
    this.bahsis = teslimBahsisi(this.durum);
    if (this.bahsis) {
      y += 32;
      const b = this.add.text(bolge.x, y, 'Bahşiş (paket):', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu });
      const bs = this.add.text(b.x + b.width + 8, y + 3, `+${this.bahsis}`, { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu });
      this.panelYazilari.push(b.text, bs.text);
    }
    // Sandık (2026-12-11): Orin 2. gelişinde anahtarı bırakır
    if (anahtarVerilirMi(this.durum)) {
      y += 32;
      this.panelYazilari.push(this.add.text(bolge.x, y, 'Hediye: sandık anahtarı', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu }).text);
    }
    // Sandık 4. adım: müşteri vitrindeki tılsımı da alır
    this.vitrinOdemesi = vitrinOdemesi(this.durum);
    if (this.vitrinOdemesi) {
      y += 32;
      const v = this.add.text(bolge.x, y, `${tilsimBul(this.durum.dukkan.sandik.vitrin).ad}:`, { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu });
      const vs = this.add.text(v.x + v.width + 8, y + 3, `+${this.vitrinOdemesi}`, { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu });
      this.panelYazilari.push(v.text, vs.text);
    }
    // Sandık 3. adım: tamirden ara sıra malzeme artar (zar bu ekran açılınca bir kez atılır, teslimEt sandığa ekler)
    if (this.durum.dusenMalzeme === undefined) {
      const dusen = malzemeDususu(this.durum, Math.random());
      this.registry.set('durum', { ...this.durum, dusenMalzeme: dusen && !dusen.dolu ? dusen.id : null, malzemeDolu: Boolean(dusen?.dolu) });
      this.dusen = dusen;
    } else this.dusen = this.durum.dusenMalzeme ? { id: this.durum.dusenMalzeme, dolu: false } : this.durum.malzemeDolu ? malzemeDususu(this.durum, 0) : null;
    if (this.dusen) {
      y += 32;
      const ad = malzemeBul(this.dusen.id).ad;
      const yazi = this.dusen.dolu ? `${ad} arttı, sandıkta yer yok` : `Artan: ${ad} (sandığa)`;
      this.panelYazilari.push(this.add.text(bolge.x, y, yazi, { fontFamily: YAZI, fontSize: '18px', color: RENK.sizinti }).text);
    }
  }

  bittiMi() { return true; }
}
