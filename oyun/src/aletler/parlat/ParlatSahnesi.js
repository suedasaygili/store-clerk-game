// Parlat (kristal tozu + bez) ekranı: ayağındaki küre bulanık; toz serpilip bezle ovulunca berraklaşır,
// mor sızıntı mühürlenir. Bu dosya şimdilik çizimi kurar; etkileşim Görev 4'te.
import Phaser from 'phaser';
import { AletEkrani } from '../../kalip/AletEkrani.js';
import { RENK, YAZI, SAYI } from '../../ayarlar.js';
import { alaniCiz, kureSanati, kusurTuvali } from '../incele/kureCiz.js';
import { gorunenKusurlar } from '../../mekanik/dondurme.js';
import { buyumusKusurlar } from '../sabitle/sabitleKurallari.js';
import { kapandiMi } from '../onar/onarKurallari.js';
import { parlatCiz, PARLAT_RENK } from './parlatCiz.js';
import { PARLAT, ortalamaBerraklik, parlatBittiMi, sonKontrolSatirlari } from './parlatKurallari.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const CUBUK = { zemin: '#2a2440', hedef: '#f6ead2', h: 28 };
const IZ_YARICAP = 14; // Onar'daki aşırı ısı izi
const yuzde = (v) => `%${Math.floor(v * 100 + 1e-9)}`;

export class ParlatSahnesi extends AletEkrani {
  constructor() {
    super({
      key: 'Parlat',
      adim: 5,
      geri: { etiket: '‹ Onar', sahne: 'Onar' },
      ileri: { etiket: 'Teslim et ›', sahne: 'Teslim' },
    });
  }

  get parlatDurumu() { return this.durum.parlat; }
  /** Parlat'ta küre kendi açısında döner; ilk açılışta Onar'daki açıyla başlar. */
  get aci() { return this.parlatDurumu.aci ?? this.durum.sabitle.aci; }
  get kusurlar() { return buyumusKusurlar(this.durum.esya.kusurlar, this.durum.hasarlar); }
  get izler() {
    return this.durum.hasarlar
      .filter((h) => typeof h === 'object' && h.tur === 'asiri-isi')
      .map((h, i) => ({ id: `iz-${i}`, boylam: h.boylam, enlem: h.enlem, r: IZ_YARICAP }));
  }

  calismaAlaniniKur(alan) {
    this.kure = this.durum.esya.kure;
    this.ileti = null;
    alaniCiz(this, alan, this.kure); // ayaklı
    this.kureResmi = kureSanati(this, alan, this.kure);
    this.parlat = parlatCiz(this, alan, this.kure);
    this.kusurKatmani = kusurTuvali(this, alan, 'parlat-kusurlar');
    this.kureyiCiz();

    this.add.text(alan.x + 16, alan.y + alan.h - 16, 'Kavanoz: tıkla, serp · Bez: basılı tut, ov', {
      fontFamily: YAZI, fontSize: '15px', color: '#cfc6dc', backgroundColor: '#120f1ccc', padding: { x: 10, y: 6 },
    }).setOrigin(0, 1).setDepth(4);
  }

  kureyiCiz() {
    const { aci } = this;
    this.kureResmi.ciz(aci);
    this.parlat.perdeyiCiz(this.parlatDurumu, aci);
    const { eriyenler } = this.durum.onar;
    const kuredekiler = this.kusurlar
      .filter((k) => k.boylam !== undefined && this.durum.bulunanlar.includes(k.id))
      .map((k) => {
        if (k.renk === 'sizinti') return { ...k, muhur: this.parlatDurumu.muhur };
        return kapandiMi(k, eriyenler, this.kure) ? { ...k, renk: 'onarildi' } : k;
      });
    this.kusurKatmani.ciz(gorunenKusurlar([...kuredekiler, ...this.izler], aci, this.kure), aci, this.kure);
  }

