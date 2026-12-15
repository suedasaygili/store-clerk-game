// Parlat (kristal tozu + bez) ekranı: ayağındaki küre bulanık; toz serpilip bezle ovulunca berraklaşır,
// mor sızıntı mühürlenir. Elde: boş (sürükle = çevir), kavanoz (tıkla = serp), bez (basılı tut = ov).
// Alet fareyi kendiliğinden işletmez (Onar dersi); keçeye tıklamak eldekini tıklanan yere bırakır.
import Phaser from 'phaser';
import { sesCal } from '../../ses/sesMotoru.js';
import { AletEkrani } from '../../kalip/AletEkrani.js';
import { RENK, YAZI, SAYI, ALAN } from '../../ayarlar.js';
import { parlatGuncelle, hasarEkle } from '../../durum/oyunDurumu.js';
import { alanIcindeMi } from '../incele/inceleKurallari.js';
import { alaniCiz, kureSanati, esyaSecenegi, kusurTuvali } from '../incele/kureCiz.js';
import { gorunenKusurlar, kusurKonumu, surukle, kureUstundeMi } from '../../mekanik/dondurme.js';
import { buyumusKusurlar } from '../sabitle/sabitleKurallari.js';
import { kapandiMi } from '../onar/onarKurallari.js';
import { parlatCiz, PARLAT_RENK } from './parlatCiz.js';
import { aletAyari } from '../../veri/yukseltmeler.js';
import {
  PARLAT, BOLGELER, ortalamaBerraklik, parlatBittiMi, sonKontrolSatirlari,
  tozSerp, ov, surtunmeSogut, uyarilar, cizilenler, tozKaldiMi,
} from './parlatKurallari.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const CUBUK = { zemin: '#2a2440', hedef: '#f6ead2', h: 28 };
const IZ_YARICAP = 14; // Onar'daki aşırı ısı izi
const KENAR_PAYI = 30; // px: kürenin hemen dışına basmak da aleti kullanır (kenarı ovarken bez düşmesin)
const kutuIcinde = (p, k) => p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h;
const alanda = (p) => ({ x: p.x - ALAN.x, y: p.y - ALAN.y });
const yuzde = (v) => `%${Math.floor(v * 100 + 1e-9)}`;

export class ParlatSahnesi extends AletEkrani {
  constructor() {
    super({
      key: 'Parlat',
      adim: 5,
      geri: 'akis',
      ileri: 'akis',
    });
  }

  get parlatDurumu() { return this.durum.parlat; }
  /** Parlat'ta küre kendi açısında döner; ilk açılışta Onar'daki açıyla başlar. */
  get aci() { return this.parlatDurumu.aci ?? this.durum.sabitle.aci; }
  get kusurlar() { return buyumusKusurlar(this.durum.esya.kusurlar, this.durum.hasarlar); }
  /** Önceki kalıcı hasarlar: Onar'daki aşırı ısı izi (küçük çatlak) ve Parlat'taki çizikler. */
  get izler() {
    return this.durum.hasarlar
      .filter((h) => typeof h === 'object' && (h.tur === 'asiri-isi' || h.tur === 'cizik'))
      .map((h, i) => ({ id: `iz-${i}`, boylam: h.boylam, enlem: h.enlem, r: IZ_YARICAP, ...(h.tur === 'cizik' ? { renk: 'cizik' } : {}) }));
  }

