// Kedi kupası ekranı (mini oyun 10, 2026-12-09): masada 7 kupa, evcil hayvan birinin altında. Kupaya tıkla: kalkar.
// Boşsa kuyruk yön gösterir, öbür yandaki kupalar soluklaşır. 3 hak. Sağda panel: kalan hak, sonuç, ödül, Tezgâha dön.
import Phaser from 'phaser';
import { GENISLIK, ALAN, PANEL, RENK, YAZI, SAYI } from '../../ayarlar.js';
import { KUPA, yeniOyun, kaldir, aciktaMi, ipucu, oyunBittiMi, oyunSonucu } from './kediKupasiKurallari.js';
import { kupaDokusu, kuyrukCiz, KUPA_CIZIM } from './kediKupasiCiz.js';
import { petDokusu, PALETLER } from '../../pet/petCiz.js';
import { yeniPet, PET_BOY } from '../../pet/petKurallari.js';
import { ODUL, oduluVer } from '../ziyaretciKurallari.js';
import { bakisaGec } from '../../tezgah/dukkan.js';
import { sikkeKoy } from '../../tezgah/sikkeCiz.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const PET_OLCEK = 4;
const MASA_Y = 400; // kupaların alt kenarı (alanda)

export class KediKupasiSahnesi extends Phaser.Scene {
  constructor() { super('KediKupasi'); }

  get durum() { return this.registry.get('durum'); }

