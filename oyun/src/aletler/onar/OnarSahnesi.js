// Onar (büyülü alev) ekranı: kıskaçtaki kürenin çatlakları alevle eritilip kapatılır.
// Alevi çatlak boyunca gezdir (ısı turuncuda), dal çatlağa maşayla parça tak; arkadaki çatlak için kıskacı gevşet, çevir, yeniden sık.
import Phaser from 'phaser';
import { AletEkrani } from '../../kalip/AletEkrani.js';
import { RENK, YAZI, ALAN } from '../../ayarlar.js';
import { sabitleGuncelle, onarGuncelle, hasarEkle } from '../../durum/oyunDurumu.js';
import { alanIcindeMi } from '../incele/inceleKurallari.js';
import { alaniCiz, kureSanati, esyaSecenegi, kusurTuvali } from '../incele/kureCiz.js';
import { gorunenKusurlar, kusurKonumu, surukle, kureUstundeMi, ekrandanKureye } from '../../mekanik/dondurme.js';
import { kiskacCiz } from '../sabitle/kiskacCiz.js';
import { guvenliMi, buyumusKusurlar, kolCekilebilirMi, kolGucu, YESIL } from '../sabitle/sabitleKurallari.js';
import { sikmayiUygula, SIKMA_ILETILERI } from '../sabitle/sikma.js';
import { onarCiz } from './onarCiz.js';
import { onarilacaklar, ISI, isiBolgesi, isiGuncelle, alevUygula, parcaHedefteMi, kapandiMi, onarBittiMi, ilerlemeSatirlari, catlakParcalari } from './onarKurallari.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const CUBUK = { soguk: '#2f4f7a', erime: '#c8782a', asiri: '#8a2a2a', zemin: '#2a2440', isaretci: '#f6ead2', h: 28 };
const IZ_YARICAP = 14; // aşırı ısıyla açılan küçük çatlak
const ORTA_GUC = (YESIL.alt + YESIL.ust) / 2;
const kutuIcinde = (p, k) => p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h;
const alanda = (p) => ({ x: p.x - ALAN.x, y: p.y - ALAN.y });

export class OnarSahnesi extends AletEkrani {
  constructor() {
    super({
      key: 'Onar',
      adim: 4,
      geri: 'akis',
      ileri: 'akis', // şişede: Hazır tepsisine
    });
  }

  get sabitle() { return this.durum.sabitle; }
  get onarDurumu() { return this.durum.onar; }
  // Sabitle'de fazla sıkmanın izi burada da görünür ve işi uzatır.
  get kusurlar() { return buyumusKusurlar(this.durum.esya.kusurlar, this.durum.hasarlar); }
  /** Önce maşayla parça takılması gereken kusur (kürede dal çatlak); yoksa undefined. */
  get eksikParcali() { return this.kusurlar.find((k) => k.eksikParca); }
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
    this.isiDonduruldu = false; // yalnızca testler için: ısı zamanla değişmesin
    this.ileti = null;
    this.alevNoktasi = null; // alevin son yeri (çalışma alanına göre); dışarıdaysa null
    this.masaDolu = false;
    this.isiyor = false; // alev yalnızca fare basılıyken yanar (Sueda: "ısıtıcıyı elimden bırakamıyorum")
    this.surukleniyor = false;
    this.kolTutuluyor = false;
    this.guc = this.sabitle.sikildi ? ORTA_GUC : 0;

    alaniCiz(this, alan, this.kure, { ayak: false, ...esyaSecenegi(this.durum) });
    this.kiskac = kiskacCiz(this, alan, this.kure);
    this.kureResmi = kureSanati(this, alan, this.kure, esyaSecenegi(this.durum));
    this.kusurKatmani = kusurTuvali(this, alan, 'onar-kusurlar');
    this.onar = onarCiz(this, alan, { parcalar: Boolean(this.eksikParcali) });
    this.kiskac.pedleriGoster(this.sabitle.pedler);
    this.kiskac.kol.ciz(this.guc);
    this.gevsetDugmesiniKur(alan);
    this.kureyiCiz();

