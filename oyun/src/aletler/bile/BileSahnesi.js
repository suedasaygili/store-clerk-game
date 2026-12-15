// Bile ekranı (Büyülü hançer): hançere tıkla (al), taşın üstünde basılı tutup sağa sola sürt.
// Açı farenin taştan yüksekliğinden: 15–30° biler; yatık ilerletmez (ileti), dik kalıcı çentik açar.
import Phaser from 'phaser';
import { sesCal } from '../../ses/sesMotoru.js';
import { AletEkrani } from '../../kalip/AletEkrani.js';
import { RENK, YAZI, SAYI, ALAN } from '../../ayarlar.js';
import { bileGuncelle, hasarEkle } from '../../durum/oyunDurumu.js';
import { alanIcindeMi } from '../incele/inceleKurallari.js';
import { PIKSEL } from '../incele/kureCiz.js';
import { BILE, aciHesapla, surt, bileBittiMi } from './bileKurallari.js';
import { bileCiz } from './bileCiz.js';
import { YENI_CIZIMLER } from '../../yeniEsyalar/cizimler.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const CUBUK = { zemin: '#2a2440', bant: '#3f8a5a', dik: '#8a3a3a', isaret: '#e0a83a', h: 28 };
const kutuIcinde = (p, k) => p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h;
const YUKARI = 220; // taşın ne kadar üstüne kadar sürtme alanı (px; 55° üstü zaten kırpılır)

export class BileSahnesi extends AletEkrani {
  constructor() {
    super({ key: 'Bile', adim: 2, geri: 'akis', ileri: 'akis' });
  }

  get bile() { return this.durum.bile; }
  get centik() { return this.durum.hasarlar.filter((h) => h.tur === 'centik').length; }
  get hancerKutusu() { return { x: this.dinlenme.x - this.boy, y: this.dinlenme.y - 40, w: this.boy, h: 56 }; }
  /** Eşyanın kendi yazıları (yeni eşyalar `esya.bile.metin`'de verir; yoksa hançerinkiler). */
  get metin() {
    return { ipucu: 'Hançeri al, taşın üstünde sürt. Ne kadar yukarıda tutarsan o kadar dik.', al: 'Hançeri al', bitti: 'Uç yine sivri! Hazır tepsisine koyabilirsin.', ...this.durum.esya.bile?.metin };
  }

  calismaAlaniniKur(alan) {
    this.iletiYazisi = null; // panel sonra kurulur (yeniden girişte eski yazılara dokunma)
    this.cizim = bileCiz(this, alan, 'bile', YENI_CIZIMLER[this.durum.esya.cizim]?.bile); // eşyanın kendi bıçağı varsa o
    this.boy = this.cizim.boy; // bıçağın ekrandaki boyu (px)
    this.dinlenme = { x: alan.x + 560, y: alan.y + 150 }; // hançer keçede yatıyor (uç noktası)
    this.cizim.hancer.setPosition(this.dinlenme.x, this.dinlenme.y);
    this.eldeki = 'bos';
    this.basili = false;
    this.aci = 0;
    this.ileti = null;
    this.yenile();

    this.add.text(alan.x + 16, alan.y + alan.h - 16, this.metin.ipucu, {
      fontFamily: YAZI, fontSize: '15px', color: '#cfc6dc', backgroundColor: '#120f1ccc', padding: { x: 10, y: 6 },
    }).setOrigin(0, 1).setDepth(4);

    this.input.on('pointerdown', (p) => this.bas(p));
    this.input.on('pointermove', (p) => this.hareket(p));
    this.input.on('pointerup', () => this.birak());
    this.input.on('pointerupoutside', () => this.birak());
    this.input.on('gameout', () => this.birak());
  }

  /** Nokta taşın sürtme alanında mı (taşın yatay sınırları içinde, üstünden YUKARI px'e kadar). */
  tasUstunde(p) {
    const [x0, x1] = this.cizim.tasX;
    const { tasUst } = this.cizim;
    return p.x >= x0 && p.x <= x1 && p.y >= tasUst - YUKARI && p.y <= tasUst + 52;
  }

  bas(p) {
    if (!alanIcindeMi(p, ALAN)) return;
    if (this.eldeki !== 'hancer') {
      if (kutuIcinde(p, this.hancerKutusu)) {
        this.eldeki = 'hancer';
        this.ileti = null;
        this.hareket(p);
      }
      return this.yenile();
    }
    if (this.tasUstunde(p)) {
      this.basili = true;
      this.son = p.x;
      this.hareket(p);
      return;
    }
    // Taşın dışına tıklamak: hançer oraya bırakılır
    this.eldeki = 'bos';
    this.dinlenme = { x: Math.max(ALAN.x + this.boy, p.x), y: p.y };
    this.cizim.hancer.setPosition(this.dinlenme.x, this.dinlenme.y).setAngle(0);
    this.ileti = null;
    this.yenile();
  }

