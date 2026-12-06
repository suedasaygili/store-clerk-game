// Dükkân: pencerede bekleyen müşteriler, raftaki eşyalar ve gelen tepsisi. Phaser kullanmaz.
// Sueda: müşterilerden gelen eşyalar bir rafa konsun, oradan seçilsin.
import { MUSTERILER, esyaBul } from '../veri/esyalar.js';
import { yeniOyunDurumu } from '../durum/oyunDurumu.js';

export const yeniDukkan = () => ({ pencere: MUSTERILER.map((e) => e.id), raf: [] });

/** Tepsi boş, müşteriler pencerede. */
export const baslangicDurumu = (dukkan = yeniDukkan()) => yeniOyunDurumu(null, dukkan);

/** Penceredeki ilk müşterinin eşyası rafa konur; pencere boşsa değişmez. */
export function penceredenAl(durum) {
  const [ilk, ...kalan] = durum.dukkan.pencere;
  if (!ilk) return durum;
  return { ...durum, dukkan: { pencere: kalan, raf: [...durum.dukkan.raf, ilk] } };
}

/**
 * Raftaki eşya gelen tepsisine alınır ve onun işi sıfırdan başlar. Tepsideki eşyaya başlanmadıysa rafa döner;
 * başlandıysa seçim kilitli, ileti yönlendirir (ceza yok). -> { durum, ileti }
 */
export function raftanSec(durum, id) {
  const { esya, gelen, dukkan } = durum;
  if (esya && gelen.alindi && gelen.basladi) {
    return { durum, ileti: `Önce tepsideki ${esya.ad} bitsin, sonra raftan yenisini al` };
  }
  const raf = dukkan.raf.filter((r) => r !== id);
  if (esya && gelen.alindi) raf.push(esya.id);
  const yeni = yeniOyunDurumu(esyaBul(id), { pencere: dukkan.pencere, raf });
  return { durum: { ...yeni, adim: 1, gelen: { alindi: true, basladi: false } }, ileti: null };
}

/** Eşya müşteriye verildi: tepsi boşalır; pencere ve raf da boşsa yeni müşteriler gelir. */
export function teslimEt(durum) {
  const { pencere, raf } = durum.dukkan;
  return baslangicDurumu(pencere.length || raf.length ? { pencere, raf } : yeniDukkan());
}

const GIT = { 'İncele': 'İncele’ye geç', 'Rün': 'Rün köşesine geç' };

export function tezgahIletisi(durum) {
  const { esya, gelen, dukkan } = durum;
  if (esya && gelen.alindi) {
    const sonraki = esya.akis[1].ad;
    return `${esya.ad} gelen tepsisinde: ${GIT[sonraki] ?? `${sonraki} ›`}`;
  }
  if (dukkan.pencere.length) return 'Müşteri pencerede bekliyor: uzattığı eşyaya tıkla, eşya rafa konur';
  if (dukkan.raf.length) return 'Raftan bir eşya seç: gelen tepsisine konur';
  return 'Dükkân sakin';
}
