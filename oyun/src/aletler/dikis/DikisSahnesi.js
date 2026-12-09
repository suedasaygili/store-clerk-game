// Dikiş (iğne + iplik makarası) ekranı: Büyülü pelerinin yırtığı zikzak dikilir.
// İğneye tıkla (al), makaraya tıkla (iplik geçer); deliklere sırayla tıkla: Sol 1, Sağ 1, Sol 2 … Sağ 5.
// Hazırlık eksik ya da yön yanlışsa dikmez, ileti yönlendirir (ceza yok); karşı tarafta delik atlamak gevşek dikiş bırakır.
import { AletEkrani } from '../../kalip/AletEkrani.js';
import { RENK, YAZI, ALAN } from '../../ayarlar.js';
import { dikisGuncelle, hasarEkle } from '../../durum/oyunDurumu.js';
import { alanIcindeMi } from '../incele/inceleKurallari.js';
import { PIKSEL } from '../incele/kureCiz.js';
import { dik, dikisBittiMi, dikisSayisi, esyaDikisi } from './dikisKurallari.js';
import { YENI_CIZIMLER } from '../../yeniEsyalar/cizimler.js';
import { dikisCiz, IGNE, MAKARA, SAP_NOKTASI } from './dikisCiz.js';

const kutuIcinde = (p, k) => p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h;
const ortaKutu = (o, w, h) => ({ x: o.x - w / 2, y: o.y - h / 2, w, h });

export class DikisSahnesi extends AletEkrani {
  constructor() {
    super({ key: 'Dikis', adim: 2, geri: 'akis', ileri: 'akis' });
  }

  get dikis() { return this.durum.dikis; }
  get igneKutusu() { return ortaKutu(this.cizim.igne, IGNE.w * PIKSEL, IGNE.h * PIKSEL + 16); }
  get makaraKutusu() { return ortaKutu(this.cizim.makara, MAKARA.w * PIKSEL, MAKARA.h * PIKSEL); }

  /** Süpürgede sapın ekrandaki bir pikseli (test için); pelerinde null. */
  get sapNoktasi() {
    if (this.durum.esya.cizim !== 'supurge') return null;
    return { x: this.alan.x + (SAP_NOKTASI.x + 0.5) * PIKSEL, y: this.alan.y + (SAP_NOKTASI.y + 0.5) * PIKSEL };
  }

  calismaAlaniniKur(alan) {
    // Panel bu yöntemden sonra kurulur: önceki girişten kalan (yok edilmiş) yazılara dokunulmasın
    this.iletiYazisi = null;
    this.durumYazisi = null;
    this.alan = alan;
    this.sekil = esyaDikisi(this.durum.esya); // yeni eşyalar kendi deliklerini ve çizimini taşır
    const yeni = YENI_CIZIMLER[this.durum.esya.cizim];
    const ozel = yeni?.dikisZemini ? { boya: yeni.dikisZemini, yerler: this.sekil.delikler, ...yeni.dikisRenk } : null;
    this.cizim = dikisCiz(this, alan, { sekil: this.durum.esya.cizim === 'supurge' ? 'supurge' : 'pelerin', ozel });
    this.delikKutulari = this.sekil.delikler.map((_, i) => {
      const { x, y } = this.sekil.delikler[i];
      return ortaKutu({ x: alan.x + (x + 0.5) * PIKSEL, y: alan.y + (y + 0.5) * PIKSEL }, 40, 44);
    });
    this.cizim.igne.setPosition(alan.x + 130, alan.y + 480);
    this.cizim.makara.setPosition(alan.x + 680, alan.y + 470);
    this.eldeki = 'bos';
    this.ileti = null;
    this.gevsekler = []; // gevşek dikişlerin sırası (çizim için); durumda yalnız iz sayısı tutulur
    this.yenile();

    this.add.text(alan.x + 16, alan.y + alan.h - 16, `İğneye iplik geçir · Zikzak dik: ${this.sekil.sira}`, {
      fontFamily: YAZI, fontSize: '15px', color: '#cfc6dc', backgroundColor: '#120f1ccc', padding: { x: 10, y: 6 },
    }).setOrigin(0, 1).setDepth(4);

    this.input.on('pointerdown', (p) => this.bas(p));
    this.input.on('pointermove', (p) => { if (this.eldeki === 'igne') this.cizim.igne.setPosition(p.x + 30, p.y); });
  }

  bas(p) {
    if (!alanIcindeMi(p, ALAN)) return;
    const delik = this.delikKutulari.findIndex((k) => kutuIcinde(p, k));
    if (delik >= 0) {
      if (this.eldeki !== 'igne') { this.ileti = 'Önce iğneyi al'; return this.yenile(); }
      const { dikis, hasar, ileti } = dik(this.dikis, delik, this.sekil);
      let d = dikisGuncelle(this.durum, dikis);
      if (hasar) { d = hasarEkle(d, hasar); this.gevsekler.push(dikis.dikilenler.length - 1); }
      this.registry.set('durum', d);
      this.ileti = ileti;
      return this.yenile();
    }
    if (this.eldeki === 'igne') {
      if (kutuIcinde(p, this.makaraKutusu)) { // iğneye iplik geçer
        this.registry.set('durum', dikisGuncelle(this.durum, { iplik: true }));
        this.ileti = this.sekil.iplikGecti;
        return this.yenile();
      }
      this.eldeki = 'bos'; // keçeye tıkla: iğne oraya bırakılır
      this.cizim.igne.setPosition(p.x, p.y);
      this.ileti = null;
      return this.yenile();
    }
    if (kutuIcinde(p, this.igneKutusu)) {
      this.eldeki = 'igne';
      this.ileti = this.dikis.iplik ? null : 'İğneyi makaraya tıkla: iplik geçsin';
      this.cizim.igne.setPosition(p.x + 30, p.y);
      this.yenile();
    }
  }

  yenile() {
    this.cizim.ciz({ dikilenler: this.dikis.dikilenler, iplik: this.dikis.iplik, gevsekler: this.gevsekler });
    this.ileriyiGuncelle();
    this.paneliGuncelle();
  }

  bilgiPaneliniKur(bolge) {
    let y = bolge.y;
    this.add.text(bolge.x, y, 'DİKİŞ', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    y += 30;
    this.durumYazisi = this.add.text(bolge.x, y, '', { fontFamily: YAZI, fontSize: '17px', color: RENK.yazi, lineSpacing: 6 });
    y += 64;
    this.iletiYazisi = this.add.text(bolge.x, y, '', {
      fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc', wordWrap: { width: bolge.w }, lineSpacing: 4,
    });
    this.paneliGuncelle();
  }

  paneliGuncelle() {
    if (!this.iletiYazisi) return;
    this.durumYazisi.setText(`İplik: ${this.dikis.iplik ? 'geçti' : 'yok'}\nDikiş: ${dikisSayisi(this.dikis)}/${this.sekil.delikler.length - 1}`);
    const varsayilan = this.bittiMi() ? (this.durum.esya.bittiSozu ?? 'Yırtık dikildi: hazır tepsisine koy')
      : this.eldeki !== 'igne' ? 'İğneye tıkla (al)'
      : !this.dikis.iplik ? 'İğneyi makaraya tıkla: iplik geçsin'
      : `Deliklere sırayla tıkla: ${this.sekil.sira}`;
    this.iletiYazisi.setText(this.ileti ?? varsayilan);
  }

  bittiMi() { return Boolean(this.durum?.dikis) && dikisBittiMi(this.dikis, esyaDikisi(this.durum.esya)); }
}