  calismaAlaniniKur(alan) {
    this.kure = this.durum.esya.kure;
    this.ileti = null;
    this.eldeki = 'bos';
    this.ovuyor = false; // bez yalnızca fare basılıyken ovar
    this.onceki = null; // bezin son yeri (çalışma alanına göre)
    this.surukleniyor = false;
    this.sonX = 0;
    this.surtunme = {}; // durumda tutulmaz: ekran her açılışta 0
    this.surtunmeDonduruldu = false; // yalnızca testler için
    alaniCiz(this, alan, this.kure, esyaSecenegi(this.durum)); // ayaklı
    this.kureResmi = kureSanati(this, alan, this.kure, esyaSecenegi(this.durum));
    // Alet yükseltmesi (2026-12-09): ipek bez takılıysa sürtünme yavaş birikir (küre zor çizilir), bez açık renk
    this.bezAyari = aletAyari(this.durum.dukkan, 'parlat', PARLAT);
    this.ipekBez = this.bezAyari !== PARLAT;
    this.parlat = parlatCiz(this, alan, this.kure, { ipek: this.ipekBez });
    this.kusurKatmani = kusurTuvali(this, alan, 'parlat-kusurlar');
    this.kureyiCiz();

    this.aletYazisi = this.add.text(alan.x + 16, alan.y + alan.h - 16, `Kavanozla toz serp, ${this.ipekBez ? '★ ipek bezle' : 'bezle'} basılı tutup ov`, {
      fontFamily: YAZI, fontSize: '15px', color: '#cfc6dc', backgroundColor: '#120f1ccc', padding: { x: 10, y: 6 },
    }).setOrigin(0, 1).setDepth(4);

    this.input.on('pointerdown', (p) => this.bas(p));
    this.input.on('pointermove', (p) => this.hareket(p));
    this.input.on('pointerup', () => this.birak());
    this.input.on('pointerupoutside', () => this.birak());
    this.input.on('gameout', () => { this.birak(); this.parlat.eldekiniGoster(this.eldeki, null); });
  }

  /** Her kare: sürtünme soğur; 1'i aşan bölgede kalıcı çizik (beceri hatası); ≥ 0,6 olanlar sarı parlar. */
  update() {
    if (!this.surtunmeDonduruldu) {
      const dt = Math.min(100, this.game.loop.rawDelta) / 1000;
      this.surtunme = surtunmeSogut(this.surtunme, dt);
    }
    const cizilen = cizilenler(this.surtunme);
    if (cizilen.length > 0) {
      let d = this.durum;
      for (const id of cizilen) {
        const b = BOLGELER.find((x) => x.id === id);
        d = hasarEkle(d, { tur: 'cizik', boylam: b.boylam, enlem: b.enlem });
      }
      this.registry.set('durum', d);
      this.surtunme = { ...this.surtunme, ...Object.fromEntries(cizilen.map((id) => [id, 0])) };
      this.ileti = 'Fazla ovdun, yüzey çizildi';
      this.kureyiCiz();
      this.paneliGuncelle();
    }
    const uyarili = uyarilar(this.surtunme);
    this.parlat.uyarilariCiz(BOLGELER
      .filter((b) => uyarili.includes(b.id))
      .map((b) => kusurKonumu(b, this.aci, this.kure))
      .filter((k) => k.gorunur));
  }

  bas(p) {
    if (!alanIcindeMi(p, ALAN)) return;
    for (const tur of ['kavanoz', 'bez']) {
      if (kutuIcinde(p, this.parlat[`${tur}Kutusu`])) {
        this.eldekiDegistir(this.eldeki === tur ? 'bos' : tur, p);
        return;
      }
    }
    const a = alanda(p);
    const kureUstunde = kureUstundeMi(a, this.kure);
    const kureyeYakin = Math.hypot(a.x - this.kure.x, a.y - this.kure.y) <= this.kure.r + KENAR_PAYI;
    if (this.eldeki !== 'bos' && !kureyeYakin) { // keçeye tıkla: alet tıklanan yere bırakılır (Sueda)
      this.parlat.aletiKoy(this.eldeki, p);
      this.eldekiDegistir('bos', p);
      return;
    }
    if (this.eldeki === 'kavanoz') {
      this.parlatiKaydet(tozSerp(this.parlatDurumu, a, this.aci, this.kure));
      this.ileti = null;
      this.paneliGuncelle();
    } else if (this.eldeki === 'bez') {
      this.ovuyor = true;
      this.onceki = a;
    } else if (kureUstunde) {
      this.surukleniyor = true;
      this.sonX = p.x;
    }
  }

