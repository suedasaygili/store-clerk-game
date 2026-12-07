// Deneme kısayolları (Sueda: "her seferinde baştan denemek yerine direkt konunun olduğu kısmı test edebilir miyim"):
// bir ekranı, önceki adımlar bitmiş hâlde doğrudan açar (adres: ?ekran=parlat da olur).
import Phaser from 'phaser';
import { RENK, YAZI } from '../ayarlar.js';
import { EKRANLAR, hazirDurum, ekranEsyasi } from '../durum/hazirDurumlar.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const ADLAR = {
  incele: 'İncele', sabitle: 'Sabitle', onar: 'Onar', parlat: 'Parlat', ayak: 'Ayak', teslim: 'Teslim', run: 'Rün',
  doldur: 'Doldur', tas: 'Taş yuvası', dikis: 'Dikiş', cekic: 'Çekiç', migfer: 'Miğfer', kolye: 'Kolye', musteriler: 'Müşteriler',
};
const H = 48; // dokunmatik için en az 44 px
const ARA = 10;

/**
 * bolge: { x, alt, w } — düğmeler alt kenara dayanır, `sutun` sütunlu ızgara. dugme: kısayolları açıp kapatan
 * düğmenin kutusu. Kısayollar başta gizli (Sueda: oyunda müşteriye tıklamadan eşya gelmesin).
 * Kısayol listesini döner; her birinin gorunur() işlevi var.
 */
export function kisayollariKur(sahne, bolge, dugme, sutun = 4, { zemin = false } = {}) {
  const ekranlar = Object.keys(EKRANLAR);
  const satir = Math.ceil(ekranlar.length / sutun);
  const w = (bolge.w - (sutun - 1) * ARA) / sutun;
  const ust = bolge.alt - satir * H - (satir - 1) * ARA;
  const parcalar = [];
  if (zemin) { // sahnenin üstünde açılınca arkası okunaklı olsun
    parcalar.push(sahne.add.graphics().fillStyle(sayiRenk(RENK.panel)).fillRoundedRect(bolge.x - 14, ust - 44, bolge.w + 28, bolge.alt - ust + 58, 6)
      .lineStyle(2, sayiRenk(RENK.cizgi)).strokeRoundedRect(bolge.x - 14, ust - 44, bolge.w + 28, bolge.alt - ust + 58, 6));
  }
  parcalar.push(sahne.add.text(bolge.x, ust - 10, 'Deneme kısayolları (yalnızca denemek için):', { fontFamily: YAZI, fontSize: '15px', color: RENK.bekleyenYazi }).setOrigin(0, 1));
  const liste = ekranlar.map((ekran, i) => {
    const ad = ADLAR[ekran];
    const kutu = { x: bolge.x + (i % sutun) * (w + ARA), y: ust + Math.floor(i / sutun) * (H + ARA), w, h: H };
    const g = sahne.add.graphics().fillStyle(sayiRenk(RENK.zemin)).fillRoundedRect(kutu.x, kutu.y, kutu.w, kutu.h, 4)
      .lineStyle(3, sayiRenk(RENK.cizgi)).strokeRoundedRect(kutu.x, kutu.y, kutu.w, kutu.h, 4);
    const yazi = sahne.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, `${ad} ›`, { fontFamily: YAZI, fontSize: '17px', color: RENK.yazi }).setOrigin(0.5);
    const alan = sahne.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true })
      .on('pointerup', () => {
        if (!alan.visible) return;
        sahne.registry.set('durum', hazirDurum(ekran, ekranEsyasi(ekran)));
        sahne.scene.start(EKRANLAR[ekran]);
      });
    parcalar.push(g, yazi, alan);
    return { ad, ekran, kutu, gorunur: () => alan.visible };
  });
  const goster = (acik) => {
    for (const p of parcalar) p.setVisible(acik);
    dugmeYazi.setText(acik ? 'Deneme kısayolları ▾' : 'Deneme kısayolları ▸');
  };
  sahne.add.graphics().lineStyle(2, sayiRenk(RENK.cizgi)).strokeRoundedRect(dugme.x, dugme.y, dugme.w, dugme.h, 4);
  const dugmeYazi = sahne.add.text(dugme.x + dugme.w / 2, dugme.y + dugme.h / 2, '', { fontFamily: YAZI, fontSize: '15px', color: RENK.bekleyenYazi }).setOrigin(0.5);
  let acik = false;
  sahne.add.zone(dugme.x, dugme.y, dugme.w, dugme.h).setOrigin(0).setInteractive({ useHandCursor: true })
    .on('pointerup', () => { acik = !acik; goster(acik); });
  goster(false);
  return liste;
}
