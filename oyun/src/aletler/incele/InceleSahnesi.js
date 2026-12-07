// İncele (büyüteç) ekranı: mercek eşyanın üstünde gezer, altına giren kusurlar bulunur.
import Phaser from 'phaser';
import { AletEkrani } from '../../kalip/AletEkrani.js';
import { RENK, YAZI, SAYI, ALAN } from '../../ayarlar.js';
import { alanIcindeMi, mercegiUygula, bittiMi } from './inceleKurallari.js';
import { alaniCiz, kureSanati, esyaSecenegi, kusurTuvali } from './kureCiz.js';
import { gorunenKusurlar, surukle, kureUstundeMi } from '../../mekanik/dondurme.js';
import { buyumusKusurlar } from '../sabitle/sabitleKurallari.js';

const MERCEK_YARICAP = 60;

export class InceleSahnesi extends AletEkrani {
  constructor() {
    super({
      key: 'Incele',
      adim: 2,
      geri: { etiket: '‹ Tezgâha dön', sahne: 'Tezgah' },
      ileri: 'akis',
    });
  }

  // Sabitle'de fazla sıkılınca büyüyen çatlak burada da büyük görünür (kalıcı).
  get kusurlar() { return buyumusKusurlar(this.durum.esya.kusurlar, this.durum.hasarlar); }

  calismaAlaniniKur(alan) {
    this.onceki = null;
    this.aci = 0; // kürenin dönme açısı (derece); ekrandan çıkınca sıfırlanır
    this.surukleniyor = false;
    this.kure = this.durum.esya.kure;

    // Piksel sanat: keçe + ayak (dönmez), küre (her dönüşte yeniden boyanır).
    alaniCiz(this, alan, this.kure, esyaSecenegi(this.durum));
    this.kureResmi = kureSanati(this, alan, this.kure, esyaSecenegi(this.durum));

    // Kusurlar yalnızca mercek dairesinin içinde görünsün: daire şeklinde maske (Phaser 4: filtre).
    this.gizliKusurlar = kusurTuvali(this, alan, 'incele-gizli-kusurlar');
    this.kusurKatmani = this.gizliKusurlar.resim;
    this.maskeDairesi = new Phaser.GameObjects.Arc(this, 0, 0, MERCEK_YARICAP, 0, 360, false, 0xffffff);
    this.kusurKatmani.enableFilters();
    this.kusurKatmani.filters.external.addMask(this.maskeDairesi);
    this.kusurKatmani.setVisible(false);

    // Bulunan kusurlar maskesiz ayrı katmanda: mercek uzaklaşınca da görünür kalır (Sueda'nın kararı).
    this.bulunanKusurlar = kusurTuvali(this, alan, 'incele-bulunan-kusurlar');
    this.kureyiYenidenCiz();

    this.mercek = this.mercegiCiz().setVisible(false);

    this.add.text(alan.x + 16, alan.y + alan.h - 16, 'Büyüteci gezdir · Küreyi tutup çekerek çevir', {
      fontFamily: YAZI, fontSize: '15px', color: '#cfc6dc', backgroundColor: '#120f1ccc', padding: { x: 10, y: 6 },
    }).setOrigin(0, 1);

    // Kürenin üstünden basılı tutup çekmek küreyi çevirir. Çevirirken büyüteç kenara konur ve arama yapmaz:
    // yoksa kusurlar dönerken kendiliğinden merceğin altından geçip bulunuyordu (Sueda: "aramış olmuyor").
    this.input.on('pointerdown', (p) => {
      if (this.kureUstunde(p)) {
        this.surukleniyor = true;
        this.sonX = p.x;
        this.mercegiGizle();
      }
    });
    const birak = (p) => {
      if (!this.surukleniyor) return;
      this.surukleniyor = false;
      this.mercegiOynat(p); // büyüteç bırakılan yerden aramaya yeniden başlar
    };
    this.input.on('pointermove', (p) => {
      // Çevirme yalnızca kürenin üstünde: fare küreden çıkınca sürükleme biter (Sueda).
      if (this.surukleniyor && !this.kureUstunde(p)) birak(p);
      else if (this.surukleniyor && p.isDown) this.kureyiDondur(p.x);
      else this.mercegiOynat(p);
    });
    this.input.on('pointerup', birak);
    this.input.on('pointerupoutside', birak);
    this.input.on('gameout', () => this.mercegiGizle());
  }

  /** Fare (oyun koordinatı) kürenin üstünde mi? */
  kureUstunde(p) {
    return kureUstundeMi({ x: p.x - ALAN.x, y: p.y - ALAN.y }, this.kure);
  }