  hareket(p) {
    if (!alanIcindeMi(p, ALAN)) {
      this.birak(); // alandan çıkınca ovma ve çevirme biter; basılı geri gelmek yeniden başlatmaz
      this.parlat.eldekiniGoster(this.eldeki, null);
      return;
    }
    this.parlat.eldekiniGoster(this.eldeki, p);
    const a = alanda(p);
    if (this.ovuyor) {
      const s = ov({
        parlat: this.parlatDurumu, surtunme: this.surtunme, kusurlar: this.kuredekiKusurlar(),
        aci: this.aci, kure: this.kure, onceki: this.onceki, simdiki: a, ayar: this.bezAyari,
      });
      this.onceki = a;
      sesCal('ovma'); // bezin hışırtısı (aralıklı çalar)
      this.surtunme = s.surtunme;
      if (s.parlat !== this.parlatDurumu) this.parlatiKaydet(s.parlat);
      if (s.tozsuzDokundu) this.ileti = 'Önce buraya biraz toz serp';
      else if (this.ileti === 'Önce buraya biraz toz serp') this.ileti = null;
      this.paneliGuncelle();
    } else if (this.surukleniyor) {
      if (!kureUstundeMi(a, this.kure)) { this.surukleniyor = false; return; } // yalnızca küre üstünden çevrilir
      this.durumuYaz(parlatGuncelle(this.durum, { aci: surukle(this.aci, p.x - this.sonX) }));
      this.sonX = p.x;
      this.kureyiCiz();
    }
  }

  birak() {
    this.ovuyor = false;
    this.onceki = null;
    this.surukleniyor = false;
  }

  eldekiDegistir(tur, p) {
    this.birak();
    this.eldeki = tur;
    this.parlat.eldekiniGoster(tur, p);
    this.paneliGuncelle();
  }

  durumuYaz(d) { this.registry.set('durum', d); }

  parlatiKaydet(parlat) {
    this.durumuYaz(parlatGuncelle(this.durum, parlat));
    this.kureyiCiz();
    this.ileriyiGuncelle();
  }

  /** Mühür için: bulunmuş kusurlar (sızıntı dahil), Parlat'taki büyüklükleriyle. */
  kuredekiKusurlar() {
    return this.kusurlar.filter((k) => k.boylam !== undefined && this.durum.bulunanlar.includes(k.id));
  }

  kureyiCiz() {
    const { aci } = this;
    this.kureResmi.ciz(aci);
    this.parlat.perdeyiCiz(this.parlatDurumu, aci);
    const { eriyenler } = this.durum.onar;
    const kuredekiler = this.kusurlar
      .filter((k) => k.boylam !== undefined && this.durum.bulunanlar.includes(k.id))
      .map((k) => {
        if (k.renk === 'sizinti') return { ...k, muhur: this.parlatDurumu.muhur };
        return kapandiMi(k, eriyenler, this.kure) ? { ...k, renk: 'onarildi' } : k;
      });
    this.kusurKatmani.ciz(gorunenKusurlar([...kuredekiler, ...this.izler], aci, this.kure), aci, this.kure);
  }

  /** Sayı içeren bir satır: yazı Pixelify, "%90" gibi sayı Press Start 2P (sayı kuralı). */
  karisikSatir(x, y, boyut, sayiBoyutu) {
    const parcalar = [
      this.add.text(x, y, '', { fontFamily: YAZI, fontSize: `${boyut}px` }),
      this.add.text(x, y + 3, '', { fontFamily: SAYI, fontSize: `${sayiBoyutu}px` }).setLetterSpacing(1),
      this.add.text(x, y, '', { fontFamily: YAZI, fontSize: `${boyut}px` }),
    ];
    return {
      parcalar,
      ayarla(yazi, renk) {
        const [once = '', sayi = '', sonra = ''] = yazi.split(/(%\d+)/);
        parcalar[0].setText(once);
        parcalar[1].setText(sayi).setX(parcalar[0].x + parcalar[0].width);
        parcalar[2].setText(sonra).setX(parcalar[1].x + parcalar[1].width);
        for (const p of parcalar) p.setColor(renk);
      },
    };
  }