  create() {
    this.oduluVerildi = false;
    this.oyun = yeniOyun();
    this.pet = this.durum.dukkan?.pet ?? yeniPet('kedi', 'tekir');
    const ad = this.pet.ad ?? { kedi: 'Kedi', kopek: 'Köpek', kurbaga: 'Kurbağa' }[this.pet.tur];
    this.petAdi = ad;
    const g = this.add.graphics();
    g.fillStyle(sayiRenk(RENK.panel)).fillRect(0, 0, GENISLIK, 640);
    g.fillStyle(sayiRenk(RENK.cizgi)).fillRect(0, 64, GENISLIK, 4).fillRect(PANEL.x - 6, ALAN.y, 4, ALAN.h);
    g.fillStyle(0x1a1424).fillRect(ALAN.x, ALAN.y, ALAN.w, ALAN.h);
    g.fillStyle(0x5a3a1a).fillRect(ALAN.x + 20, ALAN.y + MASA_Y, ALAN.w - 40, 20);
    g.fillStyle(0x8a5a30).fillRect(ALAN.x + 20, ALAN.y + MASA_Y, ALAN.w - 40, 5);
    g.fillStyle(0x3a2410).fillRect(ALAN.x + 20, ALAN.y + MASA_Y + 20, ALAN.w - 40, 60);
    this.add.text(16, 32, `${this.petAdi.toLocaleUpperCase('tr')} NEREDE? · kupa oyunu`, { fontFamily: YAZI, fontSize: '18px', color: RENK.vurgu }).setOrigin(0, 0.5);
    this.sikkeYazisi = this.add.text(GENISLIK - 24, 32, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu }).setOrigin(1, 0.5);
    this.sikkeResmi = sikkeKoy(this, 0, 20, 1);
    const boy = PET_BOY[this.pet.tur];
    this.petResmi = this.add.image(0, ALAN.y + MASA_Y, petDokusu(this, this.pet.tur, this.pet.renk, 'otur', 0)).setOrigin(0.5, 1).setScale(PET_OLCEK).setVisible(false);
    this.petBoy = boy;
    this.kuyruk = this.add.graphics();
    this.kupalar = Array.from({ length: KUPA.kupa }, (_, i) => {
      const k = this.kupaKutusu(i);
      return this.add.image(k.x + k.w / 2, k.y + k.h, kupaDokusu(this)).setOrigin(0.5, 1).setScale(KUPA_CIZIM.olcek)
        .setInteractive({ useHandCursor: true }).on('pointerup', () => this.kaldir(i));
    });
    this.paneliKur();
    this.ciz();
  }

  /** i. kupanın masadaki (kalkmamış) dikdörtgeni, ekranda. */
  kupaKutusu(i) {
    const w = KUPA_CIZIM.w * KUPA_CIZIM.olcek; const h = KUPA_CIZIM.h * KUPA_CIZIM.olcek; const ara = 24;
    const x = ALAN.x + (ALAN.w - (KUPA.kupa * w + (KUPA.kupa - 1) * ara)) / 2 + i * (w + ara);
    return { x, y: ALAN.y + MASA_Y - h, w, h };
  }

  /** Oyunu değiştirir (testler için). */
  oyunuKur(o) { this.oyun = o; this.ciz(); }

  kaldir(i) { const o = this.oyun; this.oyun = kaldir(o, i); if (this.oyun !== o) this.ciz(); }

  don() {
    this.registry.set('durum', bakisaGec(this.durum, 'pencere'));
    this.scene.start('Tezgah');
  }

  paneliKur() {
    const x = PANEL.x + 24;
    let y = ALAN.y + 24;
    this.add.text(x, y, 'KURAL', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1);
    y += 30;
    this.add.text(x, y, `${this.petAdi} kupalardan birinin altına saklandı. ${KUPA.hak} kupa kaldırabilirsin; boşsa iz hangi yana gideceğini gösterir.`, { fontFamily: YAZI, fontSize: '17px', color: '#cfc6dc', wordWrap: { width: PANEL.w - 48 }, lineSpacing: 4 });
    y += 100;
    this.hakYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '18px', color: '#cfc6dc' });
    y += 44;
    this.iletiYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '19px', color: '#cfc6dc', wordWrap: { width: PANEL.w - 48 } });
    y += 64;
    this.odulYazisi = this.add.text(x, y, '', { fontFamily: YAZI, fontSize: '17px', color: RENK.vurgu });
    this.odulSayisi = this.add.text(x, y + 3, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu });
    const kutu = { x: PANEL.x + PANEL.w - 24 - 240, y: ALAN.y + ALAN.h - 24 - 52, w: 240, h: 52 };
    const cizim = this.add.graphics();
    const yazi = this.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, 'Tezgâha dön ›', { fontFamily: YAZI, fontSize: '17px', color: RENK.yazi }).setOrigin(0.5);
    this.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerup', () => this.don());
    this.dugmeler = { don: { kutu, cizim, yazi } };
  }

  ciz() {
    const o = this.oyun;
    const bitti = oyunBittiMi(o);
    const sonuc = oyunSonucu(o);
    if (bitti && !this.oduluVerildi) {
      this.oduluVerildi = true;
      this.odul = ODUL[sonuc];
      this.registry.set('durum', oduluVer(this.durum, sonuc));
    }
    // Kupalar: kaldırılanlar havada; bitince hayvanın kupası da kalkar; ipucu dışındakiler soluk
    this.kupalar.forEach((r, i) => {
      const k = this.kupaKutusu(i);
      const kalkik = o.kaldirilan.includes(i) || (bitti && i === o.yer);
      r.setY(k.y + k.h - (kalkik ? 110 : 0));
      r.setAlpha(!bitti && !aciktaMi(o, i) && !kalkik ? 0.35 : 1);
    });
    const yk = this.kupaKutusu(o.yer);
    this.petResmi.setX(yk.x + yk.w / 2).setVisible(bitti);
    // Kuyruk: ipucu yönündeki aralığın kenarından çıkar
    this.kuyruk.clear();
    const yon = !bitti ? ipucu(o) : null;
    if (yon) {
      const renk = PALETLER[this.pet.tur][this.pet.renk].orta;
      const kenar = this.kupaKutusu(yon === 'sag' ? o.ust : o.alt);
      kuyrukCiz(this.kuyruk, yon === 'sag' ? kenar.x + kenar.w - 4 : kenar.x - 1, ALAN.y + MASA_Y - 12, yon, renk);
    }
    this.hakYazisi.setText(`Kalan hak: ${KUPA.hak - o.kaldirilan.length}`);
    const iz = this.pet.tur === 'kurbaga' ? 'Vırak sesi' : 'Kuyruk';
    let ileti;
    if (o.hal === 'bulundu') ileti = sonuc === 'kazandi' ? `Buldun! ${this.petAdi} çok şaşırdı` : `Son hakta buldun! (${this.petAdi} sevindi)`;
    else if (o.hal === 'bitti') ileti = `${this.petAdi} buradaymış!`;
    else if (yon) ileti = `Boş! ${iz} ${yon === 'sag' ? 'sağdan' : 'soldan'} geliyor`;
    else ileti = 'Bir kupa kaldır';
    this.iletiYazisi.setText(ileti);
    const d = this.dugmeler.don;
    d.cizim.clear();
    if (bitti) {
      d.cizim.fillStyle(sayiRenk(RENK.vurgu)).fillRoundedRect(d.kutu.x, d.kutu.y, d.kutu.w, d.kutu.h, 4);
      d.yazi.setColor(RENK.zemin).setFontStyle('bold');
    } else {
      d.cizim.lineStyle(3, sayiRenk(RENK.cizgi)).strokeRoundedRect(d.kutu.x, d.kutu.y, d.kutu.w, d.kutu.h, 4);
      d.yazi.setColor('#cfc6dc').setFontStyle('normal');
    }
    if (bitti) {
      this.odulYazisi.setText('Ödül:');
      this.odulSayisi.setX(this.odulYazisi.x + this.odulYazisi.width + 12).setText(`+${this.odul}`);
    } else { this.odulYazisi.setText(`İlk iki kupada +${ODUL.kazandi} · üçüncüde +${ODUL.berabere}`); this.odulSayisi.setText(''); }
    const s = this.durum.dukkan?.sikke ?? 0;
    this.sikkeYazisi.setText(String(s));
    this.sikkeResmi.resim.setX(this.sikkeYazisi.x - this.sikkeYazisi.width - 12 - this.sikkeResmi.boy);
  }
}
