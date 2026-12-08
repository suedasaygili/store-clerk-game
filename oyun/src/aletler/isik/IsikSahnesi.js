// Işık ekranı (Büyülü fener, Mırnav): ağı al, uçuşan ateşböceğine tıkla (ağa girer), fenere tıkla (fenere bırakılır).
// Sueda kartta "Ateşböceği yakala" seçti. Ağ tek böcek alır. Ceza yok, kalıcı iz yok.
import Phaser from 'phaser';
import { AletEkrani } from '../../kalip/AletEkrani.js';
import { RENK, YAZI, SAYI, ALAN } from '../../ayarlar.js';
import { isikGuncelle } from '../../durum/oyunDurumu.js';
import { alanIcindeMi } from '../incele/inceleKurallari.js';
import { FENER, bocekKonumu, serbestBocekler, yakalanacakBocek, bocekYakala, feneriBirak, isikBittiMi } from './isikKurallari.js';
import { isikCiz, ISIK_RENK } from './isikCiz.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const CUBUK = { zemin: '#2a2440', h: 28 };
const kutuIcinde = (p, k) => p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h;
const alanda = (p) => ({ x: p.x - ALAN.x, y: p.y - ALAN.y });

export class IsikSahnesi extends AletEkrani {
  constructor() {
    super({ key: 'Isik', adim: 2, geri: 'akis', ileri: 'akis' });
  }

  get isik() { return this.durum.isik; }
  get agKutusu() { return this.cizim.agKutusu; }
  get fenerKutusu() { return this.cizim.fenerKutusu; }
  get fenerIsikPikseli() { return this.cizim.isikPikseli; }
  get bocekSayisi() { return serbestBocekler(this.isik).length; }
  /** i. böceğin şu anki yeri (oyun koordinatı). */
  bocekNoktasi(i) { const p = bocekKonumu(i, this.zaman); return { x: ALAN.x + p.x, y: ALAN.y + p.y }; }

  calismaAlaniniKur(alan) {
    this.iletiYazisi = null;
    // Yarıda çıkılırsa ağdaki böcek kaçar (ağ tezgâhta kalır)
    if (this.isik.agda !== null) this.registry.set('durum', isikGuncelle(this.durum, { agda: null }));
    this.zaman = 0;
    this.eldeki = 'bos';
    this.ileti = null;
    this.fare = null;
    this.cizim = isikCiz(this, alan);
    this.cizim.feneriCiz(this.isik.fenerde.length);
    this.bocekleriYerlestir();

    this.add.text(alan.x + 16, alan.y + alan.h - 16, 'Ağı al · Uçan böceğe tıkla · Fenere tıkla: böceği bırak', {
      fontFamily: YAZI, fontSize: '15px', color: '#cfc6dc', backgroundColor: '#120f1ccc', padding: { x: 10, y: 6 },
    }).setOrigin(0, 1).setDepth(4);

    this.input.on('pointerdown', (p) => this.bas(p));
    this.input.on('pointermove', (p) => { this.fare = alanIcindeMi(p, ALAN) ? { x: p.x, y: p.y } : null; this.eliGoster(); });
    this.input.on('gameout', () => { this.fare = null; this.eliGoster(); });
  }

  update(_t, dt) {
    if (!this.cizim) return;
    this.zaman += dt / 1000;
    this.bocekleriYerlestir();
  }

  bocekleriYerlestir() {
    const serbest = serbestBocekler(this.isik);
    this.cizim.bocekleriCiz([...Array(FENER.bocekSayisi).keys()].map((i) => (serbest.includes(i) ? this.bocekNoktasi(i) : null)));
  }

  eliGoster() { this.cizim.eldekiniGoster(this.eldeki, this.fare, this.isik.agda !== null); }

  bas(p) {
    if (!alanIcindeMi(p, ALAN)) return;
    this.fare = { x: p.x, y: p.y };
    if (kutuIcinde(p, this.agKutusu) && !(this.eldeki === 'ag' && kutuIcinde(p, this.fenerKutusu))) {
      if (this.eldeki === 'bos') return this.eldekiDegistir('ag');
      if (this.isik.agda === null) return this.eldekiDegistir('bos');
      return this.iletiVer('Önce böceği fenere bırak');
    }
    if (this.eldeki === 'bos') return this.iletiVer('Önce ağı al');
    if (kutuIcinde(p, this.fenerKutusu) && this.isik.agda !== null) return this.guncelle(feneriBirak(this.isik));
    const i = yakalanacakBocek(this.isik, alanda(p), this.zaman);
    if (i !== null) return this.guncelle(bocekYakala(this.isik, i));
    return this.iletiVer(this.isik.agda !== null ? 'Böcek ağda: fenere tıkla, bırak' : 'Iskaladın: böceğin üstüne tıkla');
  }

  guncelle(yeni) {
    this.ileti = null;
    this.registry.set('durum', isikGuncelle(this.durum, yeni));
    this.cizim.feneriCiz(yeni.fenerde.length);
    this.bocekleriYerlestir();
    this.eliGoster();
    this.ileriyiGuncelle();
    this.paneliGuncelle();
  }

  iletiVer(s) { this.ileti = s; this.paneliGuncelle(); }

  eldekiDegistir(tur) {
    this.eldeki = tur;
    this.ileti = null;
    this.eliGoster();
    this.paneliGuncelle();
  }

  bilgiPaneliniKur(bolge) {
    let y = bolge.y;
    this.add.text(bolge.x, y, 'IŞIK', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    this.sayiYazisi = this.add.text(bolge.x + bolge.w, y + 1, '', { fontFamily: SAYI, fontSize: '14px', color: ISIK_RENK.bocek })
      .setLetterSpacing(1).setOrigin(1, 0);
    y += 30;
    const cubuk = { x: bolge.x, y, w: bolge.w, h: CUBUK.h };
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.cizgi)).fillRoundedRect(cubuk.x - 3, cubuk.y - 3, cubuk.w + 6, cubuk.h + 6, 4);
    g.fillStyle(sayiRenk(CUBUK.zemin)).fillRect(cubuk.x, cubuk.y, cubuk.w, cubuk.h);
    this.cubuk = cubuk;
    this.dolgu = this.add.rectangle(cubuk.x, cubuk.y, 0, cubuk.h, sayiRenk(ISIK_RENK.bocek)).setOrigin(0);
    y += cubuk.h + 22;
    this.iletiYazisi = this.add.text(bolge.x, y, '', {
      fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc', wordWrap: { width: bolge.w }, lineSpacing: 4,
    });
    this.paneliGuncelle();
  }

  paneliGuncelle() {
    if (!this.iletiYazisi) return;
    const n = this.isik.fenerde.length;
    this.sayiYazisi.setText(`${n}/${FENER.bocekSayisi}`);
    this.dolgu.width = (this.cubuk.w * n) / FENER.bocekSayisi;
    const varsayilan = this.bittiMi() ? (this.durum.esya.bittiSozu ?? 'Fener doldu')
      : this.eldeki === 'ag' ? (this.isik.agda !== null ? 'Böcek ağda: fenere tıkla, bırak' : 'Uçan bir böceğe tıkla · Ağın yerine tıkla: bırak')
      : 'Ağa tıkla (al), sonra uçan ateşböceklerini yakala';
    this.iletiYazisi.setText(this.bittiMi() ? varsayilan : (this.ileti ?? varsayilan));
  }

  bittiMi() { return isikBittiMi(this.isik ?? { fenerde: [] }); }
}
