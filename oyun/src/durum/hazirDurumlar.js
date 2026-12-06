// Deneme kısayolları: bir ekranı, önceki adımlar bitmiş hâlde doğrudan açmak için hazır durumlar
// (Sueda: "her seferinde baştan denemek yerine direkt konunun olduğu kısmı test edebilir miyim").
import { yeniOyunDurumu, sabitleGuncelle, onarGuncelle, parlatGuncelle, ayakGuncelle, gelenGuncelle } from './oyunDurumu.js';
import { ayakParcalari } from '../aletler/ayak/ayakKurallari.js';
import { BOLGELER } from '../aletler/parlat/parlatKurallari.js';
import { catlakParcalari, ONARILACAKLAR } from '../aletler/onar/onarKurallari.js';
import { KRISTAL_KURE, KORUYUCU_TILSIM, MUSTERILER } from '../veri/esyalar.js';
import { yeniDukkan } from '../tezgah/dukkan.js';

export const EKRANLAR = { incele: 'Incele', sabitle: 'Sabitle', onar: 'Onar', parlat: 'Parlat', ayak: 'Ayak', teslim: 'Teslim', run: 'Run', musteriler: 'Galeri' };

// Kristal kürenin sırası (önceki adımlar bu sırayla bitmiş sayılır). Rün tılsımın ekranı, ayrı.
const SIRA = ['incele', 'sabitle', 'onar', 'parlat', 'ayak', 'teslim'];

/** Kısayolun hangi eşyayla açılacağı: Rün → koruyucu tılsım, diğerleri → kristal küre. */
export const ekranEsyasi = (ekran) => (ekran === 'run' ? KORUYUCU_TILSIM : KRISTAL_KURE);
const GUVENLI_ACI = 0; // çeneler hiçbir kusura basmıyor

/** ekran: EKRANLAR'daki bir anahtar. Önceki adımların hepsi doğru yapılmış gibi (hasarsız) durum. */
export function hazirDurum(ekran, esya) {
  const kacinci = SIRA.indexOf(ekran);
  // Diğer müşteriler pencerede bekler; bu eşya tepside
  const dukkan = { pencere: MUSTERILER.filter((e) => e.id !== esya.id).map((e) => e.id), raf: [], musteriler: yeniDukkan(() => 0).musteriler };
  let d = gelenGuncelle(yeniOyunDurumu(esya, dukkan), { alindi: true });
  if (ekran === 'run') return d; // tılsımda Rün ilk iş adımı
  if (kacinci >= 1) d = { ...d, bulunanlar: esya.kusurlar.map((k) => k.id) };
  if (kacinci >= 2) d = sabitleGuncelle(d, { aci: GUVENLI_ACI, pedler: true, sikildi: true });
  if (kacinci >= 3) {
    const eriyenler = Object.fromEntries(esya.kusurlar
      .filter((k) => ONARILACAKLAR.includes(k.id))
      .map((k) => [k.id, catlakParcalari(k, esya.kure).map((_, i) => i)]));
    d = onarGuncelle(d, { eriyenler, parcaTakili: true });
  }
  if (kacinci >= 4) {
    const her = (v) => Object.fromEntries(BOLGELER.map((b) => [b.id, v]));
    d = parlatGuncelle(d, { berraklik: her(1), toz: her(0), muhur: 1 });
  }
  if (kacinci >= 5) {
    const kilcal = esya.kusurlar.find((k) => k.boylam === undefined);
    d = ayakGuncelle(d, { dolanlar: ayakParcalari(kilcal, esya.kure).map((_, i) => i) });
  }
  return d;
}

/** "?ekran=parlat" ya da "#ekran=parlat" → 'parlat'; yoksa ya da bilinmiyorsa null. */
export function adrestenEkran(arama, diyez) {
  for (const parca of [arama, diyez]) {
    const ad = new URLSearchParams((parca ?? '').replace(/^[?#]/, '')).get('ekran');
    if (ad && EKRANLAR[ad.toLowerCase()]) return ad.toLowerCase();
  }
  return null;
}
