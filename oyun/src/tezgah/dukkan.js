// Dükkân: pencerede bekleyen müşteriler, raftaki eşyalar ve gelen tepsisi. Phaser kullanmaz.
// Sueda: müşterilerden gelen eşyalar bir rafa konsun, oradan seçilsin.
import { MUSTERILER, esyaBul } from '../veri/esyalar.js';
import { yeniOyunDurumu, gelenGuncelle } from '../durum/oyunDurumu.js';
import { KOSELER } from './tezgahKurallari.js';
import { musteriSec, VARSAYILAN_MUSTERI, titizlik, titizlikSozu, ton, tonSozleri, sabir, SABIR_SURESI } from '../veri/musteriTipleri.js';

import { YASLI_ORIN, ORIN_MUSTERI, orinGelirMi } from '../veri/ozelMusteriler.js';

const koseAdi = (id) => KOSELER.find((k) => k.id === id).ad.toLocaleLowerCase('tr');

/** Pencerede bütün eşyalar; her eşyayı getiren müşteri rastgele bir tip (Sueda: 130 müşteri tipi). */
export function yeniDukkan(rastgele = Math.random, simdi = Date.now(), hikaye = undefined) {
  const musteriler = Object.fromEntries(MUSTERILER.map((e) => [e.id, musteriSec(rastgele)]));
  if (orinGelirMi(hikaye)) musteriler[YASLI_ORIN.esya] = ORIN_MUSTERI; // özel müşteri (7. adım)
  return {
    pencere: MUSTERILER.map((e) => e.id),
    raf: [],
    musteriler,
    gelis: Object.fromEntries(MUSTERILER.map((e) => [e.id, simdi])), // müşterinin pencereye geldiği an (sabır)
    ...(hikaye ? { hikaye } : {}),
  };
}

/** Oyunun hikâyesi: kaçıncı dalga, Orin kaç kez geldi, kürede görülen müşteri, duvardaki hatıralar. */
export const yeniHikaye = () => ({ dalga: 1, orin: 0, kehanet: null, hatiralar: [] });

/** Eşyayı getiren müşteri { tip, varyant }; kayıt yoksa (eski durum, kısayol) varsayılan. */
export const musteriOf = (durum, esyaId) => durum.dukkan?.musteriler?.[esyaId] ?? VARSAYILAN_MUSTERI;

/** Müşteri sabır süresinden uzun bekledi mi (geldiği andan beri)? Geliş kaydı yoksa hiç sabırsızlanmaz. */
export function sabirsizMi(durum, esyaId, simdi = Date.now()) {
  const gelis = durum.dukkan?.gelis?.[esyaId];
  if (gelis == null) return false;
  return simdi - gelis > SABIR_SURESI[sabir(musteriOf(durum, esyaId).tip)];
}

/** Fişteki söz: müşterinin ton başı + eşyanın sözü + titizlik cümlesi (varsa). */
export function fisSozu(durum) {
  const musteri = musteriOf(durum, durum.esya.id);
  const tz = titizlikSozu(titizlik(musteri.tip));
  if (musteri.ozel === YASLI_ORIN.id) return [YASLI_ORIN.fisSozleri[durum.dukkan.hikaye?.orin ?? 0], tz].filter(Boolean).join(' ');
  return [tonSozleri(ton(musteri.tip)).fisBasi, durum.esya.musteriSozu, tz].filter(Boolean).join(' ');
}

/** Tepsi boş, müşteriler pencerede. */
export const baslangicDurumu = (dukkan = yeniDukkan(Math.random, Date.now(), yeniHikaye())) => yeniOyunDurumu(null, dukkan);

/** Penceredeki ilk müşterinin eşyası rafa konur; pencere boşsa değişmez. */
export function penceredenAl(durum) {
  const [ilk, ...kalan] = durum.dukkan.pencere;
  if (!ilk) return durum;
  return { ...durum, dukkan: { ...durum.dukkan, pencere: kalan, raf: [...durum.dukkan.raf, ilk] } };
}

/**
 * Raftaki eşya gelen tepsisine alınır ve onun işi sıfırdan başlar. Tepsideki eşyaya başlanmadıysa rafa döner;
 * başlandıysa seçim kilitli, ileti yönlendirir (ceza yok). -> { durum, ileti }
 */
export function raftanSec(durum, id) {
  const { esya, gelen, dukkan } = durum;
  if (esya && gelen.alindi && gelen.hazir) return { durum, ileti: `Önce hazır ${esya.ad} müşterisine verilsin` };
  if (esya && gelen.alindi && gelen.basladi) {
    return { durum, ileti: `Önce tepsideki ${esya.ad} bitsin, sonra raftan yenisini al` };
  }
  const raf = dukkan.raf.filter((r) => r !== id);
  if (esya && gelen.alindi) raf.push(esya.id);
  const yeni = yeniOyunDurumu(esyaBul(id), { ...dukkan, pencere: dukkan.pencere, raf });
  return { durum: { ...yeni, adim: 1, bakis: 'tezgah', gelen: { alindi: true, basladi: false, hazir: false, sonSahne: null } }, ileti: null };
}

