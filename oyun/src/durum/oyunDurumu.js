// Ekranlar arasında taşınan tek durum nesnesi. Hiçbir fonksiyon eski durumu değiştirmez.
import { BASLANGIC_ACISI } from '../aletler/sabitle/sabitleKurallari.js';

export function yeniOyunDurumu(esya) {
  return {
    esya,
    adim: 2,
    bulunanlar: [],
    sabitle: { aci: BASLANGIC_ACISI, pedler: false, sikildi: false },
    hasarlar: [],
  };
}

export function adimaGec(durum, adim) {
  return { ...durum, adim };
}

export function sabitleGuncelle(durum, degisiklik) {
  return { ...durum, sabitle: { ...durum.sabitle, ...degisiklik } };
}

export function hasarEkle(durum, hasar) {
  return { ...durum, hasarlar: [...durum.hasarlar, hasar] };
}
