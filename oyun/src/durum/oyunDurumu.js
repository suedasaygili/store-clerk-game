// Ekranlar arasında taşınan tek durum nesnesi. Hiçbir fonksiyon eski durumu değiştirmez.
import { BASLANGIC_ACISI } from '../aletler/sabitle/sabitleKurallari.js';

export function yeniOyunDurumu(esya) {
  return {
    esya,
    adim: 2,
    bulunanlar: [],
    sabitle: { aci: BASLANGIC_ACISI, pedler: false, sikildi: false },
    onar: { eriyenler: {}, parcaTakili: false },
    hasarlar: [],
  };
}

export function adimaGec(durum, adim) {
  return { ...durum, adim };
}

export function sabitleGuncelle(durum, degisiklik) {
  return { ...durum, sabitle: { ...durum.sabitle, ...degisiklik } };
}

export function onarGuncelle(durum, degisiklik) {
  return { ...durum, onar: { ...durum.onar, ...degisiklik } };
}

// hasar: 'catlak-buyudu' (fazla sıkma) ya da { tur: 'asiri-isi', boylam, enlem } (Onar'da aşırı ısı)
export function hasarEkle(durum, hasar) {
  return { ...durum, hasarlar: [...durum.hasarlar, hasar] };
}
