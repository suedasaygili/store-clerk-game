// Onar (büyülü alev) ekranı: kıskaçtaki kürenin çatlakları alevle eritilip kapatılır.
// Görev 4: çizim (kıskaç, küre, üfleç, alev, maşa, tepsi, panel). Etkileşim Görev 5'te.
import Phaser from 'phaser';
import { AletEkrani } from '../../kalip/AletEkrani.js';
import { RENK, YAZI, ALAN } from '../../ayarlar.js';
import { alanIcindeMi } from '../incele/inceleKurallari.js';
import { alaniCiz, kureSanati, kusurTuvali } from '../incele/kureCiz.js';
import { gorunenKusurlar, kusurKonumu } from '../../mekanik/dondurme.js';
import { kiskacCiz } from '../sabitle/kiskacCiz.js';
import { guvenliMi, buyumusKusurlar, YESIL } from '../sabitle/sabitleKurallari.js';
import { onarCiz } from './onarCiz.js';
import { ISI, isiBolgesi, onarBittiMi, ilerlemeSatirlari, catlakParcalari } from './onarKurallari.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const CUBUK = { soguk: '#2f4f7a', erime: '#c8782a', asiri: '#8a2a2a', zemin: '#2a2440', isaretci: '#f6ead2', h: 28 };
const IZ_YARICAP = 14; // aşırı ısıyla açılan küçük çatlak

export class OnarSahnesi extends AletEkrani {
  constructor() {
    super({
      key: 'Onar',
      adim: 4,
      geri: { etiket: '‹ Sabitle', sahne: 'Sabitle' },
      ileri: { etiket: 'Parlat ›', sahne: 'Parlat' },
    });
  }

  get sabitle() { return this.durum.sabitle; }
  get onarDurumu() { return this.durum.onar; }
  // Sabitle'de fazla sıkmanın izi burada da görünür ve işi uzatır.
  get kusurlar() { return buyumusKusurlar(this.durum.esya.kusurlar, this.durum.hasarlar); }
  get guvenli() { return guvenliMi(this.kusurlar, this.sabitle.aci); }
  /** Aşırı ısının bıraktığı kalıcı küçük çatlaklar, kusur gibi çizilir. */
  get izler() {
    return this.durum.hasarlar
      .filter((h) => typeof h === 'object' && h.tur === 'asiri-isi')
      .map((h, i) => ({ id: `iz-${i}`, boylam: h.boylam, enlem: h.enlem, r: IZ_YARICAP }));
  }

  calismaAlaniniKur(alan) {
    this.kure = this.durum.esya.kure;
    this.isi = 0; // ısı saklanmaz: ekran her açılışta soğuk başlar
    this.ileti = null;

    alaniCiz(this, alan, this.kure, { ayak: false });
    this.kiskac = kiskacCiz(this, alan, this.kure);
    this.kureResmi = kureSanati(this, alan, this.kure);
    this.kusurKatmani = kusurTuvali(this, alan, 'onar-kusurlar');
    this.onar = onarCiz(this, alan);
    this.kiskac.pedleriGoster(this.sabitle.pedler);
    this.kiskac.kol.ciz(this.sabitle.sikildi ? (YESIL.alt + YESIL.ust) / 2 : 0);
    this.gevsetDugmesiniKur(alan);
    this.kureyiCiz();

    this.add.text(alan.x + 16, alan.y + alan.h - 16, 'Alevi gezdir · Tepsiye tıkla, sonra boşluğa: parça tak', {
      fontFamily: YAZI, fontSize: '15px', color: '#cfc6dc', backgroundColor: '#120f1ccc', padding: { x: 10, y: 6 },
    }).setOrigin(0, 1).setDepth(4);

    this.input.on('pointermove', (p) => this.alevGuncelle(p));
    this.input.on('gameout', () => this.onar.alev.goster(null));
  }