  bilgiPaneliniKur(bolge) {
    const baslik = (y, yazi) => this.add.text(bolge.x, y, yazi, { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    let y = bolge.y;
    this.sonKontrolBasligi = baslik(y, 'SON KONTROL');
    this.kontrolSatirlari = [0, 1, 2, 3].map((i) => this.karisikSatir(bolge.x, y + 28 + i * 28, 18, 14));

    y += 28 + 4 * 28 + 14;
    baslik(y, 'BERRAKLIK');
    this.yuzdeYazisi = this.add.text(bolge.x + bolge.w, y + 1, '', { fontFamily: SAYI, fontSize: '14px', color: PARLAT_RENK.toz })
      .setLetterSpacing(1).setOrigin(1, 0);
    y += 26;
    const cubuk = { x: bolge.x, y, w: bolge.w, h: CUBUK.h };
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.cizgi)).fillRoundedRect(cubuk.x - 3, cubuk.y - 3, cubuk.w + 6, cubuk.h + 6, 4);
    g.fillStyle(sayiRenk(CUBUK.zemin)).fillRect(cubuk.x, cubuk.y, cubuk.w, cubuk.h);
    this.cubuk = cubuk;
    this.dolgu = this.add.rectangle(cubuk.x, cubuk.y, 0, cubuk.h, sayiRenk(PARLAT_RENK.toz)).setOrigin(0);
    this.add.rectangle(cubuk.x + cubuk.w * PARLAT.hedef, cubuk.y - 6, 4, cubuk.h + 12, sayiRenk(CUBUK.hedef)).setOrigin(0.5, 0);
    y += cubuk.h + 8;
    this.add.text(cubuk.x, y, 'bulanık', { fontFamily: YAZI, fontSize: '14px', color: RENK.bekleyenYazi });
    const hedefSayi = this.add.text(cubuk.x + cubuk.w, y + 2, '%90', { fontFamily: SAYI, fontSize: '12px', color: RENK.bekleyenYazi })
      .setLetterSpacing(1).setOrigin(1, 0);
    this.add.text(hedefSayi.x - hedefSayi.width - 6, y, 'hedef:', { fontFamily: YAZI, fontSize: '14px', color: RENK.bekleyenYazi }).setOrigin(1, 0);

    y += 30;
    this.iletiYazisi = this.add.text(bolge.x, y, '', {
      fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc', wordWrap: { width: bolge.w }, lineSpacing: 4,
    });
    this.paneliGuncelle();
  }

  paneliGuncelle() {
    const p = this.parlatDurumu;
    const metin = this.durum.esya.parlatMetni ?? {}; // eşyanın kendi satırları (cam grubu)
    const satirlar = sonKontrolSatirlari(p, metin);
    satirlar.forEach((yazi, i) => {
      const renk = yazi.startsWith('✓') ? '#cfe8d8' : yazi.startsWith('…') ? RENK.sizinti : RENK.bekleyenYazi;
      this.kontrolSatirlari[i].ayarla(yazi, renk);
    });
    this.sonKontrolYazilari = [this.sonKontrolBasligi.text, ...satirlar];
    const ort = ortalamaBerraklik(p);
    this.yuzdeYazisi.setText(yuzde(ort));
    this.dolgu.width = this.cubuk.w * ort;
    const varsayilan = this.bittiMi() ? (metin.bitti ?? 'Küre pırıl pırıl! Sıra ayakta.')
      : ort >= PARLAT.hedef && p.muhur >= 1 && tozKaldiMi(p) ? 'Kalan tozu bezle hafifçe sil'
      : ort >= PARLAT.hedef ? (metin.acik ?? 'Mor sızıntı hâlâ açık, tozla ov')
      : this.eldeki === 'kavanoz' ? 'Küreye tıkla, toz serp'
      : this.eldeki === 'bez' ? 'Basılı tutup tozlu yeri ov. Bezi bırakmak için keçeye tıkla.'
      : 'Kavanozu al, küreye toz serp. Küreyi sürükleyerek çevirebilirsin.';
    this.iletiYazisi.setText(this.bittiMi() ? varsayilan : (this.ileti ?? varsayilan)); // bitince eski uyarı kalmaz
  }

  bittiMi() { return parlatBittiMi(this.parlatDurumu); }
}
