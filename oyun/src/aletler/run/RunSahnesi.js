// Rün (rün kalemi) ekranı: koruyucu tılsımın sönük rünleri sırayla yeniden çizilir.
// Rün kalemine tıkla (al), basılı tutup parlayan noktadan başlayarak çizgiyi izle; keçeye tıkla (bırak).
// Çizgi istenen ucundan çizilir (Sueda). Yanlış yer hiçbir şeyi bozmaz, ileti yönlendirir (ceza yok). Sueda: aşırı zorlama yok.
import Phaser from 'phaser';
import { AletEkrani } from '../../kalip/AletEkrani.js';
import { RENK, YAZI, SAYI, ALAN } from '../../ayarlar.js';
import { runGuncelle } from '../../durum/oyunDurumu.js';
import { hazirla } from '../../tezgah/dukkan.js';
import { alanIcindeMi } from '../incele/inceleKurallari.js';
import { runCiz, RUN_RENK } from './runCiz.js';
import { YENI_CIZIMLER } from '../../yeniEsyalar/cizimler.js';
import {
  esyaRunleri, runParcalari, runSur, siradakiUclar, yeniCizgiMi, runIlerleme, runBittiMi, runSatirlari, yanlisYerdeMi, RUN,
} from './runKurallari.js';
import { aletAyari } from '../../veri/yukseltmeler.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const CUBUK = { zemin: '#2a2440', h: 28 };
const kutuIcinde = (p, k) => p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h;
const alanda = (p) => ({ x: p.x - ALAN.x, y: p.y - ALAN.y });
const yuzde = (v) => `%${Math.floor(v * 100 + 1e-9)}`;

export class RunSahnesi extends AletEkrani {
  constructor() {
    super({
      key: 'Run', adim: 2, geri: 'akis',
      // İş bitince eşya Tezgâh'ta hazır tepsisine konur; teslim müşteriye tıklayınca (Sueda)
      ileri: { etiket: 'Hazır tepsisine ›', sahne: 'Tezgah', oncesinde: (s) => s.registry.set('durum', hazirla(s.durum)) },
    });
  }

  get dolanlar() { return this.durum.run.dolanlar; }

  calismaAlaniniKur(alan) {
    this.runler = esyaRunleri(this.durum.esya); // kolyede tek rün (Huzur)
    this.parcalar = runParcalari(this.runler);
    this.ileti = null;
    this.eldeki = 'bos';
    this.suruyor = false;
    this.onceki = null;
    // Alet yükseltmesi (2026-12-09): altın rün kalemi takılıysa kalem ucu geniş (RUN.kalemYaricap 22 → 30)
    this.kalemAyari = aletAyari(this.durum.dukkan, 'run', RUN);
    this.altinKalem = this.kalemAyari !== RUN;
    this.cizim = runCiz(this, alan, { esya: this.durum.esya, ozel: YENI_CIZIMLER[this.durum.esya.cizim]?.run, altin: this.altinKalem }); // yeni eşyanın gövdesi
    this.runleriCiz();

    this.aletYazisi = this.add.text(alan.x + 16, alan.y + alan.h - 16, `${this.altinKalem ? '★ Altın rün kalemi' : 'Rün kalemi'}: basılı tut, parlayan noktadan başla`, {
      fontFamily: YAZI, fontSize: '15px', color: '#cfc6dc', backgroundColor: '#120f1ccc', padding: { x: 10, y: 6 },
    }).setOrigin(0, 1).setDepth(4);

    this.input.on('pointerdown', (p) => this.bas(p));
    this.input.on('pointermove', (p) => this.hareket(p));
    this.input.on('pointerup', () => this.birak());
    this.input.on('pointerupoutside', () => this.birak());
    this.input.on('gameout', () => { this.birak(); this.cizim.eldekiniGoster(this.eldeki, null); });
  }

  runleriCiz() {
    this.cizim.runleriCiz(this.parcalar, this.dolanlar, siradakiUclar(this.dolanlar, this.parcalar));
  }

  bas(p) {
    if (!alanIcindeMi(p, ALAN)) return;
    if (kutuIcinde(p, this.cizim.kalemKutusu)) {
      this.eldekiDegistir(this.eldeki === 'kalem' ? 'bos' : 'kalem', p);
      return;
    }
    const a = alanda(p);
    if (this.eldeki === 'kalem' && !this.cizim.esyada(a)) { // keçeye tıkla: kalem tıklanan yere bırakılır
      this.cizim.aletiKoy(p);
      this.eldekiDegistir('bos', p);
      return;
    }
    if (this.eldeki === 'kalem') {
      this.suruyor = true;
      this.onceki = null;
      this.baslatabilir = true;
      this.sur(a);
    } else if (this.cizim.esyada(a)) {
      this.ileti = 'Önce rün kalemini al';
      this.paneliGuncelle();
    }
  }