    const ipucu = this.eksikParcali ? 'Basılı tutup alevle ısıt. Eksik parça için tepsiye, sonra dal çatlağa tıkla.'
      : 'Basılı tutup alevle ısıt. Arkadaki çatlak için kıskacı gevşet, küreyi çevir.';
    this.add.text(alan.x + 16, alan.y + alan.h - 16, ipucu, {
      fontFamily: YAZI, fontSize: '15px', color: '#cfc6dc', backgroundColor: '#120f1ccc', padding: { x: 10, y: 6 },
    }).setOrigin(0, 1).setDepth(4);

    this.input.on('pointerdown', (p) => this.bas(p));
    this.input.on('pointermove', (p) => this.hareket(p));
    const birak = () => {
      this.surukleniyor = false;
      if (this.kolTutuluyor) this.koluBirak();
      if (this.isiyor) {
        this.isiyor = false;
        this.alevGuncelle(null);
      }
    };
    this.input.on('pointerup', birak);
    this.input.on('pointerupoutside', birak);
    this.input.on('gameout', () => this.alevGuncelle(null));
  }

  get kureUstunde() { return this.alevNoktasi !== null && kureUstundeMi(this.alevNoktasi, this.kure); }

  /** Her kare: ısı alev camdayken (ve kıskaç sıkılıyken) yükselir, değilken düşer; aşırı ısı kalıcı iz bırakır. */
  update() {
    if (this.isiDonduruldu) return;
    // Phaser'ın 'delta'sı yumuşatılmış, yavaş karelerde gerçek zamanın gerisinde kalıyor; gerçek süreyi kullan
    // (sekme arka plandayken büyük sıçrama olmasın diye en çok 100 ms).
    const gecen = Math.min(100, this.game.loop.rawDelta);
    const camda = this.isiyor && this.sabitle.sikildi && this.kureUstunde;
    this.isi = isiGuncelle(this.isi, camda, gecen / 1000);
    if (isiBolgesi(this.isi) === 'asiri') {
      // Beceri hatası: sonucu kalıcı (Sabitle'deki "kalıcı büyüme" kararıyla aynı mantık)
      const yer = ekrandanKureye(this.alevNoktasi, this.sabitle.aci, this.kure);
      if (yer) this.registry.set('durum', hasarEkle(this.durum, { tur: 'asiri-isi', ...yer }));
      this.isi = 0;
      this.ileti = 'Fazla ısındı, yeni bir çatlak açıldı';
      this.kureyiCiz();
    }
    if (this.alevNoktasi) this.onar.alev.goster({ x: this.alevNoktasi.x + ALAN.x, y: this.alevNoktasi.y + ALAN.y }, isiBolgesi(this.isi));
    this.isaretci.setX(this.cubuk.x + this.cubuk.w * this.isi);
  }

  bas(p) {
    if (kutuIcinde(p, this.gevsetDugmesi.kutu)) return this.gevset();
    if (kutuIcinde(p, this.onar.tepsiKutusu)) return this.parcayiAl();
    if (kutuIcinde(p, this.kiskac.kol.kutu)) return this.koluTut(p);
    if (!alanIcindeMi(p, ALAN)) return undefined;
    const kureUstu = kureUstundeMi(alanda(p), this.kure);
    if (this.masaDolu && kureUstu && this.parcayiBirak(alanda(p))) return undefined;
    if (!this.sabitle.sikildi) {
      // Gevşekken elde alev yok: küreye basmak çevirir (parça maşadayken de).
      if (kureUstu) {
        this.surukleniyor = true;
        this.sonX = p.x;
      } else {
        this.ileti = 'Önce kıskacı sık';
        this.paneliGuncelle();
      }
      return undefined;
    }
    if (this.masaDolu) return undefined; // maşa elde: alev yakılmaz
    this.isiyor = true;
    this.alevGuncelle(p);
    return undefined;
  }

  hareket(p) {
    if (this.surukleniyor) {
      // Sabitle ile aynı: çevirme yalnızca kürenin üstünde, küreden çıkınca biter.
      if (!kureUstundeMi(alanda(p), this.kure) || !p.isDown) this.surukleniyor = false;
      else this.kureyiDondur(p.x);
      return;
    }
    if (this.kolTutuluyor) {
      if (!alanIcindeMi(p, ALAN)) this.koluBirak();
      else this.koluOynat(p.y);
      return;
    }
    if (this.masaDolu) this.onar.tutulanParca.goster(alanIcindeMi(p, ALAN) ? p : null);
    if (this.isiyor) this.alevGuncelle(p);
  }

  /** Alev fareyle gelir; önceki yerinden buraya geçerken değdiği parçaları eritir (kurallar onarKurallari.js'de). */
  alevGuncelle(p) {
    if (!p || !alanIcindeMi(p, ALAN)) {
      this.alevNoktasi = null;
      this.onar.alev.goster(null);
      return;
    }
    const simdiki = alanda(p);
    const onceki = this.alevNoktasi;
    this.alevNoktasi = simdiki;
    this.onar.alev.goster({ x: p.x, y: p.y }, isiBolgesi(this.isi));
    const { eriyenler, ileti } = alevUygula({
      eriyenler: this.onarDurumu.eriyenler, kusurlar: this.kusurlar, aci: this.sabitle.aci, kure: this.kure,
      onceki, simdiki, isi: this.isi, sikildi: this.sabitle.sikildi, parcaTakili: this.onarDurumu.parcaTakili,
    });
    const degisti = JSON.stringify(eriyenler) !== JSON.stringify(this.onarDurumu.eriyenler);
    if (degisti) {
      const onceKapali = this.kapalilar();
      this.registry.set('durum', onarGuncelle(this.durum, { eriyenler }));
      // Sueda: kapandığı an parlasın
      for (const k of this.kapalilar().filter((x) => !onceKapali.includes(x))) {
        const m = kusurKonumu(k, this.sabitle.aci, this.kure);
        this.onar.parlama.parla({ x: ALAN.x + m.x, y: ALAN.y + m.y });
      }
    }
    if (ileti) this.ileti = ileti;
    else if (degisti) this.ileti = null;
    if (degisti) this.yenile();
    else this.paneliGuncelle();
  }

  /** Tamamen kapanmış çatlaklar. */
  kapalilar() {
    return onarilacaklar(this.kusurlar).filter((k) => kapandiMi(k, this.onarDurumu.eriyenler, this.kure));
  }

  gevset() {
    if (!this.sabitle.sikildi) return;
    this.registry.set('durum', sabitleGuncelle(this.durum, { sikildi: false }));
    this.guc = 0;
    this.kiskac.kol.ciz(0);
    this.ileti = 'Kıskaç gevşedi. Küreyi çevir, sonra kolu yeşilde bırak.';
    this.gevsetDugmesiniCiz();
    this.yenile();
  }

  kureyiDondur(x) {
    this.registry.set('durum', sabitleGuncelle(this.durum, { aci: surukle(this.sabitle.aci, x - this.sonX) }));
    this.sonX = x;
    this.ileti = null;
    this.yenile();
  }

  koluTut(p) {
    const { olur, neden } = kolCekilebilirMi({ guvenli: this.guvenli, ...this.sabitle });
    if (!olur) {
      this.ileti = this.sabitle.sikildi ? 'Küre sıkı. Çevirmek için önce kıskacı gevşet.' : neden;
      this.paneliGuncelle();
      return;
    }
    this.kolTutuluyor = true;
    this.kolBasY = p.y;
    this.alevGuncelle(null);
  }

  koluOynat(y) {
    this.guc = kolGucu(y - this.kolBasY);
    this.kiskac.kol.ciz(this.guc);
  }

  koluBirak() {
    this.kolTutuluyor = false;
    const { durum, sonuc } = sikmayiUygula(this.durum, this.guc);
    if (sonuc === null) return;
    this.registry.set('durum', durum);
    if (sonuc !== 'dogru') this.guc = 0;
    this.ileti = SIKMA_ILETILERI[sonuc];
    this.kiskac.kol.ciz(this.guc);
    this.gevsetDugmesiniCiz();
    this.yenile();
  }

  parcayiAl() {
    if (!this.eksikParcali) {
      this.ileti = 'Bu eşyada eksik parça yok';
    } else if (this.onarDurumu.parcaTakili) {
      this.ileti = 'Parça zaten takılı';
    } else if (this.masaDolu) {
      this.masaDolu = false; // tepsiye geri koy
      this.onar.tutulanParca.goster(null);
      this.ileti = null;
    } else {
      this.masaDolu = true;
      this.ileti = 'Parçayı dal çatlağın üstüne bırak';
    }
    this.paneliGuncelle();
  }

  /** Parça dal çatlağa oturursa takar ve true döner; oturmazsa ne yapılacağını söyler, false döner. */
  parcayiBirak(nokta) {
    const dal = this.eksikParcali;
    const { aci } = this.sabitle;
    if (parcaHedefteMi(nokta, dal, aci, this.kure)) {
      this.masaDolu = false;
      this.onar.tutulanParca.goster(null);
      this.registry.set('durum', onarGuncelle(this.durum, { parcaTakili: true }));
      this.ileti = 'Parça yerinde. Şimdi alevle kaynat.';
      this.yenile();
      return true;
    }
    // Ceza yok: parça maşada kalır, ne yapılacağı söylenir.
    this.ileti = kusurKonumu(dal, aci, this.kure).gorunur
      ? 'Parçayı dal çatlağın üstüne bırak'
      : 'Dal çatlak arkada kaldı. Kıskacı gevşet, küreyi çevir.';
    this.paneliGuncelle();
    return false;
  }

  /** Durum değişince: küre, panel, İleri düğmesi. */
  yenile() {
    this.kureyiCiz();
    this.paneliGuncelle();
    this.ileriyiGuncelle();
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

  kureyiCiz() {
    const { aci } = this.sabitle;
    this.kureResmi.ciz(aci);
    const kapali = this.kapalilar().map((k) => k.id);
    const kuredekiler = this.kusurlar
      .filter((k) => k.boylam !== undefined && this.durum.bulunanlar.includes(k.id))
      .map((k) => (kapali.includes(k.id) ? { ...k, renk: 'onarildi' } : k)); // kapanan: amber dikiş
    this.kusurKatmani.ciz(gorunenKusurlar([...kuredekiler, ...this.izler], aci, this.kure), aci, this.kure);
    this.kiskac.ceneUyarisi(this.guvenli ? 'guvenli' : 'tehlike');
    // Eriyen parçalar: yalnızca önde olanlar, kaynamış cam ışıltısı
    const { eriyenler } = this.onarDurumu;
    const noktalar = this.kusurlar.flatMap((k) => {
      const parcalar = catlakParcalari(k, this.kure);
      return (eriyenler[k.id] ?? []).map((i) => kusurKonumu(parcalar[i], aci, this.kure)).filter((n) => n.gorunur);
    });
    const dal = this.eksikParcali;
    const dalYeri = dal ? kusurKonumu(dal, aci, this.kure) : null;
    const parca = dal && this.onarDurumu.parcaTakili && dalYeri.gorunur && !kapandiMi(dal, eriyenler, this.kure) ? dalYeri : null;
    this.onar.eriyenleriCiz(noktalar, parca);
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
    const { sikildi, pedler } = this.sabitle;
    const varsayilan = this.bittiMi() ? 'Çatlaklar kapandı! Sıra parlatmada.'
      : sikildi ? 'Basılı tutup alevi çatlağın üstünde gezdir'
      : kolCekilebilirMi({ guvenli: this.guvenli, pedler, sikildi }).neden ?? 'Kolu aşağı çek, yeşilde bırak';
    this.iletiYazisi.setText(this.ileti ?? varsayilan);
  }

  bittiMi() {
    return onarBittiMi({ kusurlar: this.kusurlar, eriyenler: this.onarDurumu.eriyenler, kure: this.kure });
  }
}
