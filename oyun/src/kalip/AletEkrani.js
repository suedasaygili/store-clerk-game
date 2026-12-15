// Bütün alet ekranlarının ortak kalıbı:
// üstte adım çubuğu, solda çalışma alanı, sağda müşteri fişi + aletin bilgisi + Geri/İleri.
// Alt sınıf yalnızca calismaAlaniniKur(), bilgiPaneliniKur() ve bittiMi() yazar.
import Phaser from 'phaser';
import { GENISLIK, ALAN, PANEL, RENK, YAZI, SAYI } from '../ayarlar.js';
import { ADIMLAR, adimDurumlari, akisAdlari, akisKomsulari } from './adimCubugu.js';
import { PANEL_IC, dugmeKutulari, SES_DUGMESI } from './duzen.js';
import { sesCal } from '../ses/sesMotoru.js';
import { adimaGec, gelenGuncelle } from '../durum/oyunDurumu.js';
import { GORUS } from '../tezgah/bakis.js';
import { hazirla, fisSozu, bakisaGec } from '../tezgah/dukkan.js';
import { rehberSahneSozu } from '../rehber/rehberKurallari.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;

export class AletEkrani extends Phaser.Scene {
  /**
   * @param {{key:string, adim:number, geri:{etiket:string,sahne:string}|'akis'|null, ileri:{etiket:string,sahne:string,oncesinde?:Function}|'akis'|null}} ayar
   * 'akis': düğme eşyanın akışındaki önceki/sonraki adıma gider (Tezgâh ve Teslim her eşyada çalışsın diye).
   * Sahne eşyanın akışındaysa adım numarası ve adım çubuğu akıştan gelir.
   */
  constructor({ key, adim, geri, ileri, panel = true }) {
    super(key);
    this.panelli = panel; // false: sağ panel, fiş ve Geri/İleri yok; çalışma alanı tam genişlik (ana ekran)
    this.adim = adim;
    this.geriAyar = geri;
    this.ileriAyar = ileri;
  }

  // --- Alt sınıfın dolduracağı yerler ---
  calismaAlaniniKur(_alan) {}
  bilgiPaneliniKur(_bolge) {}
  bittiMi() { return false; }

  // --- Ortak kurulum ---
  create() {
    this.ileriAcik = undefined; // sahne nesnesi yeniden kullanılır; "tamam" sesi yalnız bu girişte biten adımda çalsın
    const { esya } = this.durum;
    const komsu = esya ? akisKomsulari(esya, this.scene.key) : null;
    // Tezgâh'ta iş bitmiş eşya (hazır tepsisinde) varsa çubuk son adımı (Hazır) gösterir.
    if (komsu) this.adim = this.scene.key === 'Tezgah' && this.durum.gelen?.hazir ? esya.akis.length : komsu.adim;
    // Tepsi boşken (eşya seçilmemiş) çubukta yalnızca Gelen; İleri sönük durur.
    this.adimAdlari = !esya ? ['Gelen'] : esya.akis ? akisAdlari(esya) : ADIMLAR;
    const bosIleri = { etiket: 'İleri ›', sahne: this.scene.key };
    const akistan = (ayar, k, yap, bos) => (ayar === 'akis' ? (k ? yap(k) : bos) : ayar);
    const geri = akistan(this.geriAyar, komsu?.onceki, (k) => ({ etiket: `‹ ${k.ad}`, sahne: k.sahne }), null);
    // Akışta sonraki adım Teslim (Hazır) ise son iş adımıdır: eşya hazır tepsisine konur, Tezgâh'a dönülür.
    const sonrakine = (k) => (k.sahne === 'Teslim'
      ? { etiket: 'Hazır tepsisine ›', sahne: 'Tezgah', oncesinde: (s) => s.registry.set('durum', hazirla(s.durum)) }
      : { etiket: `${k.ad} ›`, sahne: k.sahne });
    const ileri = akistan(this.ileriAyar, komsu?.sonraki, sonrakine, esya ? null : bosIleri);
    this.registry.set('durum', adimaGec(this.durum, this.adim));
    // Tezgâh'tan sonraki bir adıma geçildiyse eşyaya başlanmıştır (raftan başka eşya artık seçilmez).
    // sonSahne: köşeye yeniden tıklanınca iş kaldığı yerden sürer.
    if (esya && !['Tezgah', 'Teslim'].includes(this.scene.key) && this.durum.gelen?.alindi) {
      const sira = (k) => esya.akis.findIndex((a) => a.sahne === k);
      const enIleri = sira(this.scene.key) > sira(this.durum.gelen.enIleri) ? this.scene.key : this.durum.gelen.enIleri;
      this.registry.set('durum', gelenGuncelle(this.durum, { basladi: true, sonSahne: this.scene.key, enIleri }));
    }

    this.zeminCiz();
    this.adimCubugunuCiz();
    if (!this.panelli) {
      this.dugmeler = { geri: null, ileri: null };
      this.calismaAlaniniKur(GORUS);
      this.ileriyiGuncelle();
      return;
    }
    const fisAlti = this.fisiCiz();
    // Tezgâh düğmesi: istasyondan adımları geri gitmeden tezgâha döner, iş kaldığı yerde kalır (Sueda).
    // Teslim'de yok: orada eşya müşteriye verilir ("Pencereye dön").
    const tezgah = this.scene.key === 'Teslim' ? null : { etiket: '⌂ Tezgâh', sahne: 'Tezgah' };
    this.dugmeler = { geri: this.dugmeYap('geri', geri), ileri: this.dugmeYap('ileri', ileri), tezgah: this.dugmeYap('tezgah', tezgah) };

    this.calismaAlaniniKur(ALAN);
    this.bilgiPaneliniKur({ x: PANEL_IC.x, y: fisAlti + 18, w: PANEL_IC.w });
    this.rehberiKur();
    this.ileriyiGuncelle();
  }

