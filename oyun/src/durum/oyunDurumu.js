// Ekranlar arasında taşınan tek durum nesnesi. Hiçbir fonksiyon eski durumu değiştirmez.
import { BASLANGIC_ACISI } from '../aletler/sabitle/sabitleKurallari.js';
import { yeniParlat } from '../aletler/parlat/parlatKurallari.js';
import { halkaBaslangici } from '../aletler/halka/halkaKurallari.js';

// dukkan: pencerede bekleyen müşterilerin ve raftaki eşyaların kimlikleri (Sueda: eşyalar raftan seçilsin).
export function yeniOyunDurumu(esya, dukkan = { pencere: [], raf: [] }) {
  return {
    esya,
    dukkan,
    bakis: 'pencere', // ana ekranda nereye bakılıyor: 'pencere' | 'tezgah'
    adim: 2,
    // alindi: eşya tepside; basladi: üstünde çalışılmaya başlandı; hazir: iş bitti, hazır tepsisinde;
    // sonSahne: yarıda bırakılan iş (köşeye tıklayınca oradan sürer)
    gelen: { alindi: false, basladi: false, hazir: false, sonSahne: null },
    // İncele'siz akışta kusurlar göze görünür: baştan bulunmuş sayılır (Onar/Parlat yalnız bulunanları çizer)
    bulunanlar: esya?.akis && !esya.akis.some((a) => a.sahne === 'Incele') ? (esya.kusurlar ?? []).map((k) => k.id) : [],
    sabitle: { aci: BASLANGIC_ACISI, pedler: false, sikildi: false },
    onar: { eriyenler: {}, parcaTakili: false },
    parlat: yeniParlat(),
    ayak: { dolanlar: [] },
    run: { dolanlar: [] }, // Rün: sırayla yanan rün parçaları (koruyucu tılsım)
    doldur: { seviye: esya?.seviye ?? 1, huni: false }, // Doldur: şişenin dolu oranı, huni ağzında mı
    tas: { yuvada: false, kapali: [] }, // Taş yuvası: taş yuvada mı, kapanan tırnaklar (sırasıyla)
    dikis: { iplik: false, dikilenler: [] }, // Dikiş: iğnede iplik var mı, dikilen delikler (sırasıyla)
    cekic: { duzelenler: [] }, // Çekiç: göçüğün kenarında düzelen noktalar
    sil: { asinma: [] }, // Sil: lanet rününün her parçası ne kadar silindi (0–1)
    isik: { fenerde: [], agda: null }, // Işık topla: fenere giren ateşböcekleri, ağdaki böcek
    halka: { acilar: halkaBaslangici(esya), kilitli: [] }, // Halka hizala: halkaların açısı (0 = kuzey), yerine oturanlar
    bile: { yol: 0, bilenen: 0, cizildi: false }, // Bile: bu darbede sürtülen yol (px), bilenen bölüm, bu darbede çentik açıldı mı
    hasarlar: [],
  };
}

export function adimaGec(durum, adim) {
  return { ...durum, adim };
}

export function gelenGuncelle(durum, degisiklik) {
  return { ...durum, gelen: { ...durum.gelen, ...degisiklik } };
}

export function sabitleGuncelle(durum, degisiklik) {
  return { ...durum, sabitle: { ...durum.sabitle, ...degisiklik } };
}

export function onarGuncelle(durum, degisiklik) {
  return { ...durum, onar: { ...durum.onar, ...degisiklik } };
}

export function parlatGuncelle(durum, degisiklik) {
  return { ...durum, parlat: { ...durum.parlat, ...degisiklik } };
}

export function ayakGuncelle(durum, degisiklik) {
  return { ...durum, ayak: { ...durum.ayak, ...degisiklik } };
}

export function doldurGuncelle(durum, degisiklik) {
  return { ...durum, doldur: { ...durum.doldur, ...degisiklik } };
}

export function tasGuncelle(durum, degisiklik) {
  return { ...durum, tas: { ...durum.tas, ...degisiklik } };
}

export function dikisGuncelle(durum, degisiklik) {
  return { ...durum, dikis: { ...durum.dikis, ...degisiklik } };
}

export function cekicGuncelle(durum, degisiklik) {
  return { ...durum, cekic: { ...durum.cekic, ...degisiklik } };
}

export function silGuncelle(durum, degisiklik) {
  return { ...durum, sil: { ...durum.sil, ...degisiklik } };
}

export function isikGuncelle(durum, degisiklik) {
  return { ...durum, isik: { ...durum.isik, ...degisiklik } };
}

export function halkaGuncelle(durum, degisiklik) {
  return { ...durum, halka: { ...durum.halka, ...degisiklik } };
}

export function bileGuncelle(durum, degisiklik) {
  return { ...durum, bile: { ...durum.bile, ...degisiklik } };
}

export function runGuncelle(durum, degisiklik) {
  return { ...durum, run: { ...durum.run, ...degisiklik } };
}

// hasar: 'catlak-buyudu' (fazla sıkma) ya da { tur: 'asiri-isi', boylam, enlem } (Onar'da aşırı ısı)
// ya da { tur: 'cizik', boylam, enlem } (Parlat'ta fazla ovma) ya da { tur: 'tasma' } (Doldur'da taşırma)
// ya da { tur: 'egri' } (Taş yuvasında tırnakları yan yana kapatma) ya da { tur: 'gevsek' } (Dikişte delik atlama)
// ya da { tur: 'cekic-izi' } (Çekiçte sert vuruş) ya da { tur: 'kasa-cizik', halka } (Halkayı çok hızlı çevirme) ya da { tur: 'centik' } (Bile'de dik açı)
export function hasarEkle(durum, hasar) {
  return { ...durum, hasarlar: [...durum.hasarlar, hasar] };
}
