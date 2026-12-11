// Ayak (tutkal kalemi) ekranı: ayak 3 kat büyütülmüş; kalemle, fare basılıyken kılcal çatlağın üstünden geçilir.
// Sueda: taşınca iz kalmaz, ince işçilik değil. Keçeye tıklamak kalemi tıklanan yere bırakır.
import Phaser from 'phaser';
import { AletEkrani } from '../../kalip/AletEkrani.js';
import { RENK, YAZI, SAYI, ALAN } from '../../ayarlar.js';
import { ayakGuncelle } from '../../durum/oyunDurumu.js';
import { hazirla } from '../../tezgah/dukkan.js';
import { alanIcindeMi } from '../incele/inceleKurallari.js';
import { ayakCiz, AYAK_RENK } from './ayakCiz.js';
import { ayakParcalari, tutkalSur, ayakIlerleme, ayakBittiMi } from './ayakKurallari.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const CUBUK = { zemin: '#2a2440', h: 28 };
const KENAR_PAYI = 20; // px: ayağın hemen dışına basmak da kalemi kullanır
const kutuIcinde = (p, k, pay = 0) => p.x >= k.x - pay && p.x <= k.x + k.w + pay && p.y >= k.y - pay && p.y <= k.y + k.h + pay;
const alanda = (p) => ({ x: p.x - ALAN.x, y: p.y - ALAN.y });
const yuzde = (v) => `%${Math.floor(v * 100 + 1e-9)}`;

export class AyakSahnesi extends AletEkrani {
  constructor() {
    super({
      key: 'Ayak',
      adim: 6,
      geri: { etiket: '‹ Parlat', sahne: 'Parlat' },
      ileri: { etiket: 'Hazır tepsisine ›', sahne: 'Tezgah', oncesinde: (s) => s.registry.set('durum', hazirla(s.durum)) },
    });
  }

  get dolanlar() { return this.durum.ayak.dolanlar; }

  calismaAlaniniKur(alan) {
    const { kure, kusurlar } = this.durum.esya;
    const kusur = kusurlar.find((k) => k.boylam === undefined); // ayaktaki kılcal çatlak
    this.parcalar = ayakParcalari(kusur, kure);
    this.ileti = null;
    this.eldeki = 'bos';
    this.suruyor = false;
    this.onceki = null;
    this.ayak = ayakCiz(this, alan, kure, kusur);
    this.ayak.dolanlariCiz(this.parcalar, this.dolanlar);

    this.add.text(alan.x + 16, alan.y + alan.h - 16, 'Tutkal kalemiyle çatlağın üstünden geç', {
      fontFamily: YAZI, fontSize: '15px', color: '#cfc6dc', backgroundColor: '#120f1ccc', padding: { x: 10, y: 6 },
    }).setOrigin(0, 1).setDepth(4);

    this.input.on('pointerdown', (p) => this.bas(p));
    this.input.on('pointermove', (p) => this.hareket(p));
    this.input.on('pointerup', () => this.birak());
    this.input.on('pointerupoutside', () => this.birak());
    this.input.on('gameout', () => { this.birak(); this.ayak.eldekiniGoster(this.eldeki, null); });
  }

  bas(p) {
    if (!alanIcindeMi(p, ALAN)) return;
    if (kutuIcinde(p, this.ayak.kalemKutusu)) {
      this.eldekiDegistir(this.eldeki === 'kalem' ? 'bos' : 'kalem', p);
      return;
    }
    const ayakta = kutuIcinde(p, this.ayak.ayakKutusu, KENAR_PAYI);
    if (this.eldeki === 'kalem' && !ayakta) { // keçeye tıkla: kalem tıklanan yere bırakılır (Sueda)
      this.ayak.aletiKoy(p);
      this.eldekiDegistir('bos', p);
      return;
    }
    if (this.eldeki === 'kalem') {
      this.suruyor = true;
      this.onceki = null;
      this.sur(alanda(p));
    } else if (ayakta) {
      this.ileti = 'Önce tutkal kalemini al';
      this.paneliGuncelle();
    }
  }

  hareket(p) {
    if (!alanIcindeMi(p, ALAN)) {
      this.birak(); // alandan çıkınca sürme biter; basılı geri gelmek yeniden başlatmaz
      this.ayak.eldekiniGoster(this.eldeki, null);
      return;
    }
    this.ayak.eldekiniGoster(this.eldeki, p);
    if (this.suruyor) this.sur(alanda(p));
  }

  sur(a) {
    const yeni = tutkalSur(this.dolanlar, this.parcalar, this.onceki, a);
    this.onceki = a;
    if (yeni.length === this.dolanlar.length) return;
    this.registry.set('durum', ayakGuncelle(this.durum, { dolanlar: yeni }));
    this.ayak.dolanlariCiz(this.parcalar, yeni);
    this.ileriyiGuncelle();
    this.paneliGuncelle();
  }

  birak() {
    this.suruyor = false;
    this.onceki = null;
  }

  eldekiDegistir(tur, p) {
    this.birak();
    this.eldeki = tur;
    this.ileti = null;
    this.ayak.eldekiniGoster(tur, p);
    this.paneliGuncelle();
  }

  bilgiPaneliniKur(bolge) {
    let y = bolge.y;
    this.tutkalBasligi = this.add.text(bolge.x, y, 'TUTKAL', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    this.yuzdeYazisi = this.add.text(bolge.x + bolge.w, y + 1, '', { fontFamily: SAYI, fontSize: '14px', color: AYAK_RENK.tutkal })
      .setLetterSpacing(1).setOrigin(1, 0);
    y += 26;
    const cubuk = { x: bolge.x, y, w: bolge.w, h: CUBUK.h };
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.cizgi)).fillRoundedRect(cubuk.x - 3, cubuk.y - 3, cubuk.w + 6, cubuk.h + 6, 4);
    g.fillStyle(sayiRenk(CUBUK.zemin)).fillRect(cubuk.x, cubuk.y, cubuk.w, cubuk.h);
    this.cubuk = cubuk;
    this.dolgu = this.add.rectangle(cubuk.x, cubuk.y, 0, cubuk.h, sayiRenk(AYAK_RENK.tutkal)).setOrigin(0);
    y += cubuk.h + 8;
    this.add.text(cubuk.x, y, 'Kılcal çatlak (ayakta)', { fontFamily: YAZI, fontSize: '14px', color: RENK.bekleyenYazi });
    y += 34;
    this.iletiYazisi = this.add.text(bolge.x, y, '', {
      fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc', wordWrap: { width: bolge.w }, lineSpacing: 4,
    });
    this.paneliGuncelle();
  }

  paneliGuncelle() {
    const oran = ayakIlerleme(this.dolanlar, this.parcalar);
    this.yuzdeYazisi.setText(yuzde(oran));
    this.dolgu.width = this.cubuk.w * oran;
    const varsayilan = this.bittiMi() ? 'Ayak sapasağlam! Hazır tepsisine koyabilirsin.'
      : this.eldeki === 'kalem' ? 'Basılı tutup çatlağın üstünden geç. Kalemi bırakmak için keçeye tıkla.'
      : 'Tutkal kalemini al, çatlağın üstünden geç';
    this.iletiYazisi.setText(this.bittiMi() ? varsayilan : (this.ileti ?? varsayilan));
  }

  bittiMi() { return ayakBittiMi(this.dolanlar, this.parcalar ?? [null]); }
}