  /** İlk gün rehberi (2026-12-11): Orin'in bu aletteki sözü, üst çubukta adımların sağında, ⌂ Tezgâh'ın solunda. */
  rehberiKur() {
    const soz = rehberSahneSozu(this.durum, this.scene.key);
    if (!soz) { this.rehber = null; return; }
    const sag = Math.min(this.dugmeler.tezgah?.kutu.x ?? GENISLIK - 16, SES_DUGMESI.x) - 8; // ses düğmesinin solunda
    const k = { x: Math.max(this.adimCubuguSonu + 20, ALAN.w), y: 8, h: 50 };
    k.w = sag - k.x;
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.fisZemin)).fillRoundedRect(k.x, k.y, k.w, k.h, 4);
    const ad = this.add.text(k.x + 10, k.y + 6, 'Orin', { fontFamily: YAZI, fontSize: '13px', fontStyle: 'bold', color: RENK.fisBaslik });
    const yazi = this.add.text(ad.x + ad.width + 8, k.y + 6, soz, {
      fontFamily: YAZI, fontSize: '14px', color: RENK.fisYazi, wordWrap: { width: k.x + k.w - 10 - (ad.x + ad.width + 8) }, lineSpacing: 2,
    });
    this.rehber = { kutu: k, bilgi: () => ({ gorunur: true, soz, kutu: k, tasiyor: yazi.y + yazi.height > k.y + k.h }) };
  }

  get durum() { return this.registry.get('durum'); }

  zeminCiz() {
    const g = this.add.graphics();
    if (!this.panelli) { // yalnız üst çubuk ve alt şerit; ortası dünyaya (kameraya) açık kalır
      g.fillStyle(sayiRenk(RENK.panel)).fillRect(0, 0, GENISLIK, GORUS.y).fillRect(0, GORUS.y + GORUS.h, GENISLIK, 640 - GORUS.y - GORUS.h);
      g.fillStyle(sayiRenk(RENK.cizgi)).fillRect(0, 64, GENISLIK, 4);
      return;
    }
    g.fillStyle(sayiRenk(RENK.panel)).fillRect(0, 0, GENISLIK, 640);
    g.fillStyle(sayiRenk(RENK.zemin)).fillRect(ALAN.x, ALAN.y, ALAN.w, ALAN.h);
    g.fillStyle(sayiRenk(RENK.cizgi));
    g.fillRect(0, 64, GENISLIK, 4); // adım çubuğunun alt çizgisi
    g.fillRect(PANEL.x - 6, ALAN.y, 4, ALAN.h); // alan ile panel arası
  }

  adimCubugunuCiz() {
    this.adimDurumlari = adimDurumlari(this.adim, this.adimAdlari.length);
    const renkler = {
      bitti: { zemin: RENK.bittiZemin, kenar: RENK.bittiZemin, yazi: RENK.bittiYazi },
      etkin: { zemin: RENK.vurgu, kenar: RENK.vurgu, yazi: RENK.zemin },
      bekliyor: { zemin: null, kenar: RENK.cizgi, yazi: RENK.bekleyenYazi },
    };
    let x = 16;
    const y = 15;
    const h = 34;
    this.adimAdlari.forEach((ad, i) => {
      const r = renkler[this.adimDurumlari[i]];
      const no = this.add.text(0, 0, String(i + 1), { fontFamily: SAYI, fontSize: '12px', color: r.yazi });
      const yazi = this.add.text(0, 0, ` · ${ad}`, { fontFamily: YAZI, fontSize: '15px', color: r.yazi });
      const w = 12 + no.width + yazi.width + 12;
      const g = this.add.graphics();
      if (r.zemin) g.fillStyle(sayiRenk(r.zemin)).fillRoundedRect(x, y, w, h, 4);
      g.lineStyle(2, sayiRenk(r.kenar)).strokeRoundedRect(x, y, w, h, 4);
      no.setPosition(x + 12, y + h / 2 - no.height / 2 + 1).setDepth(1);
      yazi.setPosition(no.x + no.width, y + h / 2 - yazi.height / 2).setDepth(1);
      x += w;
      if (i < this.adimAdlari.length - 1) {
        const ok = this.add.text(x + 8, y + h / 2, '›', { fontFamily: YAZI, fontSize: '15px', color: '#4a4460' }).setOrigin(0, 0.5);
        x = ok.x + ok.width + 8;
      }
    });
    this.adimCubuguSonu = x;
  }

  /** Müşteri fişini çizer, fişin alt kenarının y'sini döner. */
  fisiCiz() {
    const { esya } = this.durum;
    const ic = { x: PANEL_IC.x + 16, w: PANEL_IC.w - 32 };
    // Zemin, yazılardan ÖNCE eklenir ki arkada kalsın; boyutu yazılar ölçülünce çizilir.
    const zemin = this.add.graphics();
    let y = PANEL_IC.y + 14;
    const fisAd = esya ? esya.ad : 'Tepsi boş';
    const fisSoz = esya ? fisSozu(this.durum) : 'Raftan bir eşya seç.';
    const baslik = this.add.text(ic.x, y, 'MÜŞTERİ FİŞİ', { fontFamily: YAZI, fontSize: '14px', color: RENK.fisBaslik }).setLetterSpacing(1);
    y += baslik.height + 6;
    const ad = this.add.text(ic.x, y, fisAd, { fontFamily: YAZI, fontSize: '22px', fontStyle: 'bold', color: RENK.fisYazi });
    y += ad.height + 6;
    const soz = this.add.text(ic.x, y, fisSoz, {
      fontFamily: YAZI, fontSize: '17px', color: RENK.fisYazi, wordWrap: { width: ic.w }, lineSpacing: 4,
    });
    const alt = y + soz.height + 14;
    zemin.fillStyle(sayiRenk(RENK.fisZemin)).fillRoundedRect(PANEL_IC.x, PANEL_IC.y, PANEL_IC.w, alt - PANEL_IC.y, 4);
    this.fisYazilari = [baslik.text, ad.text, soz.text];
    return alt;
  }

  dugmeYap(hangisi, ayar) {
    if (!ayar) return null;
    const kutu = dugmeKutulari()[hangisi];
    const g = this.add.graphics();
    const yazi = this.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, ayar.etiket, {
      fontFamily: YAZI, fontSize: '17px', color: RENK.yazi,
    }).setOrigin(0.5);
    const alan = this.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true });
    alan.on('pointerup', () => {
      if (hangisi === 'ileri' && !this.ileriAcik) return;
      sesCal('tik');
      if (ayar.oncesinde) ayar.oncesinde(this); // ör. Teslim: yeni müşteri için durumu sıfırla
      // İşten tezgâha dönüş (⌂ Tezgâh, ‹ Gelen, ‹ Tezgâha dön) tezgâh görünümünde açılır, pencerede değil (Sueda)
      else if (ayar.sahne === 'Tezgah') this.registry.set('durum', bakisaGec(this.durum, 'tezgah'));
      this.scene.start(ayar.sahne);
    });
    return { kutu, g, yazi, alan };
  }

  /** İleri düğmesini bittiMi()'ye göre açar ya da söndürür. Alt sınıf durum değişince çağırır. */
  ileriyiGuncelle() {
    const onceki = this.ileriAcik;
    this.ileriAcik = this.bittiMi();
    if (onceki === false && this.ileriAcik) sesCal('tamam'); // adım şimdi bitti (ekran açılırken bitmişse çalmaz)
    const { geri, ileri, tezgah } = this.dugmeler;
    for (const d of [geri, tezgah]) {
      if (!d) continue;
      d.g.clear().lineStyle(3, sayiRenk(RENK.cizgi)).strokeRoundedRect(d.kutu.x, d.kutu.y, d.kutu.w, d.kutu.h, 4);
      d.yazi.setColor('#cfc6dc');
    }
    if (ileri) {
      const k = ileri.kutu;
      ileri.g.clear();
      if (this.ileriAcik) {
        ileri.g.fillStyle(sayiRenk(RENK.vurgu)).fillRoundedRect(k.x, k.y, k.w, k.h, 4);
        ileri.yazi.setColor(RENK.zemin).setFontStyle('bold');
        ileri.alan.input.cursor = 'pointer';
      } else {
        ileri.g.lineStyle(3, sayiRenk(RENK.cizgi)).strokeRoundedRect(k.x, k.y, k.w, k.h, 4);
        ileri.yazi.setColor(RENK.bekleyenYazi).setFontStyle('normal');
        ileri.alan.input.cursor = 'default';
      }
    }
  }
}
