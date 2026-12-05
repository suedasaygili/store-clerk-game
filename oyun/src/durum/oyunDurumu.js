// Ekranlar arasında taşınan tek durum nesnesi. Hiçbir fonksiyon eski durumu değiştirmez.
import { BASLANGIC_ACISI } from '../aletler/sabitle/sabitleKurallari.js';
import { yeniParlat } from '../aletler/parlat/parlatKurallari.js';

export function yeniOyunDurumu(esya) {
  return {
    esya,
    adim: 2,
    gelen: { alindi: false }, // Tezgâh: müşterinin uzattığı eşya alındı mı
    bulunanlar: [],
    sabitle: { aci: BASLANGIC_ACISI, pedler: false, sikildi: false },
    onar: { eriyenler: {}, parcaTakili: false },
    parlat: yeniParlat(),
    ayak: { dolanlar: [] },
    run: { dolanlar: [] }, // Rün: sırayla yanan rün parçaları (koruyucu tılsım)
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

export function runGuncelle(durum, degisiklik) {
  return { ...durum, run: { ...durum.run, ...degisiklik } };
}

// hasar: 'catlak-buyudu' (fazla sıkma) ya da { tur: 'asiri-isi', boylam, enlem } (Onar'da aşırı ısı)
// ya da { tur: 'cizik', boylam, enlem } (Parlat'ta fazla ovma)
export function hasarEkle(durum, hasar) {
  return { ...durum, hasarlar: [...durum.hasarlar, hasar] };
}