  gevsetDugmesiniKur(alan) {
    const kutu = { x: alan.x + alan.w - 16 - 180, y: alan.y + 16, w: 180, h: 48 };
    const g = this.add.graphics().setDepth(4);
    const yazi = this.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, '', { fontFamily: YAZI, fontSize: '17px' })
      .setOrigin(0.5).setDepth(4);
    const alanZ = this.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true });
    this.gevsetDugmesi = { kutu, g, yazi, alan: alanZ };
    this.gevsetDugmesiniCiz();
  }

  gevsetDugmesiniCiz() {
    const { kutu, g, yazi } = this.gevsetDugmesi;
    const sikili = this.sabitle.sikildi;
    g.clear().fillStyle(sayiRenk(RENK.zemin)).fillRoundedRect(kutu.x, kutu.y, kutu.w, kutu.h, 4)
      .lineStyle(3, sayiRenk(sikili ? RENK.vurgu : RENK.cizgi)).strokeRoundedRect(kutu.x, kutu.y, kutu.w, kutu.h, 4);
    yazi.setText(sikili ? 'Kıskacı gevşet' : 'Kıskaç gevşek').setColor(sikili ? RENK.yazi : RENK.bekleyenYazi);
  }

  alevGuncelle(p) {
    if (!alanIcindeMi(p, ALAN)) {
      this.onar.alev.goster(null);
      return;
    }
    this.onar.alev.goster({ x: p.x, y: p.y }, isiBolgesi(this.isi));
  }

  kureyiCiz() {
    const { aci } = this.sabitle;
    this.kureResmi.ciz(aci);
    const kuredekiler = this.kusurlar.filter((k) => k.boylam !== undefined && this.durum.bulunanlar.includes(k.id));
    this.kusurKatmani.ciz(gorunenKusurlar([...kuredekiler, ...this.izler], aci, this.kure), aci, this.kure);
    this.kiskac.ceneUyarisi(this.guvenli ? 'guvenli' : 'tehlike');
    // Eriyen parçalar: yalnızca önde olanlar, kaynamış cam ışıltısı
    const { eriyenler } = this.onarDurumu;
    const noktalar = this.kusurlar.flatMap((k) => {
      const parcalar = catlakParcalari(k, this.kure);
      return (eriyenler[k.id] ?? []).map((i) => kusurKonumu(parcalar[i], aci, this.kure)).filter((n) => n.gorunur);
    });
    this.onar.eriyenleriCiz(noktalar);
  }

  bilgiPaneliniKur(bolge) {
    const baslik = (y, yazi) => this.add.text(bolge.x, y, yazi, { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    let y = bolge.y;
    this.ilerlemeBasligi = baslik(y, 'İLERLEME');
    this.ilerlemeSatirlariYazi = [0, 1, 2].map((i) => this.add.text(bolge.x, y + 28 + i * 28, '', { fontFamily: YAZI, fontSize: '18px' }));

    y += 28 + 3 * 28 + 14;
    const isiBasligi = baslik(y, 'ISI');
    y += 26;
    const cubuk = { x: bolge.x, y, w: bolge.w, h: CUBUK.h };
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.cizgi)).fillRoundedRect(cubuk.x - 3, cubuk.y - 3, cubuk.w + 6, cubuk.h + 6, 4);
    g.fillStyle(sayiRenk(CUBUK.soguk)).fillRect(cubuk.x, cubuk.y, cubuk.w * ISI.erime, cubuk.h);
    g.fillStyle(sayiRenk(CUBUK.erime)).fillRect(cubuk.x + cubuk.w * ISI.erime, cubuk.y, cubuk.w * (ISI.asiri - ISI.erime), cubuk.h);
    g.fillStyle(sayiRenk(CUBUK.asiri)).fillRect(cubuk.x + cubuk.w * ISI.asiri, cubuk.y, cubuk.w * (1 - ISI.asiri), cubuk.h);
    this.cubuk = cubuk;
    this.isaretci = this.add.rectangle(0, cubuk.y - 6, 8, cubuk.h + 12, sayiRenk(CUBUK.isaretci)).setOrigin(0.5, 0);
    y += cubuk.h + 8;
    const etiket = (x, yazi, ox) => this.add.text(x, y, yazi, { fontFamily: YAZI, fontSize: '14px', color: RENK.bekleyenYazi }).setOrigin(ox, 0);
    const bolgeler = [
      etiket(cubuk.x, 'soğuk', 0),
      etiket(cubuk.x + cubuk.w * ((ISI.erime + ISI.asiri) / 2), 'erime', 0.5),
      etiket(cubuk.x + cubuk.w, 'aşırı ısı', 1),
    ];
    this.isiYazilari = [isiBasligi.text, ...bolgeler.map((b) => b.text)];

    y += 30;
    this.iletiYazisi = this.add.text(bolge.x, y, '', {
      fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc', wordWrap: { width: bolge.w }, lineSpacing: 4,
    });
    this.paneliGuncelle();
  }

  paneliGuncelle() {
    const satirlar = ilerlemeSatirlari({
      kusurlar: this.kusurlar, eriyenler: this.onarDurumu.eriyenler, parcaTakili: this.onarDurumu.parcaTakili, kure: this.kure,
    });
    satirlar.forEach((yazi, i) => {
      const renk = yazi.startsWith('✓') ? '#ffb86b' : yazi.startsWith('…') ? RENK.yazi : RENK.bekleyenYazi;
      this.ilerlemeSatirlariYazi[i].setText(yazi).setColor(renk);
    });
    this.ilerlemeYazilari = [this.ilerlemeBasligi.text, ...satirlar];
    this.isaretci.setX(this.cubuk.x + this.cubuk.w * this.isi);
    const varsayilan = this.sabitle.sikildi ? 'Alevi çatlağın üstünde gezdir' : 'Küreyi çevir, sonra kolu yeşil alanda bırak';
    this.iletiYazisi.setText(this.ileti ?? varsayilan);
  }

  bittiMi() {
    return onarBittiMi({ kusurlar: this.kusurlar, eriyenler: this.onarDurumu.eriyenler, kure: this.kure });
  }
}
