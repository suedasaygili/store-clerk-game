// Tezgâh (1 · Gelen): dükkânın tezgâh arkasından görünüşü. Müşteri pencereden eşyasını uzatır; tıklayınca
// eşya soldaki rafa konur ve sıradaki müşteri gelir. Raftaki bir eşyaya tıklayınca eşya gelen tepsisine geçer
// ve İleri o eşyanın akışını açar (Sueda: müşterilerden gelen eşyalar rafa konsun, oradan seçilsin).
// Kilitli köşeler yönlendirir. Sağ panelde deneme kısayolları.
import { AletEkrani } from '../kalip/AletEkrani.js';
import { RENK, YAZI } from '../ayarlar.js';
import { dugmeKutulari } from '../kalip/duzen.js';
import { kisayollariKur } from '../sahneler/kisayollar.js';
import { esyaBul } from '../veri/esyalar.js';
import { tezgahCiz } from './tezgahCiz.js';
import { KOSELER, koseIletisi } from './tezgahKurallari.js';
import { penceredenAl, raftanSec, tezgahIletisi } from './dukkan.js';

const icinde = (p, k) => k && p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h;

export class TezgahSahnesi extends AletEkrani {
  constructor() {
    super({ key: 'Tezgah', adim: 1, geri: null, ileri: 'akis' });
  }

  get alindi() { return Boolean(this.durum.esya) && this.durum.gelen.alindi; }

  calismaAlaniniKur(alan) {
    this.ileti = this.sys.settings.data?.ileti ?? null; // yeniden çizimden önceki ileti
    const { esya, dukkan } = this.durum;
    this.tezgah = tezgahCiz(this, alan, KOSELER, {
      pencere: dukkan.pencere.length ? esyaBul(dukkan.pencere[0]) : null,
      raf: dukkan.raf.map(esyaBul),
      tepsi: this.alindi ? esya : null,
    });
    for (const a of ['pencereKutusu', 'gelenTepsisi', 'koseKutulari', 'runAletIsareti', 'pencereEsyaKutusu', 'tepsiKutusu', 'rafKutulari']) {
      this[a] = this.tezgah[a];
    }
    this.input.on('pointerdown', (p) => this.bas(p));
    this.input.on('pointermove', (p) => {
      const tiklanir = icinde(p, this.pencereEsyaKutusu) || this.rafKutulari.some((r) => icinde(p, r.kutu));
      this.input.setDefaultCursor(tiklanir ? 'pointer' : 'default');
    });
  }

  /** Durum değişince sahne baştan çizilir (raf, tepsi, fiş, adım çubuğu birlikte güncellensin). */
  yenidenCiz(durum, ileti = null) {
    this.registry.set('durum', durum);
    this.input.setDefaultCursor('default');
    this.scene.restart({ ileti });
  }

  bas(p) {
    if (icinde(p, this.pencereEsyaKutusu)) {
      this.yenidenCiz(penceredenAl(this.durum));
      return;
    }
    const raftaki = this.rafKutulari.find((r) => icinde(p, r.kutu));
    if (raftaki) {
      const { durum, ileti } = raftanSec(this.durum, raftaki.id);
      if (ileti) { this.ileti = ileti; this.paneliGuncelle(); return; }
      this.yenidenCiz(durum);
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
    this.iletiYazisi.setText(this.ileti ?? tezgahIletisi(this.durum));
  }

  bittiMi() { return this.alindi; }
}