/** Eşya müşteriye verildi: tepsi boşalır; pencere ve raf da boşsa yeni müşteriler gelir. */
export function teslimEt(durum) {
  const { pencere, raf } = durum.dukkan;
  return baslangicDurumu(pencere.length || raf.length ? durum.dukkan : yeniDukkan());
}

/** Ana ekranda bakılan yer (Sueda: pencere üstte, tezgâh altta). */
export const bakisaGec = (durum, bakis) => ({ ...durum, bakis });

/** İşin son adımı bitti: eşya hazır tepsisine konur, müşterisi pencerede bekler. */
export const hazirla = (durum) => bakisaGec(gelenGuncelle(durum, { hazir: true }), 'tezgah');

/**
 * Tezgâhta bir köşeye tıklandı (Sueda: istasyonlara oyun içinde tıklayıp girilsin).
 * Tepsideki eşya o köşenin eşyasıysa { sahne } (yarıda kaldıysa kaldığı adım); değilse { ileti }.
 */
export function koseHedefi(durum, koseId) {
  const { esya, gelen } = durum;
  if (!esya || !gelen.alindi) return { ileti: 'Önce raftan bir eşya seç' };
  if (gelen.hazir) return { ileti: `${esya.ad} hazır: tepsiden al, müşteriye ver` };
  if (esya.kose !== koseId) return { ileti: `${esya.ad} ${koseAdi(esya.kose)} köşesinde onarılır` };
  return { sahne: gelen.sonSahne ?? esya.akis[1].sahne };
}

/**
 * Tezgâhta bir alete tıklandı (Sueda: tıkladığım istasyona gireyim). Köşe kuralları koseHedefi'ninkiyle aynı;
 * alet, işin en ileri gelinen adımına kadar açılır, sonrası yönlendirir (ceza yok). -> { sahne } | { ileti }
 */
export function aletHedefi(durum, koseId, sahne) {
  const kose = koseHedefi(durum, koseId);
  if (kose.ileti) return kose;
  const { akis } = durum.esya;
  const sira = (s) => akis.findIndex((a) => a.sahne === s);
  const enIleri = Math.max(sira(akis[1].sahne), sira(durum.gelen.enIleri ?? akis[1].sahne), sira(durum.gelen.sonSahne ?? akis[1].sahne));
  if (sira(sahne) > enIleri) return { ileti: `Sırası gelmedi: önce ${akis[enIleri].ad}` };
  return { sahne };
}

export function tezgahIletisi(durum, eldeki = false) {
  const { esya, gelen, dukkan } = durum;
  const tezgahta = durum.bakis === 'tezgah';
  if (esya && gelen.alindi && gelen.hazir) {
    if (eldeki) return tezgahta ? `${esya.ad} elinde: yukarı bak, müşteriye ver` : `${esya.ad} elinde: müşteriye tıkla, ver`;
    return tezgahta ? `${esya.ad} hazır: tepsiden al, müşteriye ver` : `${esya.ad} hazır: tezgâha bak, tepsiden al`;
  }
  if (esya && gelen.alindi) return `${esya.ad} gelen tepsisinde: ${tezgahta ? '' : 'tezgâha bak, '}${koseAdi(esya.kose)} köşesine tıkla`;
  if (tezgahta) return 'Tepsi boş: yukarı bak, raftan bir eşya seç';
  if (dukkan.pencere.length) return 'Müşteri pencerede bekliyor: uzattığı eşyaya tıkla, eşya rafa konur';
  if (dukkan.raf.length) return 'Raftan bir eşya seç: gelen tepsisine konur';
  return 'Dükkân sakin';
}

/** Eli boşken hazır eşyanın müşterisine tıklandı (yönlendirme). */
export const musteriIletisi = (durum) => `Önce hazır tepsisindeki ${belirtme(durum.esya.ad)} al: tezgâha bak`;

/** Türkçe belirtme hâli: "Koruyucu tılsım" → "Koruyucu tılsım’ı", "Kristal küre" → "Kristal küre’yi". */
export function belirtme(ad) {
  const unluler = ad.match(/[aıoueiöü]/gi) ?? ['a'];
  const son = unluler[unluler.length - 1].toLowerCase();
  const ek = { a: 'ı', ı: 'ı', o: 'u', u: 'u', e: 'i', i: 'i', ö: 'ü', ü: 'ü' }[son];
  return /[aıoueiöü]$/i.test(ad) ? `${ad}’y${ek}` : `${ad}’${ek}`;
}
