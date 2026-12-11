// Halka hizala ekranı (Büyülü pusula): halkanın üstüne bas, merkez çevresinde sürükleyerek çevir; işaret kuzey
// çentiğine ±6° yakınken bırakınca halka "tık" diye oturur. Önce dış halka. Çok hızlı çevirmek kasayı çizer (kalıcı).
// Fare alandan çıkarsa sürükleme biter, halka olduğu yerde kalır (oturma denemesi yok).
import { AletEkrani } from '../../kalip/AletEkrani.js';
import { RENK, YAZI, SAYI, ALAN } from '../../ayarlar.js';
import { halkaGuncelle, hasarEkle } from '../../durum/oyunDurumu.js';
import { alanIcindeMi } from '../incele/inceleKurallari.js';
import { HALKA, farkAci, dondur, birak, halkaBittiMi } from './halkaKurallari.js';
import { halkaCiz, pikselAcisi } from './halkaCiz.js';
import { YENI_CIZIMLER } from '../../yeniEsyalar/cizimler.js';

const EN_KISA_SURE = 0.016; // s: hız hesabında en kısa aralık (aynı karede iki olay)
const HALKA_ADLARI = ['Dış halka', 'İç halka'];

export class HalkaSahnesi extends AletEkrani {
  constructor() {
    super({ key: 'Halka', adim: 2, geri: 'akis', ileri: 'akis' });
  }

  get halka() { return this.durum.halka; }
  /** Eşyanın kendi yazıları (yeni eşyalar `esya.halka.metin`'de verir; yoksa pusulanınkiler). */
  get metin() {
    return {
      ipucu: 'Halkayı sürükleyip çevir, işaret çentiğe gelince bırak', bitti: 'İğne kuzeyi gösteriyor! Hazır tepsisine koyabilirsin.',
      ilk: 'Dış halkayı tutup işareti kuzey çentiğine çevir', sonra: 'Şimdi iç halkayı çevir', sira: 'Önce dış halkayı hizala',
      ...this.durum.esya.halka?.metin,
    };
  }
  get adlar() { return this.durum.esya.halka?.halkalar.map((h) => h.ad) ?? HALKA_ADLARI; }
  /** Kuralların sıra iletisi eşyanın diliyle (eldivende "önce soldaki eklem"). */
  cevir(ileti) { return ileti === 'Önce dış halkayı hizala' ? this.metin.sira : ileti; }
  get cizikler() { return this.durum.hasarlar.filter((h) => h.tur === 'kasa-cizik').map((h) => h.halka); }

  calismaAlaniniKur(alan) {
    this.satirlar = null; // panel sonra kurulur (yeniden girişte eski yazılara dokunma)
    const ozel = YENI_CIZIMLER[this.durum.esya.cizim]?.halka; // yeni eşyanın gövdesi; halkaları veriden
    this.cizim = halkaCiz(this, alan, 'halka', 0, ozel && { ...ozel, halkalar: this.durum.esya.halka.halkalar });
    this.ileti = null;
    this.surukleme = null; // { i, aci (farenin son açısı), zaman }
    this.yenile();

    this.add.text(alan.x + 16, alan.y + alan.h - 16, this.metin.ipucu, {
      fontFamily: YAZI, fontSize: '15px', color: '#cfc6dc', backgroundColor: '#120f1ccc', padding: { x: 10, y: 6 },
    }).setOrigin(0, 1).setDepth(4);

    this.input.on('pointerdown', (p) => this.bas(p));
    this.input.on('pointermove', (p) => this.hareket(p));
    this.input.on('pointerup', () => this.birak());
    this.input.on('pointerupoutside', () => this.birak(true));
    this.input.on('gameout', () => this.birak(true));
  }

  /** Ekran noktası → { u: i. halkanın merkezine uzaklık (px), aci: kuzeyden saat yönünde (°) }. */
  kutupsal(p, i = 0) {
    const m = this.cizim.merkezi(i);
    const dx = p.x - m.x;
    const dy = p.y - m.y;
    return { u: Math.hypot(dx, dy), aci: pikselAcisi(dx, dy) };
  }

  /** Noktanın üstünde olduğu halka (pusulada 0 dış, 1 iç) ya da null; kenarlarda 4 px pay. */
  halkaAltinda(p) {
    for (let i = 0; i < this.cizim.sayi; i++) {
      const { u } = this.kutupsal(p, i);
      const [ic, dis] = this.cizim.yaricap(i);
      if (u >= ic - 2 && u <= dis + 4) return i;
    }
    return null;
  }

