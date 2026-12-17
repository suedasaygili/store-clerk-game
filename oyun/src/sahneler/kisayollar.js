// Deneme kısayolları (Sueda: "her seferinde baştan denemek yerine direkt konunun olduğu kısmı test edebilir miyim"):
// bir ekranı, önceki adımlar bitmiş hâlde doğrudan açar (adres: ?ekran=parlat da olur).
import Phaser from 'phaser';
import { RENK, YAZI, SAYI } from '../ayarlar.js';
import { EKRANLAR, hazirDurum, ekranEsyasi, dalgaDurumu, SON_DALGA } from '../durum/hazirDurumlar.js';

const sayiRenk = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;
const ADLAR = {
  incele: 'İncele', sabitle: 'Sabitle', onar: 'Onar', parlat: 'Parlat', ayak: 'Ayak', teslim: 'Teslim', run: 'Rün',
  doldur: 'Doldur', tas: 'Taş yuvası', dikis: 'Dikiş', cekic: 'Çekiç', migfer: 'Miğfer', kolye: 'Kolye', supurge: 'Süpürge', fener: 'Fener', telefon: 'Telefon', halka: 'Halka', bile: 'Bile', musteriler: 'Müşteriler', duzenle: 'Düzenle', oda: 'Arka oda', cati: 'Çatı katı', pet: 'Evcil hayvan', sahiplen: 'Sahiplen',
  'alet-katalog': 'Alet kataloğu', 'altin-kalem': 'Altın kalem', 'buyuk-sunger': 'Büyük sünger', 'ipek-bez': 'İpek bez', paket: 'Paket',
  run21: 'Rün 21', ziyaretci: 'Ziyaretçi', 'kazi-kazan': 'Kazı kazan', 'kristal-hafiza': 'Hafıza', 'uc-sise': 'Üç şişe', 'buyulu-zar': 'Büyülü zar', 'yuksek-alcak': 'Yüksek-alçak', 'iksir-karistir': 'Karıştır', 'sikke-cevir': 'Sikke çevir', 'run-carki': 'Rün çarkı', 'kedi-kupasi': 'Kedi kupası', 'takas-pazarligi': 'Pazarlık', 'yildiz-fali': 'Yıldız falı', 'gitar-koltuk': 'Gitar + koltuk', 'yan-duvar': 'Yan duvar', 'donen-musteri': 'Dönen müşteri', sandik: 'Sandık', 'sandik-dolu': 'Sandık dolu', 'gun-sonu': 'Gün sonu', rehber: 'İlk gün', 'rehber-hazir': 'İlk gün: hazır', acilis: 'Açılış',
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
  const satir = Math.ceil(ekranlar.length / sutun) + 1; // + "Dalga seç" satırı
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
    const yazi = sahne.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, `${ad} ›`, { fontFamily: YAZI, fontSize: '17px', color: RENK.yazi, align: 'center' }).setOrigin(0.5);
    // uzun ad dar düğmeye sığsın: önce küçült, yine sığmazsa iki satır
    for (let boy = 16; yazi.width > kutu.w - 12 && boy >= 13; boy--) yazi.setFontSize(boy);
    if (yazi.width > kutu.w - 12) yazi.setWordWrapWidth(kutu.w - 12).setLineSpacing(-2);
    const alan = sahne.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true })
      .on('pointerup', () => {
        if (!alan.visible) return;
        sahne.registry.set('durum', hazirDurum(ekran, ekranEsyasi(ekran)));
        sahne.scene.start(EKRANLAR[ekran]);
      });
    parcalar.push(g, yazi, alan);
    return { ad, ekran, kutu, gorunur: () => alan.visible };
  });
  // "Dalga seç" (Sueda, 2026-12-07): ‹ Dalga N › — istenen dalgayı/özel müşteriyi beklemeden görmek için.
  // Satır: ilk sütun ‹, ortadaki iki sütun "Dalga N ›" (o dalgayı açar), son sütun ›.
  let dalga = sahne.registry.get('durum')?.dukkan?.hikaye?.dalga ?? 1; // açık olan dalgadan başlar
  const dy = ust + (satir - 1) * (H + ARA);
  const dalgaDugmesi = (ad, sutunNo, genislik, metin, tikla) => {
    const kutu = { x: bolge.x + sutunNo * (w + ARA), y: dy, w: genislik * w + (genislik - 1) * ARA, h: H };
    const g = sahne.add.graphics().fillStyle(sayiRenk(RENK.zemin)).fillRoundedRect(kutu.x, kutu.y, kutu.w, kutu.h, 4)
      .lineStyle(3, sayiRenk(RENK.cizgi)).strokeRoundedRect(kutu.x, kutu.y, kutu.w, kutu.h, 4);
    const yazi = sahne.add.text(kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, metin, { fontFamily: YAZI, fontSize: '17px', color: RENK.yazi }).setOrigin(0.5);
    const alan = sahne.add.zone(kutu.x, kutu.y, kutu.w, kutu.h).setOrigin(0).setInteractive({ useHandCursor: true })
      .on('pointerup', () => { if (alan.visible) tikla(); });
    parcalar.push(g, yazi, alan);
    return { ad, kutu, yazi };
  };
  const orta = dalgaDugmesi('Dalga', 1, 2, '', () => {
    sahne.registry.set('durum', dalgaDurumu(dalga));
    sahne.scene.start('Tezgah', {}); // eski yeniden çizim verisi (bakış, fare) kalmasın
  });
  // Rakam Press Start 2P (KURAL): "Dalga " + sayı + " ›" üç parça, ortalanır
  orta.yazi.setText('Dalga ');
  const sayi = sahne.add.text(0, orta.kutu.y + H / 2 + 1, '', { fontFamily: SAYI, fontSize: '14px', color: RENK.yazi }).setLetterSpacing(1).setOrigin(0, 0.5);
  const ok = sahne.add.text(0, orta.kutu.y + H / 2, ' ›', { fontFamily: YAZI, fontSize: '17px', color: RENK.yazi }).setOrigin(0, 0.5);
  parcalar.push(sayi, ok);
  orta.yazi.setOrigin(0, 0.5);
  orta.metin = () => `Dalga ${sayi.text} ›`;
  const dalgaYaz = () => {
    sayi.setText(String(dalga));
    const x = orta.kutu.x + (orta.kutu.w - orta.yazi.width - sayi.width - ok.width) / 2;
    orta.yazi.setX(x); sayi.setX(x + orta.yazi.width); ok.setX(sayi.x + sayi.width);
  };
  const azalt = dalgaDugmesi('Dalga ‹', 0, 1, '‹', () => { dalga = Math.max(1, dalga - 1); dalgaYaz(); });
  const artir = dalgaDugmesi('Dalga ›', sutun - 1, 1, '›', () => { dalga = Math.min(SON_DALGA, dalga + 1); dalgaYaz(); });
  dalgaYaz();
  for (const d of [azalt, orta, artir]) liste.push({ ad: d.ad, kutu: d.kutu, yazi: () => d.metin?.() ?? d.yazi.text, gorunur: () => d.yazi.visible });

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
