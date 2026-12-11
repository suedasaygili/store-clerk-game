// İncele (büyüteç) ekranı: mercek eşyanın üstünde gezer, altına giren kusurlar bulunur.
import Phaser from 'phaser';
import { AletEkrani } from '../../kalip/AletEkrani.js';
import { RENK, YAZI, SAYI, ALAN } from '../../ayarlar.js';
import { alanIcindeMi, mercegiUygula, bittiMi } from './inceleKurallari.js';
import { alaniCiz, kureSanati, esyaSecenegi, kusurTuvali } from './kureCiz.js';
import { gorunenKusurlar, surukle, kureUstundeMi } from '../../mekanik/dondurme.js';
import { buyumusKusurlar } from '../sabitle/sabitleKurallari.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const MERCEK_YARICAP = 60;
// Dokunmatik (Sueda 2026-12-10: "tüm mekanikler telefonda da oluyor mu?"): parmak basmadan gezemez, merceği de örter.
// Bu yüzden telefonda iki düğme: Büyüteç (parmak gezer, mercek parmağın OFSET px üstünde arar) / Çevir (küreyi çeker).
const OFSET = 90;
const KIP = { w: 132, h: 48, ara: 8 };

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

    this.dokunmaKipi = 'ara';
    this.dokunmaOfseti = OFSET;
    this.kipDugmeleriniKur(alan);

    this.add.text(alan.x + 16, alan.y + alan.h - 16, this.kipDugmeleri ? 'Parmağınla büyüteci gezdir, küreyi tutup çekerek çevir' : 'Büyüteci gezdir, küreyi tutup çekerek çevir', {
      fontFamily: YAZI, fontSize: '15px', color: '#cfc6dc', backgroundColor: '#120f1ccc', padding: { x: 10, y: 6 },
    }).setOrigin(0, 1);

    // Kürenin üstünden basılı tutup çekmek küreyi çevirir. Çevirirken büyüteç kenara konur ve arama yapmaz:
    // yoksa kusurlar dönerken kendiliğinden merceğin altından geçip bulunuyordu (Sueda: "aramış olmuyor").
    this.input.on('pointerdown', (p) => {
      if (p.wasTouch && this.kipDugmesiAltinda(p)) return;
      if (p.wasTouch && this.dokunmaKipi === 'ara') { this.mercegiOynat(this.parmakMercegi(p)); return; }
      if (this.kureUstunde(p)) {
        this.surukleniyor = true;
        this.sonX = p.x;
        this.mercegiGizle();
      }
    });
    const birak = (p) => {
      if (!this.surukleniyor) return;
      this.surukleniyor = false;
      if (p.wasTouch) return; // Çevir kipinde parmak kalkınca arama yok; Büyüteç düğmesiyle aranır
      this.mercegiOynat(p); // büyüteç bırakılan yerden aramaya yeniden başlar
    };
    this.input.on('pointermove', (p) => {
      if (p.wasTouch && this.dokunmaKipi === 'ara') { if (p.isDown) this.mercegiOynat(this.parmakMercegi(p)); return; }
      if (p.wasTouch && !this.surukleniyor) return; // Çevir kipinde parmak küre dışında: arama yok
      // Çevirme yalnızca kürenin üstünde: fare küreden çıkınca sürükleme biter (Sueda).
      if (this.surukleniyor && !this.kureUstunde(p)) birak(p);
      else if (this.surukleniyor && p.isDown) this.kureyiDondur(p.x);
      else this.mercegiOynat(p);
    });
    this.input.on('pointerup', birak);
    this.input.on('pointerupoutside', birak);
    this.input.on('gameout', () => this.mercegiGizle());
  }

  /** Parmak merceği örtmesin: mercek parmağın OFSET px üstünde. */
  parmakMercegi(p) { return { x: p.x, y: p.y - OFSET }; }

  /** Yalnız dokunmatik cihazda: çalışma alanının sol üstünde "Büyüteç / Çevir" kip düğmeleri. */
  kipDugmeleriniKur(alan) {
    this.kipDugmeleri = null;
    if (!this.sys.game.device.input.touch) return;
    const ara = { x: alan.x + 16, y: alan.y + 16, w: KIP.w, h: KIP.h };
    const cevir = { x: ara.x + KIP.w + KIP.ara, y: ara.y, w: KIP.w, h: KIP.h };
    this.kipDugmeleri = { ara, cevir };
    const g = this.add.graphics().setDepth(6);
    const yazilar = {
      ara: this.add.text(ara.x + ara.w / 2, ara.y + ara.h / 2, 'Büyüteç', { fontFamily: YAZI, fontSize: '17px' }).setOrigin(0.5).setDepth(6),
      cevir: this.add.text(cevir.x + cevir.w / 2, cevir.y + cevir.h / 2, '↻ Çevir', { fontFamily: YAZI, fontSize: '17px' }).setOrigin(0.5).setDepth(6),
    };
    const ciz = () => {
      g.clear();
      for (const k of ['ara', 'cevir']) {
        const b = this.kipDugmeleri[k];
        const secili = this.dokunmaKipi === k;
        g.fillStyle(sayiRenk(secili ? RENK.vurgu : RENK.zemin)).fillRoundedRect(b.x, b.y, b.w, b.h, 4)
          .lineStyle(2, sayiRenk(RENK.vurgu)).strokeRoundedRect(b.x, b.y, b.w, b.h, 4);
        yazilar[k].setColor(secili ? RENK.zemin : RENK.yazi);
      }
    };
    ciz();
    for (const k of ['ara', 'cevir']) {
      const b = this.kipDugmeleri[k];
      this.add.zone(b.x, b.y, b.w, b.h).setOrigin(0).setInteractive().on('pointerdown', () => {
        this.dokunmaKipi = k;
        this.mercegiGizle();
        ciz();
      });
    }
  }

  kipDugmesiAltinda(p) {
    if (!this.kipDugmeleri) return false;
    return Object.values(this.kipDugmeleri).some((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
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
