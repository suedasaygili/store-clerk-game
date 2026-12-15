// Sil ekranı (Lanetli kolye): süngere tıkla (al), lanet rününün üstünde basılı tutup ov; rün parça parça solar.
// Sueda kartta "Sil, sonra çiz" seçti. Ceza yok, kalıcı iz yok. Sünger keçede tıklanan yere bırakılır.
import Phaser from 'phaser';
import { sesCal } from '../../ses/sesMotoru.js';
import { AletEkrani } from '../../kalip/AletEkrani.js';
import { RENK, YAZI, SAYI, ALAN } from '../../ayarlar.js';
import { silGuncelle } from '../../durum/oyunDurumu.js';
import { alanIcindeMi } from '../incele/inceleKurallari.js';
import { lanetHucreleri, silSur, silIlerleme, silBittiMi, SIL } from './silKurallari.js';
import { aletAyari } from '../../veri/yukseltmeler.js';
import { silCiz, SIL_RENK } from './silCiz.js';
import { YENI_CIZIMLER } from '../../yeniEsyalar/cizimler.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const CUBUK = { zemin: '#2a2440', h: 28 };
const kutuIcinde = (p, k) => p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h;
const alanda = (p) => ({ x: p.x - ALAN.x, y: p.y - ALAN.y });
const yuzde = (v) => `%${Math.floor(v * 100 + 1e-9)}`;

export class SilSahnesi extends AletEkrani {
  constructor() {
    super({ key: 'Sil', adim: 2, geri: 'akis', ileri: 'akis' });
  }

  get asinma() { return this.durum.sil.asinma; }
  get sungerKutusu() { return this.cizim.sungerKutusu; }
  get lanetPikseli() { return this.cizim.lanetPikseli; }

  calismaAlaniniKur(alan) {
    this.iletiYazisi = null; // panel sonra kurulur (yeniden girişte eski yazılara dokunma)
    this.hucreler = lanetHucreleri(this.durum.esya);
    this.eldeki = 'bos';
    this.ileti = null;
    this.ovuyor = false;
    this.onceki = null;
    // Alet yükseltmesi (2026-12-09): büyük sünger takılıysa geniş ve çabuk siler, çizimi de büyük
    this.sungerAyari = aletAyari(this.durum.dukkan, 'sil', SIL);
    this.buyukSunger = this.sungerAyari !== SIL;
    this.cizim = silCiz(this, alan, this.durum.esya, this.hucreler, { ozel: YENI_CIZIMLER[this.durum.esya.cizim]?.sil, olcek: this.sungerAyari.yaricap / SIL.yaricap }); // yeni eşyanın gövdesi
    this.cizim.lanetiCiz(this.asinma);

    const ipucu = this.durum.esya.silIpucu ?? 'Süngeri al, lanet rününün üstünde basılı tutup ov';
    this.aletYazisi = this.add.text(alan.x + 16, alan.y + alan.h - 16, this.buyukSunger ? `★ Büyük sünger · ${ipucu}` : ipucu, {
      fontFamily: YAZI, fontSize: '15px', color: '#cfc6dc', backgroundColor: '#120f1ccc', padding: { x: 10, y: 6 },
    }).setOrigin(0, 1).setDepth(4);

    this.input.on('pointerdown', (p) => this.bas(p));
    this.input.on('pointermove', (p) => this.hareket(p));
    this.input.on('pointerup', () => this.birak());
    this.input.on('pointerupoutside', () => this.birak());
    this.input.on('gameout', () => { this.birak(); this.cizim.eldekiniGoster(this.eldeki, null); });
  }