  hareket(p) {
    if (this.eldeki !== 'hancer') return;
    if (this.basili && !alanIcindeMi(p, ALAN)) return this.birak();
    const { tasUst, tasX: [x0, x1] } = this.cizim;
    if (this.tasUstunde(p) || this.basili) {
      this.aci = aciHesapla(tasUst - p.y);
      const uc = Math.min(x1, Math.max(x0 + this.boy * 0.75, p.x + this.boy / 2)); // fare ağzın ortasında
      this.cizim.hancer.setPosition(uc, this.basili ? tasUst : tasUst - 16).setAngle(this.aci); // köken uçta: saat yönü sapı kaldırır
      if (this.basili) {
        const dx = p.x >= x0 && p.x <= x1 ? p.x - this.son : 0;
        this.son = p.x;
        if (dx !== 0) {
          sesCal('bileme'); // taşta çelik sürtünmesi (aralıklı çalar)
          const { bile, hasar, ileti } = surt(this.bile, dx, this.aci);
          let d = bileGuncelle(this.durum, bile);
          if (hasar) d = hasarEkle(d, hasar);
          this.registry.set('durum', d);
          if (ileti || hasar) this.ileti = ileti;
          else if (this.ileti === 'Fazla yatık, ağız taşa değmiyor') this.ileti = null;
        }
      }
    } else {
      this.cizim.hancer.setPosition(p.x + this.boy / 2, p.y + 16).setAngle(0);
    }
    this.yenile();
  }

  birak() {
    if (!this.basili) return;
    this.basili = false;
    this.yenile();
  }

  yenile() {
    this.cizim.ciz({ bilenen: this.bile.bilenen, centik: this.centik });
    this.ileriyiGuncelle();
    this.paneliGuncelle();
  }

  bilgiPaneliniKur(bolge) {
    let y = bolge.y;
    this.add.text(bolge.x, y, 'AÇI', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    this.aciYazisi = this.add.text(bolge.x + bolge.w, y + 1, '', { fontFamily: SAYI, fontSize: '14px', color: CUBUK.isaret })
      .setLetterSpacing(1).setOrigin(1, 0);
    y += 26;
    const cubuk = { x: bolge.x, y, w: bolge.w, h: CUBUK.h };
    const oran = (a) => a / BILE.enDik;
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.cizgi)).fillRoundedRect(cubuk.x - 3, cubuk.y - 3, cubuk.w + 6, cubuk.h + 6, 4);
    g.fillStyle(sayiRenk(CUBUK.zemin)).fillRect(cubuk.x, cubuk.y, cubuk.w, cubuk.h);
    const { alt, ust } = BILE.bant;
    g.fillStyle(sayiRenk(CUBUK.bant)).fillRect(cubuk.x + cubuk.w * oran(alt), cubuk.y, cubuk.w * oran(ust - alt), cubuk.h);
    g.fillStyle(sayiRenk(CUBUK.dik)).fillRect(cubuk.x + cubuk.w * oran(ust), cubuk.y, cubuk.w * (1 - oran(ust)), cubuk.h);
    this.cubuk = cubuk;
    this.isaret = this.add.rectangle(cubuk.x, cubuk.y - 4, 6, cubuk.h + 8, sayiRenk(CUBUK.isaret)).setOrigin(0.5, 0);
    y += cubuk.h + 6;
    const etiket = (x, yazi, orijin) => this.add.text(x, y, yazi, { fontFamily: YAZI, fontSize: '13px', color: RENK.bekleyenYazi }).setOrigin(orijin, 0);
    etiket(cubuk.x, 'yatık', 0);
    etiket(cubuk.x + cubuk.w * oran((alt + ust) / 2), 'doğru', 0.5);
    etiket(cubuk.x + cubuk.w, 'dik', 1);
    y += 34;
    // "Bilenen bölüm: 3/6": yazı (Pixelify) + sayı (Press Start 2P)
    this.add.text(bolge.x, y, 'Bilenen bölüm:', { fontFamily: YAZI, fontSize: '17px', color: RENK.yazi });
    this.bolumYazisi = this.add.text(bolge.x + bolge.w, y + 2, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu }).setLetterSpacing(1).setOrigin(1, 0);
    y += 34;
    this.iletiYazisi = this.add.text(bolge.x, y, '', {
      fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc', wordWrap: { width: bolge.w }, lineSpacing: 4,
    });
    this.paneliGuncelle();
  }

  paneliGuncelle() {
    if (!this.iletiYazisi) return;
    this.aciYazisi.setText(`${Math.round(this.aci)}°`);
    this.isaret.x = this.cubuk.x + this.cubuk.w * (this.aci / BILE.enDik);
    this.bolumYazisi.setText(`${this.bile.bilenen}/${BILE.bolum}`);
    const varsayilan = this.bittiMi() ? this.metin.bitti
      : this.eldeki !== 'hancer' ? this.metin.al
      : this.basili ? 'Sürtmeye devam, açıyı yeşilde tut'
      : 'Taşın üstünde basılı tutup sağa sola sürt';
    this.iletiYazisi.setText(this.ileti ?? varsayilan);
  }

  bittiMi() { return Boolean(this.durum?.bile) && !this.basili && bileBittiMi(this.bile); }
}