  hareket(p) {
    if (!alanIcindeMi(p, ALAN)) {
      this.birak(); // alandan çıkınca çizim biter; basılı geri gelmek yeniden başlatmaz
      this.cizim.eldekiniGoster(this.eldeki, null);
      return;
    }
    this.cizim.eldekiniGoster(this.eldeki, p);
    if (this.suruyor) this.sur(alanda(p));
  }

  sur(a) {
    const yeni = runSur(this.dolanlar, this.parcalar, this.onceki, a, { baslatabilir: this.baslatabilir, ayar: this.kalemAyari });
    this.onceki = a;
    if (yeni.length === this.dolanlar.length) {
      if (!this.baslatabilir && yeniCizgiMi(this.dolanlar, this.parcalar)) this.ileti = 'Çizgi tamam: kalemi kaldır, parlayan noktaya bas';
      else if (yanlisYerdeMi(this.dolanlar, this.parcalar, a, this.kalemAyari)) this.ileti = 'Parlayan noktadan başla: rünler sırayla çizilir';
      else return;
      this.paneliGuncelle();
      return;
    }
    // Bir çizgi bu basışta bittiyse yenisi ancak kalem kaldırılınca başlar (yol üstündeki başlangıca atlanmasın)
    if (yeniCizgiMi(yeni, this.parcalar)) this.baslatabilir = false;
    this.ileti = null;
    this.registry.set('durum', runGuncelle(this.durum, { dolanlar: yeni }));
    this.runleriCiz();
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
    this.cizim.eldekiniGoster(tur, p);
    this.paneliGuncelle();
  }

  bilgiPaneliniKur(bolge) {
    let y = bolge.y;
    this.baslik = this.add.text(bolge.x, y, 'RÜNLER', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    this.yuzdeYazisi = this.add.text(bolge.x + bolge.w, y + 1, '', { fontFamily: SAYI, fontSize: '14px', color: RUN_RENK.isik })
      .setLetterSpacing(1).setOrigin(1, 0);
    y += 28;
    this.satirYazilari = this.runler.map((_, i) => this.add.text(bolge.x, y + i * 28, '', { fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc' }));
    y += this.runler.length * 28 + 8;
    const cubuk = { x: bolge.x, y, w: bolge.w, h: CUBUK.h };
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.cizgi)).fillRoundedRect(cubuk.x - 3, cubuk.y - 3, cubuk.w + 6, cubuk.h + 6, 4);
    g.fillStyle(sayiRenk(CUBUK.zemin)).fillRect(cubuk.x, cubuk.y, cubuk.w, cubuk.h);
    this.cubuk = cubuk;
    this.dolgu = this.add.rectangle(cubuk.x, cubuk.y, 0, cubuk.h, sayiRenk(RUN_RENK.isik)).setOrigin(0);
    y += cubuk.h + 22;
    this.iletiYazisi = this.add.text(bolge.x, y, '', {
      fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc', wordWrap: { width: bolge.w }, lineSpacing: 4,
    });
    this.paneliGuncelle();
  }

  /** Testler için panel yazıları: başlık, rün satırları, yüzde. */
  panelYazilari() {
    return [this.baslik.text, ...this.satirYazilari.map((s) => s.text), this.yuzdeYazisi.text];
  }

  paneliGuncelle() {
    const oran = runIlerleme(this.dolanlar, this.parcalar);
    this.yuzdeYazisi.setText(yuzde(oran));
    this.dolgu.width = this.cubuk.w * oran;
    runSatirlari(this.dolanlar, this.parcalar, this.runler).forEach((s, i) => {
      this.satirYazilari[i].setText(`${s.bitti ? '✓' : '…'} ${s.ad} rünü`).setColor(s.bitti ? '#cfe8d8' : '#cfc6dc');
    });
    const varsayilan = this.bittiMi() ? 'Rünler yeniden parlıyor: hazır tepsisine koy'
      : this.eldeki === 'kalem' ? 'Basılı tut: parlayan noktadan başla, çizgiyi izle · Keçeye tıkla: kalemi bırak'
      : 'Rün kalemine tıkla, sonra parlayan noktadan başla';
    this.iletiYazisi.setText(this.bittiMi() ? varsayilan : (this.ileti ?? varsayilan));
  }

  bittiMi() { return runBittiMi(this.dolanlar, this.parcalar ?? [null]); }
}
