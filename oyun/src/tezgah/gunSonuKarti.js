// Gün sonu kartı (Sueda 2026-12-11): günün son teslimiyle Tezgâh'a dönünce ortada açılır; kaç tamir, kaç sikke,
// kimler geri geldi. Arkasındaki karartma tıklamaları yutar; "Yeni güne başla ›" kapatır. Parçalar ui kamerasında
// (sahne kameraları kurulmadan eklenir). Tasarım: docs/superpowers/specs/2026-12-11-gun-sonu-design.md
import Phaser from 'phaser';
import { RENK, YAZI, SAYI, GENISLIK, YUKSEKLIK } from '../ayarlar.js';
import { gunSonuSozu, donenYazisi } from './gunSonu.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const P = { x: 400, y: 110, w: 520, h: 400 };
const DERIN = 40;

/** ozet: dukkan.gunSonu ya da null; kapat(): düğmeye basınca sahnenin işlevi. -> { gorunur, bilgi(), tasanlar(), goster(g) } */
export function gunSonuKartiKur(sahne, ozet, kapat) {
  const api = { gorunur: false, parcalar: [], yazilar: {} };
  if (!ozet) { api.goster = () => {}; api.bilgi = () => ({ gorunur: false }); api.tasanlar = () => []; return api; }
  const ekle = (o) => { api.parcalar.push(o.setDepth(DERIN)); return o; };
  // Karartma: kart açıkken arkadaki şerit ve düğmelere tıklama geçmesin
  ekle(sahne.add.rectangle(0, 0, GENISLIK, YUKSEKLIK, 0x000000, 0.55).setOrigin(0).setInteractive());
  ekle(sahne.add.graphics()).fillStyle(sayiRenk(RENK.panel)).fillRoundedRect(P.x, P.y, P.w, P.h, 8)
    .lineStyle(2, sayiRenk(RENK.vurgu)).strokeRoundedRect(P.x, P.y, P.w, P.h, 8);
  const sol = P.x + 28; const sag = P.x + P.w - 28;
  const yazi = (ad, x, y, metin, stil) => { api.yazilar[ad] = ekle(sahne.add.text(x, y, metin, { fontFamily: YAZI, ...stil })); return api.yazilar[ad]; };
  const sayi = (ad, y, metin) => { // rakamlar Press Start 2P (KURAL), sağa yaslı
    api.yazilar[ad] = ekle(sahne.add.text(sag, y + 1, metin, { fontFamily: SAYI, fontSize: '14px', color: RENK.vurgu }).setOrigin(1, 0).setLetterSpacing(1));
  };
  yazi('baslik', sol, P.y + 22, ozet.gun ? `${ozet.gun}. gün bitti` : 'Gün bitti', { fontSize: '26px', color: RENK.vurgu });
  yazi('soz', sol, P.y + 62, gunSonuSozu(ozet.tamir), { fontSize: '18px', color: RENK.yazi });
  const cizgi = ekle(sahne.add.graphics()).lineStyle(1, sayiRenk(RENK.cizgi));
  cizgi.lineBetween(sol, P.y + 100, sag, P.y + 100);
  yazi('tamirEtiket', sol, P.y + 116, 'Tamir edilen eşya', { fontSize: '18px', color: RENK.yazi });
  sayi('tamir', P.y + 118, String(ozet.tamir));
  yazi('sikkeEtiket', sol, P.y + 152, 'Kazanılan sikke', { fontSize: '18px', color: RENK.yazi });
  sayi('sikke', P.y + 154, `+${ozet.sikke}`);
  yazi('donenEtiket', sol, P.y + 194, 'Geri gelenler', { fontSize: '18px', color: RENK.yazi });
  yazi('donenler', sol, P.y + 222, donenYazisi(ozet.donenler), {
    fontSize: '16px', color: ozet.donenler.length ? RENK.yazi : RENK.bekleyenYazi, wordWrap: { width: P.w - 56 }, lineSpacing: 4,
  });
  // Düğme
  api.dugme = { x: P.x + P.w - 28 - 260, y: P.y + P.h - 24 - 52, w: 260, h: 52 };
  const d = api.dugme;
  ekle(sahne.add.graphics()).fillStyle(sayiRenk(RENK.vurgu)).fillRoundedRect(d.x, d.y, d.w, d.h, 4);
  yazi('dugmeYazi', d.x + d.w / 2, d.y + d.h / 2, 'Yeni güne başla ›', { fontSize: '18px', color: RENK.zemin, fontStyle: 'bold' }).setOrigin(0.5);
  ekle(sahne.add.zone(d.x, d.y, d.w, d.h).setOrigin(0).setInteractive({ useHandCursor: true }))
    .on('pointerup', () => { if (api.gorunur) kapat(); });

  api.goster = (g) => { api.gorunur = g; for (const p of api.parcalar) p.setVisible(g); };
  api.bilgi = () => ({
    gorunur: api.gorunur, baslik: api.yazilar.baslik.text, soz: api.yazilar.soz.text, tamir: api.yazilar.tamir.text,
    sikke: api.yazilar.sikke.text, donenler: api.yazilar.donenler.text, dugme: { ...api.dugme },
  });
  /** Kartın dışına ya da düğmenin üstüne taşan yazıların adları (e2e). */
  api.tasanlar = () => Object.entries(api.yazilar).filter(([ad, t]) => {
    const b = t.getBounds();
    const disari = b.left < P.x || b.right > P.x + P.w || b.top < P.y || b.bottom > P.y + P.h;
    const dugmeye = ad !== 'dugmeYazi' && b.bottom > d.y && b.right > d.x;
    return disari || dugmeye;
  }).map(([ad]) => ad);
  api.goster(true);
  return api;
}
