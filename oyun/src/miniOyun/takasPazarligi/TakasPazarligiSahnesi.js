// Takas pazarlığı ekranı (mini oyun 11, 2026-12-09): solda ziyaretçi ve tezgâhta kristal biblo, konuşma balonu;
// sağda fiyat (− / +), "Teklif et ›", teklif geçmişi, sonuç, ödül. Yüz ifadesi tepkiyi gösterir.
import Phaser from 'phaser';
import { GENISLIK, ALAN, PANEL, RENK, YAZI, SAYI } from '../../ayarlar.js';
import { TAKAS, yeniOyun, fiyatDegis, teklifEt, oyunBittiMi, oyunOdulu } from './takasPazarligiKurallari.js';
import { sembolDokusu } from '../kaziKazan/kaziKazanCiz.js';
import { sikkeEkle } from '../ziyaretciKurallari.js';
import { musteriDokusu } from '../../tezgah/tezgahCiz.js';
import { bakisaGec } from '../../tezgah/dukkan.js';
import { PIKSEL } from '../../aletler/incele/kureCiz.js';
import { sikkeKoy } from '../../tezgah/sikkeCiz.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const IFADE = { yakin: 'memnun', uzak: 'sabirsiz', kabul: 'mutlu' };
const SOZ = { yakin: 'Hmm… neredeyse.', uzak: 'Olmaz! Çok pahalı.', kabul: 'Anlaştık!' };

export class TakasPazarligiSahnesi extends Phaser.Scene {
  constructor() { super('TakasPazarligi'); }

  get durum() { return this.registry.get('durum'); }

