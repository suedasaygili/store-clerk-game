// Sabitle (kıskaç) ekranı: küre iki çenenin arasına güvenle oturtulur.
// Sıra: küreyi çevir (çatlaklar çenelerden uzak) → keçe pedleri tak → kolu aşağı çekip yeşil alanda bırak.
import Phaser from 'phaser';
import { AletEkrani } from '../../kalip/AletEkrani.js';
import { RENK, YAZI, ALAN } from '../../ayarlar.js';
import { sabitleGuncelle, hasarEkle } from '../../durum/oyunDurumu.js';
import { alanIcindeMi } from '../incele/inceleKurallari.js';
import { alaniCiz, kureSanati, kusurTuvali } from '../incele/kureCiz.js';
import { gorunenKusurlar, surukle, kureUstundeMi } from '../../mekanik/dondurme.js';
import { kiskacCiz } from './kiskacCiz.js';
import { guvenliMi, kolCekilebilirMi, bittiMi, kolGucu, sikmaSonucu, buyumusKusurlar, YESIL } from './sabitleKurallari.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const KAYMA = 40; // gevşek bırakınca küre bu kadar derece kayar
const kutuIcinde = (p, k) => p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h;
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
  get aci() { return this.sabitle.aci; }
  // Fazla sıkmanın izi kalıcı: büyük çatlak her hasarla uzar (Sueda: "kalıcı büyüme kalsın").
  get kusurlar() { return buyumusKusurlar(this.durum.esya.kusurlar, this.durum.hasarlar); }
  get guvenli() { return guvenliMi(this.kusurlar, this.sabitle.aci); }

  calismaAlaniniKur(alan) {
    this.kure = this.durum.esya.kure;
    // Sıkılmışsa kol yeşil alanın ortasında durur (ekrana geri dönünce de).
    this.guc = this.sabitle.sikildi ? (YESIL.alt + YESIL.ust) / 2 : 0;
    this.surukleniyor = false;
    this.kolTutuluyor = false;
    this.ileti = null;

    alaniCiz(this, alan, this.kure, { ayak: false });
    this.kiskac = kiskacCiz(this, alan, this.kure);
    this.kureResmi = kureSanati(this, alan, this.kure);
    // Ayaktaki kusur (boylamı yok) kıskaçta gösterilmez: ayak yok.
    this.bulunanKusurlar = kusurTuvali(this, alan, 'sabitle-kusurlar');
    this.kureyiCiz();
    this.kiskac.pedleriGoster(this.sabitle.pedler);
    this.kiskac.kol.ciz(this.guc);

    this.add.text(alan.x + 16, alan.y + alan.h - 16, 'Küreyi çevir · Pedleri tak · Kolu aşağı çek', {
      fontFamily: YAZI, fontSize: '15px', color: '#cfc6dc', backgroundColor: '#120f1ccc', padding: { x: 10, y: 6 },
    }).setOrigin(0, 1);

    this.input.on('pointerdown', (p) => {
      if (kutuIcinde(p, this.kiskac.pedKutusu)) this.pedleriTak();
      else if (kutuIcinde(p, this.kiskac.kol.kutu)) this.koluTut(p);
      else if (this.kureUstunde(p) && !this.sabitle.sikildi) {
        this.surukleniyor = true;
        this.sonX = p.x;
      }
    });
    this.input.on('pointermove', (p) => {
      if (this.surukleniyor) {
        // İncele ile aynı: çevirme yalnızca kürenin üstünde, küreden çıkınca biter.
        if (!this.kureUstunde(p) || !p.isDown) this.surukleniyor = false;
        else this.kureyiDondur(p.x);
      } else if (this.kolTutuluyor) {
        // Fare çalışma alanından çıkarsa kol bırakılmış sayılır (takılı kalmasın).
        if (!alanIcindeMi(p, ALAN)) this.koluBirak();
        else this.koluOynat(p.y);
      }
    });
    const birak = () => {
      this.surukleniyor = false;
      if (this.kolTutuluyor) this.koluBirak();
    };
    this.input.on('pointerup', birak);
    this.input.on('pointerupoutside', birak);
  }

  kureUstunde(p) { return kureUstundeMi({ x: p.x - ALAN.x, y: p.y - ALAN.y }, this.kure); }

  sabitleyiYaz(degisiklik) { this.registry.set('durum', sabitleGuncelle(this.durum, degisiklik)); }

  kureyiDondur(x) {
    this.sabitleyiYaz({ aci: surukle(this.sabitle.aci, x - this.sonX) });
    this.sonX = x;
    this.ileti = null;
    this.yenile();
  }

  pedleriTak() {
    if (this.sabitle.pedler) return;
    this.sabitleyiYaz({ pedler: true });
    this.kiskac.pedleriGoster(true);
    this.ileti = null;
    this.yenile();
  }

  koluTut(p) {
    const { olur, neden } = kolCekilebilirMi({ guvenli: this.guvenli, ...this.sabitle });
    if (!olur) {
      this.ileti = neden; // ceza yok: kilitli, nedenini söyle
      this.paneliGuncelle();
      return;
    }
    this.kolTutuluyor = true;
    this.kolBasY = p.y;
  }

  koluOynat(y) {
    this.guc = kolGucu(y - this.kolBasY);
    this.kiskac.kol.ciz(this.guc);
    this.paneliGuncelle();
  }

  koluBirak() {
    this.kolTutuluyor = false;
    if (this.guc === 0) return; // çekmeden bıraktı: hiçbir şey olmadı
    const sonuc = sikmaSonucu(this.guc);
    if (sonuc === 'dogru') {
      this.sabitleyiYaz({ sikildi: true });
      this.ileti = 'Sağlam tutuyor';
    } else if (sonuc === 'gevsek') {
      this.sabitleyiYaz({ aci: (this.sabitle.aci + KAYMA) % 360 });
      this.guc = 0;
      this.ileti = 'Gevşek: küre kaydı';
    } else {
      this.registry.set('durum', hasarEkle(this.durum, 'catlak-buyudu'));
      this.guc = 0;
      this.ileti = 'Fazla sıktın: çatlak büyüdü';
    }
    this.kiskac.kol.ciz(this.guc);
    this.yenile();
  }

  /** Durum değişince: küre, uyarılar, panel, İleri düğmesi. */
  yenile() {
    this.kureyiCiz();
    this.paneliGuncelle();
    this.ileriyiGuncelle();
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
    // Ceza yok, yönlendirme var: son olayın iletisi yoksa sıradaki adımı söyler.
    if (!this.ileti) {
      const { neden } = kolCekilebilirMi({ guvenli: this.guvenli, pedler, sikildi });
      this.ileti = neden ?? 'Kolu aşağı çek: yeşil alanda bırak';
    }
    if (sikildi && this.ileti === 'Küre zaten sıkıldı') this.ileti = 'Sağlam tutuyor';
    this.iletiYazisi.setText(this.ileti);
  }

  bittiMi() { return bittiMi({ guvenli: this.guvenli, ...this.sabitle }); }
}
