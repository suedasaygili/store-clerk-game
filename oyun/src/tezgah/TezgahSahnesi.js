// Tezgâh (1 · Gelen): dükkânın tezgâh arkasından görünüşü. Müşteri pencereden eşyayı uzatır;
// oyuncu eşyaya tıklayınca eşya gelen tepsisine geçer ve İncele açılır. Kilitli köşeler yönlendirir.
// Sağ panelde deneme kısayolları (Sueda).
import { AletEkrani } from '../kalip/AletEkrani.js';
import { RENK, YAZI } from '../ayarlar.js';
import { gelenGuncelle } from '../durum/oyunDurumu.js';
import { dugmeKutulari } from '../kalip/duzen.js';
import { kisayollariKur } from '../sahneler/kisayollar.js';
import { tezgahCiz } from './tezgahCiz.js';
import { KOSELER, koseIletisi, tezgahIletisi } from './tezgahKurallari.js';

const icinde = (p, k) => p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h;

export class TezgahSahnesi extends AletEkrani {
  constructor() {
    super({ key: 'Tezgah', adim: 1, geri: null, ileri: 'akis' });
  }

  get alindi() { return this.durum.gelen.alindi; }

  calismaAlaniniKur(alan) {
    this.ileti = null;
    this.tezgah = tezgahCiz(this, alan, KOSELER, this.durum.esya);
    this.tezgah.esyayiKoy(this.alindi ? 'tepsi' : 'pencere');
    Object.assign(this, {
      pencereKutusu: this.tezgah.pencereKutusu,
      gelenTepsisi: this.tezgah.gelenTepsisi,
      koseKutulari: this.tezgah.koseKutulari,
      runAletIsareti: this.tezgah.runAletIsareti,
    });
    this.esyaKutusu = this.tezgah.esyaKutusu;
    this.input.on('pointerdown', (p) => this.bas(p));
    this.input.on('pointermove', (p) => {
      this.input.setDefaultCursor(!this.alindi && icinde(p, this.esyaKutusu) ? 'pointer' : 'default');
    });
  }

  bas(p) {
    if (!this.alindi && icinde(p, this.esyaKutusu)) {
      this.registry.set('durum', gelenGuncelle(this.durum, { alindi: true }));
      this.tezgah.esyayiKoy('tepsi');
      this.esyaKutusu = this.tezgah.esyaKutusu;
      this.input.setDefaultCursor('default');
      this.ileti = null;
      this.ileriyiGuncelle();
      this.paneliGuncelle();
      return;
    }
    const kose = this.koseKutulari.find((k) => icinde(p, k.kutu));
    if (kose) {
      this.ileti = koseIletisi(KOSELER.find((k) => k.id === kose.id));
      this.paneliGuncelle();
    }
  }

  bilgiPaneliniKur(bolge) {
    this.add.text(bolge.x, bolge.y, 'GELEN', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    this.iletiYazisi = this.add.text(bolge.x, bolge.y + 28, '', {
      fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc', wordWrap: { width: bolge.w }, lineSpacing: 4,
    });
    this.kisayollar = kisayollariKur(this, { x: bolge.x, alt: dugmeKutulari().ileri.y - 20, w: bolge.w });
    this.paneliGuncelle();
  }

  paneliGuncelle() {
    this.iletiYazisi.setText(this.ileti ?? tezgahIletisi(this.alindi, this.durum.esya.ad, this.durum.esya.akis[1].ad));
  }

  bittiMi() { return this.alindi; }
}