  /** Şu açıda önde olan kusurlar, çalışma alanı koordinatlarıyla. */
  gorunenler() { return gorunenKusurlar(this.kusurlar, this.aci, this.kure); }

  kureyiDondur(x) {
    this.aci = surukle(this.aci, x - this.sonX);
    this.sonX = x;
    this.kureyiYenidenCiz();
  }

  /** Küreyle dönen her şeyi bu açıya göre yeniden çizer: küre (sis, yıldızlar), gizli kusurlar, bulunanlar. */
  kureyiYenidenCiz() {
    this.kureResmi.ciz(this.aci);
    const gorunen = this.gorunenler();
    this.gizliKusurlar.ciz(gorunen, this.aci, this.kure);
    this.bulunanlariCiz(gorunen);
  }

  /** Pirinç çerçeveli mercek + ahşap sap. Merkezi (0,0); fareyle birlikte taşınır. */
  mercegiCiz() {
    const sap = this.add.rectangle(MERCEK_YARICAP * 0.68, MERCEK_YARICAP * 0.68, 18, 64, 0x6b4423)
      .setOrigin(0.5, 0).setRotation(-Math.PI / 4);
    const cerceve = this.add.graphics();
    cerceve.lineStyle(8, 0xb08a4a).strokeCircle(0, 0, MERCEK_YARICAP + 4);
    cerceve.lineStyle(2, 0xe0c080).strokeCircle(0, 0, MERCEK_YARICAP);
    return this.add.container(0, 0, [sap, cerceve]).setDepth(5);
  }

  mercegiGizle() {
    this.mercek.setVisible(false);
    this.kusurKatmani.setVisible(false);
    this.onceki = null;
  }

  mercegiOynat(p) {
    const nokta = { x: p.x, y: p.y };
    if (!alanIcindeMi(nokta, ALAN)) {
      this.mercegiGizle();
      return;
    }
    this.mercek.setPosition(nokta.x, nokta.y).setVisible(true);
    this.maskeDairesi.setPosition(nokta.x, nokta.y);
    this.kusurKatmani.setVisible(true);

    const yerel = { x: nokta.x - ALAN.x, y: nokta.y - ALAN.y };
    const sonuc = mercegiUygula(this.durum.bulunanlar, this.gorunenler(), this.onceki, yerel);
    this.onceki = yerel;
    if (sonuc.yeniler.length > 0) {
      this.registry.set('durum', { ...this.durum, bulunanlar: sonuc.bulunanlar });
      this.bulunanlariCiz(this.gorunenler());
      this.listeyiGuncelle();
      this.ileriyiGuncelle();
    }
  }

  bulunanlariCiz(gorunen) {
    const bulunanlar = gorunen.filter((k) => this.durum.bulunanlar.includes(k.id));
    this.bulunanKusurlar.ciz(bulunanlar, this.aci, this.kure);
  }

  bilgiPaneliniKur(bolge) {
    const basY = bolge.y;
    const b1 = this.add.text(bolge.x, basY, 'BULGULAR (', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    const sayac = this.add.text(b1.x + b1.width, basY + 2, '', { fontFamily: SAYI, fontSize: '12px', color: RENK.vurgu }).setLetterSpacing(1);
    const b2 = this.add.text(0, basY, ')', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu });
    this.baslik = { b1, sayac, b2 };
    this.satirlar = this.kusurlar.map((_, i) => this.add.text(bolge.x, basY + 30 + i * 30, '', { fontFamily: YAZI, fontSize: '18px' }));
    this.listeyiGuncelle();
  }

  listeyiGuncelle() {
    const { bulunanlar } = this.durum;
    const { b1, sayac, b2 } = this.baslik;
    sayac.setText(`${bulunanlar.length}/${this.kusurlar.length}`);
    b2.setX(sayac.x + sayac.width);
    this.kusurlar.forEach((k, i) => {
      const bulundu = bulunanlar.includes(k.id);
      const renk = !bulundu ? RENK.bulunmamis : (k.renk === 'sizinti' ? RENK.sizinti : RENK.yazi);
      this.satirlar[i].setText(bulundu ? `✓ ${k.ad}` : '? Bulunmadı').setColor(renk);
    });
    this.bulguYazilari = [b1.text, sayac.text, b2.text, ...this.satirlar.map((s) => s.text)];
  }

  bittiMi() { return bittiMi(this.durum.bulunanlar, this.kusurlar); }
}
