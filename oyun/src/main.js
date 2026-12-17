import Phaser from 'phaser';
import { GENISLIK, YUKSEKLIK, RENK, YAZI, SAYI, playtestMi } from './ayarlar.js';
import { TezgahSahnesi } from './tezgah/TezgahSahnesi.js';
import { InceleSahnesi } from './aletler/incele/InceleSahnesi.js';
import { SabitleSahnesi } from './aletler/sabitle/SabitleSahnesi.js';
import { OnarSahnesi } from './aletler/onar/OnarSahnesi.js';
import { ParlatSahnesi } from './aletler/parlat/ParlatSahnesi.js';
import { AyakSahnesi } from './aletler/ayak/AyakSahnesi.js';
import { TeslimSahnesi } from './aletler/teslim/TeslimSahnesi.js';
import { RunSahnesi } from './aletler/run/RunSahnesi.js';
import { DoldurSahnesi } from './aletler/doldur/DoldurSahnesi.js';
import { TasSahnesi } from './aletler/tas/TasSahnesi.js';
import { DikisSahnesi } from './aletler/dikis/DikisSahnesi.js';
import { CekicSahnesi } from './aletler/cekic/CekicSahnesi.js';
import { SilSahnesi } from './aletler/sil/SilSahnesi.js';
import { PaketSahnesi } from './aletler/paket/PaketSahnesi.js';
import { Run21Sahnesi } from './miniOyun/run21/Run21Sahnesi.js';
import { KaziKazanSahnesi } from './miniOyun/kaziKazan/KaziKazanSahnesi.js';
import { KristalHafizaSahnesi } from './miniOyun/kristalHafiza/KristalHafizaSahnesi.js';
import { UcSiseSahnesi } from './miniOyun/ucSise/UcSiseSahnesi.js';
import { BuyuluZarSahnesi } from './miniOyun/buyuluZar/BuyuluZarSahnesi.js';
import { YuksekAlcakSahnesi } from './miniOyun/yuksekAlcak/YuksekAlcakSahnesi.js';
import { IksirKaristirSahnesi } from './miniOyun/iksirKaristir/IksirKaristirSahnesi.js';
import { SikkeCevirSahnesi } from './miniOyun/sikkeCevir/SikkeCevirSahnesi.js';
import { RunCarkiSahnesi } from './miniOyun/runCarki/RunCarkiSahnesi.js';
import { KediKupasiSahnesi } from './miniOyun/kediKupasi/KediKupasiSahnesi.js';
import { TakasPazarligiSahnesi } from './miniOyun/takasPazarligi/TakasPazarligiSahnesi.js';
import { YildizFaliSahnesi } from './miniOyun/yildizFali/YildizFaliSahnesi.js';
import { IsikSahnesi } from './aletler/isik/IsikSahnesi.js';
import { HalkaSahnesi } from './aletler/halka/HalkaSahnesi.js';
import { BileSahnesi } from './aletler/bile/BileSahnesi.js';
import { GaleriSahnesi } from './musteri/GaleriSahnesi.js';
import { DuzenleSahnesi } from './dekor/DuzenleSahnesi.js';
import { SandikSahnesi } from './sandik/SandikSahnesi.js';
import { ekranSahnesi, ekranVerisi, hazirDurum, adrestenEkran, ekranEsyasi, adrestenDalga, dalgaDurumu } from './durum/hazirDurumlar.js';
import { baslangicDurumu } from './tezgah/dukkan.js';
import { telefonKabugunuKur } from './telefon/telefon.js';
import { SesSahnesi } from './ses/SesSahnesi.js';
import { AcilisSahnesi } from './acilis/AcilisSahnesi.js';
import { acilisGosterilsinMi } from './acilis/acilisKurallari.js';
import { sesiKur } from './ses/sesMotoru.js';
import { diliKur, cevir } from './dil/etkinDil.js';

diliKur(window); // ?dil=en, kayıtlı seçim ya da tarayıcı dili; İngilizcede her yazı sözlükten çevrilir

// Yazı tipleri yüklenmeden çizersek Phaser yedek yazı tipini kullanır; önce bekle.
async function yaziTipleriniBekle() {
  await Promise.all([
    document.fonts.load(`16px ${YAZI}`),
    document.fonts.load(`700 16px ${YAZI}`), // açılış logosu tuvale kalın yazılır
    document.fonts.load(`12px ${SAYI}`),
  ]);
}

const sahneler = [
  new TezgahSahnesi(),
  new InceleSahnesi(),
  new SabitleSahnesi(),
  new OnarSahnesi(),
  new ParlatSahnesi(),
  new AyakSahnesi(),
  new TeslimSahnesi(),
  new RunSahnesi(),
  new DoldurSahnesi(),
  new TasSahnesi(),
  new DikisSahnesi(),
  new CekicSahnesi(),
  new SilSahnesi(),
  new PaketSahnesi(),
  new Run21Sahnesi(),
  new KaziKazanSahnesi(),
  new KristalHafizaSahnesi(),
  new UcSiseSahnesi(),
  new BuyuluZarSahnesi(),
  new YuksekAlcakSahnesi(),
  new IksirKaristirSahnesi(),
  new SikkeCevirSahnesi(),
  new RunCarkiSahnesi(),
  new KediKupasiSahnesi(),
  new TakasPazarligiSahnesi(),
  new YildizFaliSahnesi(),
  new IsikSahnesi(),
  new HalkaSahnesi(),
  new BileSahnesi(),
  new GaleriSahnesi(),
  new DuzenleSahnesi(),
  new SandikSahnesi(),
  new AcilisSahnesi(),
  new SesSahnesi(), // en sonda: her sahnenin üstünde çizilir (ses düğmesi)
];

sesiKur(window); // müzik ilk dokunuşta başlar; window.__ses testler için
telefonKabugunuKur(window, cevir); // telefonda: yan çevir uyarısı, tam ekran, kaydırma kapalı
await yaziTipleriniBekle();

// Deneme kısayolu: adreste ?ekran=parlat (ya da #ekran=parlat) varsa o ekran, önceki adımlar bitmiş hâlde açılır.
const ekran = playtestMi() ? null : adrestenEkran(window.location.search, window.location.hash); // playtest hep baştan
// "Dalga seç": ?dalga=7 → Tezgâh 7. dalganın başında (önceki dalgalar iyi geçmiş gibi; hatıralar duvarda).
const dalga = ekran || playtestMi() ? null : adrestenDalga(window.location.search, window.location.hash);

const oyun = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'oyun',
  width: GENISLIK,
  height: YUKSEKLIK,
  backgroundColor: RENK.zemin,
  pixelArt: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: sahneler,
  callbacks: { preBoot: (o) => o.registry.set('durum', ekran ? hazirDurum(ekran, ekranEsyasi(ekran)) : dalga ? dalgaDurumu(dalga) : baslangicDurumu()) },
});

// Açılış ekranı (2026-12-17): düz adreste önce imza ve ana menü; kısayollar ve e2e testleri (__acilisiAtla) doğrudan açar.
if (acilisGosterilsinMi({ ekran, dalga, atla: window.__acilisiAtla === true })) {
  oyun.events.once(Phaser.Core.Events.READY, () => {
    oyun.scene.stop('Tezgah');
    oyun.scene.start('Acilis');
  });
}

if (ekran) {
  oyun.events.once(Phaser.Core.Events.READY, () => {
    oyun.scene.stop('Tezgah');
    oyun.scene.start(ekranSahnesi(ekran), ekranVerisi(ekran));
  });
}

// Testlerin oyunun içine bakabilmesi için.
window.__oyun = oyun;
