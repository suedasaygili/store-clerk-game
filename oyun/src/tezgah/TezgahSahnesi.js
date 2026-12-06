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
import { penceredenAl, raftanSec, tezgahIletisi, koseHedefi, belirtme } from './dukkan.js';

const icinde = (p, k) => k && p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h;

export class TezgahSahnesi extends AletEkrani {
  constructor() {
    super({ key: 'Tezgah', adim: 1, geri: null, ileri: null }); // istasyonlara tıklanarak girilir (Sueda)
  }

  get alindi() { return Boolean(this.durum.esya) && this.durum.gelen.alindi; }

  get hazir() { return Boolean(this.durum.gelen.hazir); }

  calismaAlaniniKur(alan) {
    this.ileti = this.sys.settings.data?.ileti ?? null; // yeniden çizimden önceki ileti
    const { esya, dukkan } = this.durum;
    this.tezgah = tezgahCiz(this, alan, KOSELER, {
      // Eşya hazırsa pencerede onun sahibi bekler; sıradaki müşteri eşyasını sonra uzatır
      pencere: dukkan.pencere.length && !(this.alindi && this.hazir) ? esyaBul(dukkan.pencere[0]) : null,
      raf: dukkan.raf.map(esyaBul),
      tepsi: this.alindi && !this.hazir ? esya : null,
      hazir: this.alindi && this.hazir ? esya : null,
    });
    this.eldeki = null; // elde taşınan hazır eşyanın kimliği
    for (const a of ['pencereKutusu', 'gelenTepsisi', 'koseKutulari', 'runAletIsareti', 'pencereEsyaKutusu', 'tepsiKutusu', 'hazirKutusu', 'hazirResmi', 'elResmi', 'rafKutulari']) {
      this[a] = this.tezgah[a];
    }
    this.input.on('pointerdown', (p) => this.bas(p));
    this.input.on('pointermove', (p) => {
      if (this.eldeki) this.elResmi.setPosition(p.x, p.y);
      const tiklanir = icinde(p, this.hazirKutusu) || icinde(p, this.pencereEsyaKutusu) || (this.alindi && this.hazir && icinde(p, this.pencereKutusu))
        || this.rafKutulari.some((r) => icinde(p, r.kutu)) || this.koseKutulari.some((k) => icinde(p, k.kutu));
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
    if (this.alindi && this.hazir && icinde(p, this.hazirKutusu)) { // hazır eşyayı ele al ya da geri koy
      this.eldekiDegistir(this.eldeki ? null : this.durum.esya.id, p);
      return;
    }
    if (this.alindi && this.hazir && icinde(p, this.pencereKutusu)) { // müşteriye ver (Sueda: elle)
      if (!this.eldeki) {
        this.ileti = `Önce hazır tepsisindeki ${belirtme(this.durum.esya.ad)} al`;
        this.paneliGuncelle();
        return;
      }
      this.input.setDefaultCursor('default');
      this.scene.start('Teslim');
      return;
    }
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
      const kilit = koseIletisi(KOSELER.find((k) => k.id === kose.id));
      const hedef = kilit ? { ileti: kilit } : koseHedefi(this.durum, kose.id);
      if (hedef.sahne) { this.input.setDefaultCursor('default'); this.scene.start(hedef.sahne); return; }
      this.ileti = hedef.ileti;
      this.paneliGuncelle();
    }
  }

  eldekiDegistir(id, p) {
    this.eldeki = id;
    this.hazirResmi.setVisible(!id);
    this.elResmi.setVisible(Boolean(id)).setPosition(p.x, p.y);
    this.ileti = id ? `${this.durum.esya.ad} elinde: müşteriye tıkla, ver` : null;
    this.paneliGuncelle();
  }

  bilgiPaneliniKur(bolge) {
    this.add.text(bolge.x, bolge.y, this.alindi && this.hazir ? 'HAZIR' : 'GELEN', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    this.iletiYazisi = this.add.text(bolge.x, bolge.y + 28, '', {
      fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc', wordWrap: { width: bolge.w }, lineSpacing: 4,
    });
    const alt = dugmeKutulari().geri;
    this.kisayolDugmesi = { x: alt.x, y: alt.y, w: bolge.w, h: alt.h };
    this.kisayollar = kisayollariKur(this, { x: bolge.x, alt: alt.y - 20, w: bolge.w }, this.kisayolDugmesi);
    this.paneliGuncelle();
  }

  paneliGuncelle() {
    this.iletiYazisi.setText(this.ileti ?? tezgahIletisi(this.durum));
  }

  bittiMi() { return false; }
}
