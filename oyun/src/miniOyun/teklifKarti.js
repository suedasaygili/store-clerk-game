// Ziyaretçinin teklif kartı (mini oyunlar, 2026-12-09): pencereye tıklayınca açılır. "Oyna ›" oyunu açar,
// "Şimdi değil" ziyaretçiyi gönderir (bedeli yok). Parçalar sahne kameraları kurulmadan eklenir (ui kamerasında kalır).
import Phaser from 'phaser';
import { RENK, YAZI, SAYI } from '../ayarlar.js';
import { ODUL, miniOyunBul } from './ziyaretciKurallari.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const P = { x: 380, y: 150, w: 560, h: 300 };
const DERIN = 30;

/** ziyaretci: dukkan.ziyaretci; oyna(), reddet(): sahnenin işlevleri. -> { goster(g), gorunur, oyna, reddet (kutular), soz } */
export function teklifKartiKur(sahne, ziyaretci, { oyna, reddet }) {
  const api = { gorunur: false, oyna: null, reddet: null, soz: '', parcalar: [] };
  const oyun = ziyaretci && miniOyunBul(ziyaretci.oyun);
  if (!oyun) { api.goster = () => {}; return api; }
  const ekle = (o) => { api.parcalar.push(o.setDepth(DERIN)); return o; };
  ekle(sahne.add.graphics()).fillStyle(sayiRenk(RENK.panel)).fillRoundedRect(P.x, P.y, P.w, P.h, 8)
    .lineStyle(2, sayiRenk(RENK.vurgu)).strokeRoundedRect(P.x, P.y, P.w, P.h, 8);
  ekle(sahne.add.text(P.x + 24, P.y + 20, 'Bir ziyaretçi', { fontFamily: YAZI, fontSize: '15px', color: RENK.vurgu }).setLetterSpacing(1));
  api.soz = `"Elimde tamir edilecek bir şey yok, ama ${oyun.davet ?? `bir el ${oyun.ad} oynayalım mı`}? ${oyun.odulSozu ?? `Kazanırsan ${ODUL.kazandi} sikke senin.`}"`;
  ekle(sahne.add.text(P.x + 24, P.y + 54, api.soz, { fontFamily: YAZI, fontSize: '20px', color: RENK.yazi, wordWrap: { width: P.w - 48 }, lineSpacing: 6 }));
  ekle(sahne.add.text(P.x + 24, P.y + 170, 'Kaybetmenin bedeli yok.', { fontFamily: YAZI, fontSize: '16px', color: RENK.bekleyenYazi }));
  const dugme = (ad, etiket, x, dolu, yap) => {
    const kutu = { x, y: P.y + P.h - 24 - 52, w: 240, h: 52 };
    const g = ekle(sahne.add.graphics());
    if (dolu) g.fillStyle(sayiRenk(RENK.vurgu)).fillRoundedRect(kutu.x, kutu.y, kutu.w, kutu.h, 4);
    else g.lineStyle(2, sayiRenk(RENK.cizgi)).strokeRoundedRect(kutu.x, kutu.y, kutu.w, kutu.h, 4);
    ekle(sahne.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, etiket, { fontFamily: YAZI, fontSize: '18px', color: dolu ? RENK.zemin : RENK.yazi, fontStyle: dolu ? 'bold' : 'normal' }).setOrigin(0.5));
    ekle(sahne.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true }))
      .on('pointerup', () => { if (api.gorunur) yap(); });
    api[ad] = kutu;
  };
  dugme('reddet', 'Şimdi değil', P.x + 24, false, reddet);
  dugme('oyna', 'Oyna ›', P.x + P.w - 24 - 240, true, oyna);
  api.goster = (g) => { api.gorunur = g; for (const p of api.parcalar) p.setVisible(g); };
  api.goster(false);
  return api;
}