  bas(p) {
    if (!alanIcindeMi(p, ALAN)) return;
    if (kutuIcinde(p, this.cizim.sungerKutusu) && this.eldeki === 'bos') return this.eldekiDegistir('sunger', p);
    const a = alanda(p);
    if (this.eldeki === 'sunger' && !this.cizim.esyada(a)) { // keçeye tıkla: sünger tıklanan yere bırakılır
      this.cizim.aletiKoy(p);
      return this.eldekiDegistir('bos', p);
    }
    if (this.eldeki === 'sunger') { this.ovuyor = true; this.onceki = a; return; }
    if (this.cizim.esyada(a)) { this.ileti = 'Önce süngeri al'; this.paneliGuncelle(); }
  }

  hareket(p) {
    if (!alanIcindeMi(p, ALAN)) { this.birak(); this.cizim.eldekiniGoster(this.eldeki, null); return; }
    this.cizim.eldekiniGoster(this.eldeki, p);
    if (!this.ovuyor) return;
    const a = alanda(p);
    const yeni = silSur(this.asinma, this.hucreler, this.onceki, a, this.sungerAyari);
    this.onceki = a;
    sesCal('ovma'); // süngerin hışırtısı (aralıklı çalar)
    if (yeni.every((v, i) => v === (this.asinma[i] ?? 0))) return;
    this.ileti = null;
    this.registry.set('durum', silGuncelle(this.durum, { asinma: yeni }));
    this.cizim.lanetiCiz(yeni);
    this.ileriyiGuncelle();
    this.paneliGuncelle();
  }

  birak() { this.ovuyor = false; this.onceki = null; }

  eldekiDegistir(tur, p) {
    this.birak();
    this.eldeki = tur;
    this.ileti = null;
    this.cizim.eldekiniGoster(tur, p);
    this.paneliGuncelle();
  }

  bilgiPaneliniKur(bolge) {
    let y = bolge.y;
    this.baslik = this.add.text(bolge.x, y, this.durum.esya.silBaslik ?? 'LANET RÜNÜ', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    this.yuzdeYazisi = this.add.text(bolge.x + bolge.w, y + 1, '', { fontFamily: SAYI, fontSize: '14px', color: SIL_RENK.izi })
      .setLetterSpacing(1).setOrigin(1, 0);
    y += 30;
    const cubuk = { x: bolge.x, y, w: bolge.w, h: CUBUK.h };
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.cizgi)).fillRoundedRect(cubuk.x - 3, cubuk.y - 3, cubuk.w + 6, cubuk.h + 6, 4);
    g.fillStyle(sayiRenk(CUBUK.zemin)).fillRect(cubuk.x, cubuk.y, cubuk.w, cubuk.h);
    this.cubuk = cubuk;
    this.dolgu = this.add.rectangle(cubuk.x, cubuk.y, 0, cubuk.h, sayiRenk(SIL_RENK.sunger)).setOrigin(0);
    y += cubuk.h + 22;
    this.iletiYazisi = this.add.text(bolge.x, y, '', {
      fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc', wordWrap: { width: bolge.w }, lineSpacing: 4,
    });
    this.paneliGuncelle();
  }

  paneliGuncelle() {
    if (!this.iletiYazisi) return;
    const oran = silIlerleme(this.asinma, this.hucreler);
    this.yuzdeYazisi.setText(yuzde(oran));
    this.dolgu.width = this.cubuk.w * oran;
    const varsayilan = this.bittiMi() ? (this.durum.esya.bittiSozu ?? 'Lanet silindi! Sıra huzur rününde.')
      : this.eldeki === 'sunger' ? `Basılı tutup ov, ${this.durum.esya.lekeRenk ? 'leke' : 'rün'} soldukça siliniyor. Süngeri bırakmak için keçeye tıkla.`
      : `Süngeri al, ${this.durum.esya.silNe ?? (this.durum.esya.lekeRenk ? 'lekeyi' : 'lanet rününü')} ov`;
    this.iletiYazisi.setText(this.bittiMi() ? varsayilan : (this.ileti ?? varsayilan));
  }

  bittiMi() { return silBittiMi(this.asinma, this.hucreler ?? []); }
}
