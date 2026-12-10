// Paketle ekranı (hediye paketi, yeni alet; Sueda kartta seçti 2026-12-09). Akışta yok: tezgâhtaki paket aletine
// hazır eşya varken tıklanınca açılır. Makaraya tıkla (kurdeleyi al), kutunun bir kenarından öbürüne iki yönde çek,
// ortaya tıkla: fiyonk. Ceza yok: yarım paket kalır (geri gelince sürer), paketsiz teslim aynen; paketliye bahşiş.
import Phaser from 'phaser';
import { AletEkrani } from '../../kalip/AletEkrani.js';
import { RENK, YAZI, SAYI, ALAN } from '../../ayarlar.js';
import { gelenGuncelle } from '../../durum/oyunDurumu.js';
import { alanIcindeMi } from '../incele/inceleKurallari.js';
import { PAKET, yeniPaket, kurdeleCek, fiyonkBagla, paketBittiMi } from './paketKurallari.js';
import { paketCiz, PAKET_RENK } from './paketCiz.js';

const alanda = (p) => ({ x: p.x - ALAN.x, y: p.y - ALAN.y });
const kutuIcinde = (p, k) => p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h;

export class PaketSahnesi extends AletEkrani {
  constructor() {
    super({ key: 'Paket', adim: 1, geri: null, ileri: { etiket: 'Hazır tepsisine ›', sahne: 'Tezgah' } });
  }

  get paket() { return this.durum.gelen?.paketIs ?? yeniPaket(); }

  create() {
    // Akışta olmadığı için çubukta son adım (Hazır) etkin; kaldığı yer (sonSahne) değişmesin
    this.adim = this.durum.esya?.akis?.length ?? 1;
    const { sonSahne, enIleri } = this.durum.gelen ?? {};
    super.create();
    this.registry.set('durum', gelenGuncelle(this.durum, { sonSahne, enIleri }));
  }

  calismaAlaniniKur(alan) {
    this.iletiYazisi = null; // panel sonra kurulur (yeniden girişte eski yazılara dokunma)
    this.eldeki = 'bos';
    this.ileti = null;
    this.yol = null;
    this.cizim = paketCiz(this, alan, this.durum.esya);
    this.cizim.paketiCiz(this.paket);
    this.aletYazisi = this.add.text(alan.x + 16, alan.y + alan.h - 16, 'Makaraya tıkla · Kurdeleyi kutunun bir kenarından öbürüne çek', {
      fontFamily: YAZI, fontSize: '15px', color: '#cfc6dc', backgroundColor: '#120f1ccc', padding: { x: 10, y: 6 },
    }).setOrigin(0, 1).setDepth(4);

    this.input.on('pointerdown', (p) => this.bas(p));
    this.input.on('pointermove', (p) => this.hareket(p));
    this.input.on('pointerup', () => this.birak());
    this.input.on('pointerupoutside', () => this.birak());
    this.input.on('gameout', () => { this.yol = null; this.cizim.cekileniCiz(null); this.cizim.eldekiniGoster(this.eldeki, null); });
  }

  bas(p) {
    if (!alanIcindeMi(p, ALAN)) return;
    if (kutuIcinde(p, this.cizim.makaraKutusu)) return this.eldekiDegistir(this.eldeki === 'kurdele' ? 'bos' : 'kurdele', p);
    const a = alanda(p);
    const pk = this.paket;
    if (pk.yatay && pk.dikey && !pk.fiyonk) return this.kaydet(fiyonkBagla(pk, a)); // fiyonk elde kurdele olsun olmasın
    if (paketBittiMi(pk)) return;
    if (this.eldeki !== 'kurdele') { this.ileti = 'Önce kurdele makarasına tıkla'; this.paneliGuncelle(); return; }
    this.yol = [a];
  }

  hareket(p) {
    this.cizim.eldekiniGoster(this.eldeki, alanIcindeMi(p, ALAN) ? p : null);
    if (!this.yol) return;
    this.yol.push(alanda(p));
    this.cizim.cekileniCiz(this.yol);
  }

  birak() {
    if (!this.yol) return;
    const yol = this.yol;
    this.yol = null;
    this.cizim.cekileniCiz(null);
    if (yol.length < 2) return;
    this.kaydet(kurdeleCek(this.paket, yol));
  }

  kaydet({ paket, ileti }) {
    this.ileti = ileti;
    const eski = this.paket; // getter her seferinde yeni boş paket döndürebilir: alanlara bak
    if (['yatay', 'dikey', 'fiyonk'].some((a) => paket[a] !== eski[a])) {
      this.registry.set('durum', gelenGuncelle(this.durum, { paketIs: paket, paket: paketBittiMi(paket) }));
      this.cizim.paketiCiz(paket);
      if (paketBittiMi(paket)) { this.eldeki = 'bos'; this.cizim.eldekiniGoster('bos', null); }
      this.ileriyiGuncelle();
    }
    this.paneliGuncelle();
  }

  eldekiDegistir(tur, p) {
    this.yol = null;
    this.eldeki = tur;
    this.ileti = null;
    this.cizim.eldekiniGoster(tur, p);
    this.paneliGuncelle();
  }

  bilgiPaneliniKur(bolge) {
    let y = bolge.y;
    this.baslik = this.add.text(bolge.x, y, 'HEDİYE PAKETİ', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    y += 28;
    this.satirYazilari = [0, 1, 2].map((i) => this.add.text(bolge.x, y + i * 28, '', { fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc' }));
    y += 3 * 28 + 8;
    const b = this.add.text(bolge.x, y, 'Bahşiş:', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu });
    this.bahsisYazisi = this.add.text(b.x + b.width + 8, y + 3, `+${PAKET.bahsis}`, { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu });
    y += 40;
    this.iletiYazisi = this.add.text(bolge.x, y, '', { fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc', wordWrap: { width: bolge.w }, lineSpacing: 4 });
    this.paneliGuncelle();
  }

  /** Testler için panel yazıları. */
  panelYazilari() { return [this.baslik.text, ...this.satirYazilari.map((s) => s.text), this.iletiYazisi.text]; }

  paneliGuncelle() {
    if (!this.iletiYazisi) return;
    const pk = this.paket;
    [['Yatay kurdele', pk.yatay], ['Dikey kurdele', pk.dikey], ['Fiyonk', pk.fiyonk]].forEach(([ad, tamam], i) => {
      this.satirYazilari[i].setText(`${tamam ? '✓' : '…'} ${ad}`).setColor(tamam ? '#cfe8d8' : '#cfc6dc');
    });
    const varsayilan = this.bittiMi() ? 'Paket hazır: hazır tepsisine koy, müşteri bahşiş verir'
      : pk.yatay && pk.dikey ? 'Kurdeleler tamam: ortaya tıkla, fiyonk bağla'
      : this.eldeki === 'kurdele' ? 'Basılı tut: kurdeleyi kutunun bir kenarından öbürüne çek · Makaraya tıkla: bırak'
      : 'Kurdele makarasına tıkla, sonra kutunun üstünden çek';
    this.iletiYazisi.setText(this.bittiMi() ? varsayilan : (this.ileti ?? varsayilan));
  }

  bittiMi() { return paketBittiMi(this.paket); }
}
