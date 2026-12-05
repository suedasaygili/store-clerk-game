// Sabitle (kıskaç) ekranı: küre iki çenenin arasına güvenle oturtulur.
// Bu görevde yalnızca çizim ve panel var; döndürme, ped takma ve kol çekme Görev 4'te.
import Phaser from 'phaser';
import { AletEkrani } from '../../kalip/AletEkrani.js';
import { RENK, YAZI } from '../../ayarlar.js';
import { alaniCiz, kureSanati, kusurTuvali } from '../incele/kureCiz.js';
import { gorunenKusurlar } from '../../mekanik/dondurme.js';
import { kiskacCiz } from './kiskacCiz.js';
import { guvenliMi, kolCekilebilirMi, bittiMi, YESIL } from './sabitleKurallari.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const CUBUK = { zemin: '#2a2440', yesil: '#3a7a58', isaretci: '#f6ead2', h: 28 };

export class SabitleSahnesi extends AletEkrani {
  constructor() {
    super({
      key: 'Sabitle',
      adim: 3,
      geri: { etiket: '‹ İncele', sahne: 'Incele' },
      ileri: { etiket: 'Onar ›', sahne: 'Onar' },
    });
  }

  get sabitle() { return this.durum.sabitle; }
  get kusurlar() { return this.durum.esya.kusurlar; }
  get guvenli() { return guvenliMi(this.kusurlar, this.sabitle.aci); }

  calismaAlaniniKur(alan) {
    this.kure = this.durum.esya.kure;
    this.guc = 0;

    alaniCiz(this, alan, this.kure, { ayak: false });
    this.kiskac = kiskacCiz(this, alan, this.kure);
    this.kureResmi = kureSanati(this, alan, this.kure);
    // Ayaktaki kusur (boylamı yok) kıskaçta gösterilmez: ayak yok.
    this.bulunanKusurlar = kusurTuvali(this, alan, 'sabitle-kusurlar');
    this.kureyiCiz();

    this.add.text(alan.x + 16, alan.y + alan.h - 16, 'Küreyi çevir · Pedleri tak · Kolu aşağı çek', {
      fontFamily: YAZI, fontSize: '15px', color: '#cfc6dc', backgroundColor: '#120f1ccc', padding: { x: 10, y: 6 },
    }).setOrigin(0, 1);
  }

  kureyiCiz() {
    const { aci } = this.sabitle;
    this.kureResmi.ciz(aci);
    const bulunan = this.kusurlar.filter((k) => k.boylam !== undefined && this.durum.bulunanlar.includes(k.id));
    this.bulunanKusurlar.ciz(gorunenKusurlar(bulunan, aci, this.kure), aci, this.kure);
    this.kiskac.ceneUyarisi(this.guvenli ? 'guvenli' : 'tehlike');
    this.ceneDurumu = this.guvenli ? 'guvenli' : 'tehlike';
  }

  bilgiPaneliniKur(bolge) {
    const baslik = (y, yazi) => this.add.text(bolge.x, y, yazi, { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    let y = bolge.y;
    this.hazirlikBasligi = baslik(y, 'HAZIRLIK');
    this.hazirlikSatirlari = [0, 1, 2].map((i) => this.add.text(bolge.x, y + 28 + i * 28, '', { fontFamily: YAZI, fontSize: '18px' }));

    y += 28 + 3 * 28 + 14;
    const gucBasligi = baslik(y, 'SIKMA GÜCÜ');
    y += 26;
    const cubuk = { x: bolge.x, y, w: bolge.w, h: CUBUK.h };
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.cizgi)).fillRoundedRect(cubuk.x - 3, cubuk.y - 3, cubuk.w + 6, cubuk.h + 6, 4);
    g.fillStyle(sayiRenk(CUBUK.zemin)).fillRect(cubuk.x, cubuk.y, cubuk.w, cubuk.h);
    g.fillStyle(sayiRenk(CUBUK.yesil)).fillRect(cubuk.x + cubuk.w * YESIL.alt, cubuk.y, cubuk.w * (YESIL.ust - YESIL.alt), cubuk.h);
    this.cubuk = cubuk;
    this.isaretci = this.add.rectangle(0, cubuk.y - 6, 8, cubuk.h + 12, sayiRenk(CUBUK.isaretci)).setOrigin(0.5, 0);
    y += cubuk.h + 8;
    const etiket = (x, yazi, ox) => this.add.text(x, y, yazi, { fontFamily: YAZI, fontSize: '14px', color: RENK.bekleyenYazi }).setOrigin(ox, 0);
    const bolgeler = [
      etiket(cubuk.x, 'gevşek', 0),
      etiket(cubuk.x + cubuk.w * ((YESIL.alt + YESIL.ust) / 2), 'doğru', 0.5),
      etiket(cubuk.x + cubuk.w, 'fazla', 1),
    ];
    this.gucYazilari = [gucBasligi.text, ...bolgeler.map((b) => b.text)];

    y += 30;
    this.iletiYazisi = this.add.text(bolge.x, y, '', {
      fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc', wordWrap: { width: bolge.w }, lineSpacing: 4,
    });
    this.paneliGuncelle();
  }

  paneliGuncelle() {
    const { pedler, sikildi } = this.sabitle;
    const maddeler = [
      [this.guvenli, 'Kusurlar çenelerden uzakta'],
      [pedler, 'Yumuşak pedler takılı'],
      [sikildi, 'Küre sıkıldı'],
    ];
    maddeler.forEach(([tamam, yazi], i) => {
      this.hazirlikSatirlari[i].setText(`${tamam ? '✓' : '?'} ${yazi}`).setColor(tamam ? RENK.yazi : RENK.bulunmamis);
    });
    this.hazirlikYazilari = [this.hazirlikBasligi.text, ...this.hazirlikSatirlari.map((s) => s.text)];

    this.isaretci.setX(this.cubuk.x + this.cubuk.w * this.guc);
    // Ceza yok, yönlendirme var: kol kilitliyse ileti nedenini söyler.
    const { neden } = kolCekilebilirMi({ guvenli: this.guvenli, pedler, sikildi });
    this.ileti = neden ?? 'Kolu aşağı çek: yeşil alanda bırak';
    this.iletiYazisi.setText(this.ileti);
  }

  bittiMi() { return bittiMi({ guvenli: this.guvenli, ...this.sabitle }); }
}