  bas(p) {
    if (!alanIcindeMi(p, ALAN)) return;
    const i = this.halkaAltinda(p);
    if (i === null) return;
    if (this.halka.kilitli.includes(i)) { this.ileti = 'Bu halka oturdu'; return this.yenile(); }
    if (i > 0 && !this.halka.kilitli.includes(i - 1)) { this.ileti = this.metin.sira; return this.yenile(); }
    this.surukleme = { i, aci: this.kutupsal(p, i).aci, zaman: performance.now() };
    this.ileti = null;
    this.yenile();
  }

  hareket(p) {
    const s = this.surukleme;
    if (!s) return;
    if (!alanIcindeMi(p, ALAN)) return this.birak(true);
    const { aci } = this.kutupsal(p, s.i);
    const simdi = performance.now();
    const fark = farkAci(aci, s.aci);
    const hiz = Math.abs(fark) / Math.max(EN_KISA_SURE, (simdi - s.zaman) / 1000);
    const sonuc = dondur(this.halka, s.i, this.halka.acilar[s.i] + fark, hiz, this.durum.hasarlar);
    let d = halkaGuncelle(this.durum, sonuc.halka);
    if (sonuc.hasar) d = hasarEkle(d, sonuc.hasar);
    this.registry.set('durum', d);
    if (sonuc.ileti) this.ileti = this.cevir(sonuc.ileti);
    if (sonuc.hasar) s.cizdi = true; // bırakınca çizik iletisi silinmesin
    s.aci = aci;
    s.zaman = simdi;
    this.yenile();
  }

  /** iptal: fare alandan çıktı ya da oyunun dışında bırakıldı (halka olduğu yerde kalır). */
  birak(iptal = false) {
    const s = this.surukleme;
    if (!s) return;
    this.surukleme = null;
    if (!iptal) {
      const sonuc = birak(this.halka, s.i);
      this.registry.set('durum', halkaGuncelle(this.durum, sonuc.halka));
      if (sonuc.ileti && !s.cizdi) this.ileti = this.cevir(sonuc.ileti);
      else if (sonuc.halka.kilitli.includes(s.i)) { this.ileti = null; this.cameras.main.shake(60, 0.002); } // tık
    }
    this.yenile();
  }

  yenile() {
    const { acilar, kilitli } = this.halka;
    this.cizim.ciz({ acilar, kilitli, cizikler: this.cizikler, bitti: halkaBittiMi(this.halka, this.cizim.sayi) });
    this.ileriyiGuncelle();
    this.paneliGuncelle();
  }

  bilgiPaneliniKur(bolge) {
    let y = bolge.y;
    this.add.text(bolge.x, y, 'HALKALAR', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    y += 30;
    // Her satır: ad (Pixelify) · çentiğe uzaklık (Press Start 2P, rakam) ya da ✓
    this.satirlar = this.adlar.map((ad) => {
      const satir = {
        ad: this.add.text(bolge.x, y, ad, { fontFamily: YAZI, fontSize: '17px', color: RENK.yazi }),
        deger: this.add.text(bolge.x + bolge.w, y + 2, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu }).setLetterSpacing(1).setOrigin(1, 0),
      };
      y += 30;
      return satir;
    });
    y += 12;
    this.iletiYazisi = this.add.text(bolge.x, y, '', {
      fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc', wordWrap: { width: bolge.w }, lineSpacing: 4,
    });
    this.paneliGuncelle();
  }

  /** Testler için: panelde görünen satırlar. */
  get panelSatirlari() { return this.satirlar?.map((s) => `${s.ad.text} ${s.deger.text}`) ?? []; }

  paneliGuncelle() {
    if (!this.satirlar) return;
    const { acilar, kilitli } = this.halka;
    this.satirlar.forEach((s, i) => {
      const yerinde = kilitli.includes(i);
      s.deger.setText(yerinde ? '✓' : `${Math.round(Math.abs(farkAci(acilar[i], 0)))}°`);
      s.deger.setColor(yerinde ? '#7fe8a0' : RENK.vurgu);
      s.deger.setFontFamily(yerinde ? YAZI : SAYI);
    });
    const varsayilan = this.bittiMi() ? this.metin.bitti
      : this.surukleme ? 'Yavaşça çevir, işaret altın çentiğe gelince bırak'
      : !kilitli.includes(0) ? this.metin.ilk
      : this.metin.sonra;
    this.iletiYazisi.setText(this.ileti ?? varsayilan);
  }

  bittiMi() { return Boolean(this.durum?.halka) && !this.surukleme && halkaBittiMi(this.halka, this.cizim?.sayi); }
}
