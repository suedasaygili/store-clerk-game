// Deneme kısayolları (Sueda: "her seferinde baştan denemek yerine direkt konunun olduğu kısmı test edebilir miyim"):
// bir ekranı, önceki adımlar bitmiş hâlde doğrudan açar (adres: ?ekran=parlat da olur).
import Phaser from 'phaser';
import { RENK, YAZI } from '../ayarlar.js';
import { EKRANLAR, hazirDurum, ekranEsyasi } from '../durum/hazirDurumlar.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const ADLAR = { incele: 'İncele', sabitle: 'Sabitle', onar: 'Onar', parlat: 'Parlat', ayak: 'Ayak', teslim: 'Teslim', run: 'Rün' };
const H = 48; // dokunmatik için en az 44 px
const ARA = 10;

/** bolge: { x, alt, w } — düğmeler alt kenara dayanır, `sutun` sütunlu ızgara. Kısayol listesini döner. */
export function kisayollariKur(sahne, bolge, sutun = 4) {
  const ekranlar = Object.keys(EKRANLAR);
  const satir = Math.ceil(ekranlar.length / sutun);
  const w = (bolge.w - (sutun - 1) * ARA) / sutun;
  const ust = bolge.alt - satir * H - (satir - 1) * ARA;
  sahne.add.text(bolge.x, ust - 10, 'Deneme kısayolları:', { fontFamily: YAZI, fontSize: '15px', color: RENK.bekleyenYazi }).setOrigin(0, 1);
  return ekranlar.map((ekran, i) => {
    const ad = ADLAR[ekran];
    const kutu = { x: bolge.x + (i % sutun) * (w + ARA), y: ust + Math.floor(i / sutun) * (H + ARA), w, h: H };
    sahne.add.graphics().fillStyle(sayiRenk(RENK.zemin)).fillRoundedRect(kutu.x, kutu.y, kutu.w, kutu.h, 4)
      .lineStyle(3, sayiRenk(RENK.cizgi)).strokeRoundedRect(kutu.x, kutu.y, kutu.w, kutu.h, 4);
    sahne.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, `${ad} ›`, { fontFamily: YAZI, fontSize: '17px', color: RENK.yazi }).setOrigin(0.5);
    sahne.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true })
      .on('pointerup', () => {
        sahne.registry.set('durum', hazirDurum(ekran, ekranEsyasi(ekran)));
        sahne.scene.start(EKRANLAR[ekran]);
      });
    return { ad, ekran, kutu };
  });
}