  create() {
    this.oduluVerildi = false;
    this.oyun = yeniOyun();
    this.tip = this.durum.dukkan?.ziyaretci?.tip ?? { tip: 'insan-cadi', varyant: 0 };
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.panel)).fillRect(0, 0, GENISLIK, 640);
    g.fillStyle(sayiRenk(RENK.cizgi)).fillRect(0, 64, GENISLIK, 4).fillRect(PANEL.x - 6, ALAN.y, 4, ALAN.h);
    g.fillStyle(0x1a1424).fillRect(ALAN.x, ALAN.y, ALAN.w, ALAN.h);
    g.fillStyle(0x2a1e3a).fillRect(ALAN.x + 40, ALAN.y + 40, 360, 340);
    // tezgâh
    g.fillStyle(0x8a5a30).fillRect(ALAN.x, ALAN.y + 380, ALAN.w, 12);
    g.fillStyle(0x5a3a1a).fillRect(ALAN.x, ALAN.y + 392, ALAN.w, ALAN.h - 392);
    this.add.text(16, 32, 'TAKAS PAZARLIĞI · fiyatı sen söyle', { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu }).setOrigin(0, 0.5);
    this.sikkeYazisi = this.add.text(GENISLIK - 24, 32, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu }).setOrigin(1, 0.5);
    this.sikkeResmi = sikkeKoy(this, 0, 20, 1);
    this.ziyaretci = this.add.image(ALAN.x + 220, ALAN.y + 380, musteriDokusu(this, this.tip, 'normal')).setOrigin(0.5, 1).setScale(PIKSEL);
    // biblo: kristal, küçük ahşap kaide
    g.fillStyle(0x3a2410).fillRect(ALAN.x + 540, ALAN.y + 364, 120, 16);
    this.add.image(ALAN.x + 600, ALAN.y + 322, sembolDokusu(this, 'kristal')).setScale(5);
    this.add.text(ALAN.x + 600, ALAN.y + 410, 'Kristal biblo', { fontFamily: YAZI, fontSize: '16px', color: '#e8d8b0' }).setOrigin(0.5, 0);
    // balon
    this.balon = this.add.graphics();
    this.balonYazisi = this.add.text(ALAN.x + 470, ALAN.y + 120, '', { fontFamily: YAZI, fontSize: '20px', color: '#2a1440', align: 'center', wordWrap: { width: 220 } }).setOrigin(0.5);
    this.paneliKur();
    this.ciz();
  }

  /** Oyunu değiştirir (testler için). */
  oyunuKur(o) { this.oyun = o; this.ciz(); }

  degis(yon) { const o = this.oyun; this.oyun = fiyatDegis(o, yon); if (this.oyun !== o) this.ciz(); }

  teklif() { const o = this.oyun; this.oyun = teklifEt(o); if (this.oyun !== o) this.ciz(); }

  don() {
    this.registry.set('durum', bakisaGec(this.durum, 'pencere'));
    this.scene.start('Tezgah');
  }

  paneliKur() {
    const x = PANEL.x + 24;
    let y = ALAN.y + 24;
    this.add.text(x, y, 'KURAL', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    y += 30;
    this.add.text(x, y, `Ziyaretçi bibloyu istiyor ama aklında bir üst sınır var. ${TAKAS.teklif} teklif hakkın var; yüzünü oku.`, { fontFamily: YAZI, fontSize: '17px', color: '#cfc6dc', wordWrap: { width: PANEL.w - 48 }, lineSpacing: 4 });
    y += 76;
    this.dugmeler = {};
    const dugme = (ad, etiket, kutu, yap) => {
      const cizim = this.add.graphics();
      const yazi = this.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, etiket, { fontFamily: YAZI, fontSize: '20px', color: RENK.yazi }).setOrigin(0.5);
      this.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', yap);
      this.dugmeler[ad] = { kutu, cizim, yazi };
    };
    dugme('eksi', '−', { x, y, w: 64, h: 52 }, () => this.degis(-1));
    this.fiyatYazisi = this.add.text(x + 64 + 60, y + 26, '', { fontFamily: SAYI, fontSize: '22px', color: '#ffd860' }).setOrigin(0.5);
    dugme('arti', '+', { x: x + 184, y, w: 64, h: 52 }, () => this.degis(1));
    dugme('teklif', 'Teklif et ›', { x: x + 264, y, w: 192, h: 52 }, () => this.teklif());
    y += 72;
    this.gecmisYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '17px', color: '#cfc6dc', lineSpacing: 6 });
    y += 104;
    this.iletiYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '19px', color: '#cfc6dc', wordWrap: { width: PANEL.w - 48 } });
    y += 36;
    this.odulYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '17px', color: RENK.vurgu });
    this.odulSayisi = this.add.text(x, y + 3, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu });
    dugme('don', 'Tezgâha dön ›', { x: PANEL.x + PANEL.w - 24 - 240, y: ALAN.y + ALAN.h - 24 - 52, w: 240, h: 52 }, () => this.don());
  }

  ciz() {
    const o = this.oyun;
    const bitti = oyunBittiMi(o);
    if (bitti && !this.oduluVerildi) {
      this.oduluVerildi = true;
      this.odul = oyunOdulu(o);
      this.registry.set('durum', sikkeEkle(this.durum, this.odul));
    }
    const son = o.teklifler[o.teklifler.length - 1];
    const ifade = o.hal === 'gitti' ? 'uzgun' : son ? IFADE[son.tepki] : 'normal';
    this.ziyaretci.setTexture(musteriDokusu(this, this.tip, ifade));
    const soz = o.hal === 'gitti' ? 'Yazık… başka zaman.' : son ? SOZ[son.tepki] : 'Bu biblo ne kadar?';
    this.balon.clear();
    this.balon.fillStyle(0xf4ead0).fillRoundedRect(ALAN.x + 340, ALAN.y + 76, 260, 88, 10);
    this.balon.fillTriangle(ALAN.x + 350, ALAN.y + 150, ALAN.x + 380, ALAN.y + 160, ALAN.x + 320, ALAN.y + 190);
    this.balonYazisi.setText(soz);
    this.fiyatYazisi.setText(String(o.fiyat));
    const TEPKI_ADI = { yakin: 'neredeyse', uzak: 'olmaz', kabul: 'kabul' };
    this.gecmisYazisi.setText(o.teklifler.length ? o.teklifler.map((t, i) => `${i + 1}. teklif ${t.fiyat} → ${TEPKI_ADI[t.tepki]}`).join('\n') : 'Henüz teklif yok');
    const acik = !bitti;
    for (const [ad, dolu] of [['eksi', acik], ['arti', acik], ['teklif', acik], ['don', bitti]]) {
      const d = this.dugmeler[ad];
      d.cizim.clear();
      if (dolu) {
        d.cizim.fillStyle(sayiRenk(RENK.vurgu)).fillRoundedRect(d.kutu.x, d.kutu.y, d.kutu.w, d.kutu.h, 4);
        d.yazi.setColor(RENK.zemin).setFontStyle('bold');
      } else {
        d.cizim.lineStyle(3, sayiRenk(RENK.cizgi)).strokeRoundedRect(d.kutu.x, d.kutu.y, d.kutu.w, d.kutu.h, 4);
        d.yazi.setColor(ad === 'don' ? '#cfc6dc' : RENK.bekleyenYazi).setFontStyle('normal');
      }
    }
    let ileti = `Kalan teklif: ${TAKAS.teklif - o.teklifler.length}`;
    if (o.hal === 'anlasma') ileti = `Sattın! ${o.fiyat} sikke`;
    if (o.hal === 'gitti') ileti = `Ziyaretçi gitti (en çok ${o.sinir} verirdi)`;
    this.iletiYazisi.setText(ileti);
    if (bitti) {
      this.odulYazisi.setText('Ödül:');
      this.odulSayisi.setX(this.odulYazisi.x + this.odulYazisi.width + 12).setText(`+${this.odul}`);
    } else { this.odulYazisi.setText('Ne kadar yüksek, o kadar iyi · bedeli yok'); this.odulSayisi.setText(''); }
    const s = this.durum.dukkan?.sikke ?? 0;
    this.sikkeYazisi.setText(String(s));
    this.sikkeResmi.resim.setX(this.sikkeYazisi.x - this.sikkeYazisi.width - 12 - this.sikkeResmi.boy);
  }
}