  /** Sayı içeren bir satır: yazı Pixelify, "%90" gibi sayı Press Start 2P (sayı kuralı). */
  karisikSatir(x, y, boyut, sayiBoyutu) {
    const parcalar = [
      this.add.text(x, y, '', { fontFamily: YAZI, fontSize: `${boyut}px` }),
      this.add.text(x, y + 3, '', { fontFamily: SAYI, fontSize: `${sayiBoyutu}px` }).setLetterSpacing(1),
      this.add.text(x, y, '', { fontFamily: YAZI, fontSize: `${boyut}px` }),
    ];
    return {
      parcalar,
      ayarla(yazi, renk) {
        const [once = '', sayi = '', sonra = ''] = yazi.split(/(%\d+)/);
        parcalar[0].setText(once);
        parcalar[1].setText(sayi).setX(parcalar[0].x + parcalar[0].width);
        parcalar[2].setText(sonra).setX(parcalar[1].x + parcalar[1].width);
        for (const p of parcalar) p.setColor(renk);
      },
    };
  }

  bilgiPaneliniKur(bolge) {
    const baslik = (y, yazi) => this.add.text(bolge.x, y, yazi, { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    let y = bolge.y;
    this.sonKontrolBasligi = baslik(y, 'SON KONTROL');
    this.kontrolSatirlari = [0, 1, 2].map((i) => this.karisikSatir(bolge.x, y + 28 + i * 28, 18, 14));

    y += 28 + 3 * 28 + 14;
    baslik(y, 'BERRAKLIK');
    this.yuzdeYazisi = this.add.text(bolge.x + bolge.w, y + 1, '', { fontFamily: SAYI, fontSize: '14px', color: PARLAT_RENK.toz })
      .setLetterSpacing(1).setOrigin(1, 0);
    y += 26;
    const cubuk = { x: bolge.x, y, w: bolge.w, h: CUBUK.h };
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.cizgi)).fillRoundedRect(cubuk.x - 3, cubuk.y - 3, cubuk.w + 6, cubuk.h + 6, 4);
    g.fillStyle(sayiRenk(CUBUK.zemin)).fillRect(cubuk.x, cubuk.y, cubuk.w, cubuk.h);
    this.cubuk = cubuk;
    this.dolgu = this.add.rectangle(cubuk.x, cubuk.y, 0, cubuk.h, sayiRenk(PARLAT_RENK.toz)).setOrigin(0);
    this.add.rectangle(cubuk.x + cubuk.w * PARLAT.hedef, cubuk.y - 6, 4, cubuk.h + 12, sayiRenk(CUBUK.hedef)).setOrigin(0.5, 0);
    y += cubuk.h + 8;
    this.add.text(cubuk.x, y, 'bulanık', { fontFamily: YAZI, fontSize: '14px', color: RENK.bekleyenYazi });
    const hedefSayi = this.add.text(cubuk.x + cubuk.w, y + 2, '%90', { fontFamily: SAYI, fontSize: '12px', color: RENK.bekleyenYazi })
      .setLetterSpacing(1).setOrigin(1, 0);
    this.add.text(hedefSayi.x - hedefSayi.width - 6, y, 'hedef:', { fontFamily: YAZI, fontSize: '14px', color: RENK.bekleyenYazi }).setOrigin(1, 0);

    y += 30;
    this.iletiYazisi = this.add.text(bolge.x, y, '', {
      fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc', wordWrap: { width: bolge.w }, lineSpacing: 4,
    });
    this.paneliGuncelle();
  }

  paneliGuncelle() {
    const p = this.parlatDurumu;
    const satirlar = sonKontrolSatirlari(p);
    satirlar.forEach((yazi, i) => {
      const renk = yazi.startsWith('✓') ? '#cfe8d8' : yazi.startsWith('…') ? RENK.sizinti : RENK.bekleyenYazi;
      this.kontrolSatirlari[i].ayarla(yazi, renk);
    });
    this.sonKontrolYazilari = [this.sonKontrolBasligi.text, ...satirlar];
    const ort = ortalamaBerraklik(p);
    this.yuzdeYazisi.setText(yuzde(ort));
    this.dolgu.width = this.cubuk.w * ort;
    const varsayilan = this.bittiMi() ? 'Küre pırıl pırıl: Teslim et'
      : 'Kavanoza tıkla, sonra küreye: toz serp';
    this.iletiYazisi.setText(this.ileti ?? varsayilan);
  }

  bittiMi() { return parlatBittiMi(this.parlatDurumu); }
}
