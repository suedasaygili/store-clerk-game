// Deneme kısayolları: bir ekranı, önceki adımlar bitmiş hâlde doğrudan açmak için hazır durumlar
// (Sueda: "her seferinde baştan denemek yerine direkt konunun olduğu kısmı test edebilir miyim").
import { yeniOyunDurumu, sabitleGuncelle, onarGuncelle, parlatGuncelle, ayakGuncelle, gelenGuncelle, doldurGuncelle, tasGuncelle, dikisGuncelle, cekicGuncelle, silGuncelle, isikGuncelle, runGuncelle, halkaGuncelle, bileGuncelle } from './oyunDurumu.js';
import { sandigaKoy } from '../sandik/sandikKurallari.js';
import { lanetHucreleri } from '../aletler/sil/silKurallari.js';
import { cekicNoktaSayisi } from '../aletler/cekic/cekicKurallari.js';
import { halkaSayisi } from '../aletler/halka/halkaKurallari.js';
import { esyaRunleri, runParcalari } from '../aletler/run/runKurallari.js';
import { esyaDikisi } from '../aletler/dikis/dikisKurallari.js';
import { ayakParcalari } from '../aletler/ayak/ayakKurallari.js';
import { BOLGELER } from '../aletler/parlat/parlatKurallari.js';
import { catlakParcalari, onarilacaklar } from '../aletler/onar/onarKurallari.js';
import { KRISTAL_KURE, KORUYUCU_TILSIM, IKSIR_SISESI, BUYULU_YUZUK, BUYULU_PELERIN, BUYULU_KALKAN, BUYULU_MIGFER, LANETLI_KOLYE, UCAN_SUPURGE, BUYULU_FENER, TUHAF_TELEFON, BUYULU_PUSULA, BUYULU_HANCER, MUSTERILER } from '../veri/esyalar.js';
import { yeniDukkan, baslangicDurumu, satinAl, yeniHikaye, penceredenAl, raftanSec, hazirla } from '../tezgah/dukkan.js';
import { OZEL_MUSTERILER, dalganinOzelleri, ziyaretSirasi } from '../veri/ozelMusteriler.js';
import { YENI_KISAYOLLAR } from '../veri/yeniEsyalar.js';
import { musteriSec } from '../veri/musteriTipleri.js';
import { sahiplen } from '../pet/petKurallari.js';

/** Dükkânı düzenle kısayolunda alınmış süsler: her kategoriden ve her alandan biri (tavan, duvar, tezgâh üstü). */
export const DUZENLE_SUSLERI = ['saksi_cicek', 'tek-mum', 'asma-fener', 'duvar-rafi', 'vitray-ay', 'kuzgun', 'kafe_fincan', 'lastik-ordek'];


export const EKRANLAR = {
  incele: 'Incele', sabitle: 'Sabitle', onar: 'Onar', parlat: 'Parlat', ayak: 'Ayak', teslim: 'Teslim', run: 'Run',
  doldur: 'Doldur', tas: 'Tas', dikis: 'Dikis', cekic: 'Cekic', migfer: 'Cekic', kolye: 'Sil', supurge: 'Dikis', fener: 'Isik', telefon: 'Sil', halka: 'Halka', bile: 'Bile', musteriler: 'Galeri', duzenle: 'Duzenle', oda: 'Tezgah', cati: 'Tezgah', pet: 'Tezgah', sahiplen: 'Tezgah',
  'alet-katalog': 'Tezgah',
  'altin-kalem': 'Run', 'buyuk-sunger': 'Sil', 'ipek-bez': 'Parlat', paket: 'Paket',
  run21: 'Run21', ziyaretci: 'Tezgah', 'kazi-kazan': 'KaziKazan', 'kristal-hafiza': 'KristalHafiza', 'uc-sise': 'UcSise', 'buyulu-zar': 'BuyuluZar', 'yuksek-alcak': 'YuksekAlcak', 'iksir-karistir': 'IksirKaristir', 'sikke-cevir': 'SikkeCevir', 'run-carki': 'RunCarki', 'kedi-kupasi': 'KediKupasi', 'takas-pazarligi': 'TakasPazarligi', 'yildiz-fali': 'YildizFali', 'gitar-koltuk': 'Tezgah', 'yan-duvar': 'Tezgah', 'donen-musteri': 'Tezgah', 'gun-sonu': 'Tezgah',
  sandik: 'Sandik', 'sandik-dolu': 'Sandik', rehber: 'Tezgah', 'rehber-hazir': 'Tezgah', acilis: 'Acilis',
};

/** Alet yükseltmesi kısayolları: yükseltme takılı, aletin kendi kısayoluyla aynı ekran ve eşya. */
const YUKSELTME_KISAYOLU = { 'altin-kalem': 'run', 'buyuk-sunger': 'kolye', 'ipek-bez': 'parlat' };

/** Kısayolun sahneye verdiği açılış verisi (ör. Katalog açık, Alet sekmesinde); çoğu ekranda yok. */
const EKRAN_VERISI = { 'alet-katalog': { katalogAcik: true, katalogKategori: 'ALET' }, acilis: { asama: 'menu' } };
export const ekranVerisi = (ekran) => EKRAN_VERISI[ekran];

/** Kısayolun hangi eşyayla açılacağı: Rün → tılsım, Doldur → iksir şişesi, Taş yuvası → yüzük, Dikiş → pelerin, Çekiç → kalkan, Halka → pusula, Bile → hançer, diğerleri → kristal küre. */
const KISAYOL_ESYASI = { run: KORUYUCU_TILSIM, doldur: IKSIR_SISESI, tas: BUYULU_YUZUK, dikis: BUYULU_PELERIN, cekic: BUYULU_KALKAN, migfer: BUYULU_MIGFER, kolye: LANETLI_KOLYE, supurge: UCAN_SUPURGE, fener: BUYULU_FENER, telefon: TUHAF_TELEFON, halka: BUYULU_PUSULA, bile: BUYULU_HANCER };
export const ekranEsyasi = (ekran) => KISAYOL_ESYASI[YUKSELTME_KISAYOLU[ekran] ?? ekran] ?? YENI_KISAYOLLAR[ekran]?.esya ?? KRISTAL_KURE;
/** Kısayolun açtığı sahne: EKRANLAR'da ya da yeni eşyanın kendi kısayollarında. */
export const ekranSahnesi = (ekran) => EKRANLAR[ekran] ?? YENI_KISAYOLLAR[ekran]?.sahne;
const GUVENLI_ACI = 0; // çeneler hiçbir kusura basmıyor

// Her iş adımının "doğru yapılmış" hâli. Kısayol, eşyanın akışında açılan ekrandan önceki adımları sırayla uygular.
const BITMIS = {
  Incele: (d, esya) => ({ ...d, bulunanlar: esya.kusurlar.map((k) => k.id) }),
  Sabitle: (d) => sabitleGuncelle(d, { aci: GUVENLI_ACI, pedler: true, sikildi: true }),
  Onar: (d, esya) => onarGuncelle(d, {
    eriyenler: Object.fromEntries(onarilacaklar(esya.kusurlar).map((k) => [k.id, catlakParcalari(k, esya.kure).map((_, i) => i)])),
    parcaTakili: true,
  }),
  Parlat: (d) => {
    const her = (v) => Object.fromEntries(BOLGELER.map((b) => [b.id, v]));
    return parlatGuncelle(d, { berraklik: her(1), toz: her(0), muhur: 1 });
  },
  Ayak: (d, esya) => {
    const kilcal = esya.kusurlar.find((k) => k.boylam === undefined);
    return ayakGuncelle(d, { dolanlar: ayakParcalari(kilcal, esya.kure).map((_, i) => i) });
  },
  Doldur: (d) => doldurGuncelle(d, { seviye: 0.85, huni: true }),
  Tas: (d) => tasGuncelle(d, { yuvada: true, kapali: [0, 2, 1, 3] }),
  Cekic: (d, esya) => cekicGuncelle(d, { duzelenler: [...Array(cekicNoktaSayisi(esya)).keys()] }), // yeni eşyalarda nokta sayısı veriden
  Isik: (d) => isikGuncelle(d, { fenerde: [0, 1, 2, 3, 4], agda: null }),
  Sil: (d, esya) => silGuncelle(d, { asinma: lanetHucreleri(esya).map(() => 1) }),
  Run: (d, esya) => runGuncelle(d, { dolanlar: runParcalari(esyaRunleri(esya)).map((_, i) => i) }),
  Halka: (d, esya) => { // yeni eşyalarda halka sayısı veriden (pusula 2)
    const n = halkaSayisi(esya);
    return halkaGuncelle(d, { acilar: Array(n).fill(0), kilitli: [...Array(n).keys()] });
  },
  Bile: (d) => bileGuncelle(d, { yol: 0, bilenen: 6, cizildi: false }),
  Dikis: (d, esya) => dikisGuncelle(d, { iplik: true, dikilenler: esyaDikisi(esya).delikler.map((_, i) => i) }), // eşyanın kendi delik sayısı
};

/** ekran: EKRANLAR'daki bir anahtar. Eşyanın akışında o ekrandan önceki adımların hepsi doğru yapılmış gibi (hasarsız) durum. */
export function hazirDurum(ekran, esya) {
  if (YUKSELTME_KISAYOLU[ekran]) {
    const d = hazirDurum(YUKSELTME_KISAYOLU[ekran], esya);
    return { ...d, dukkan: { ...d.dukkan, yukseltmeler: [ekran] } };
  }
  // İlk gün rehberi (2026-12-11): gerçek yeni oyun; rehber-hazir: Orin'in küresi bitmiş, hazır tepsisinde, tezgâha bakılıyor
  if (ekran === 'rehber' || ekran === 'acilis') return baslangicDurumu(); // açılış: ana menü (Yeni oyun yine baştan kurar)
  if (ekran === 'rehber-hazir') {
    const d = raftanSec(penceredenAl(baslangicDurumu()), KRISTAL_KURE.id).durum;
    return hazirla(gelenGuncelle(d, { basladi: true, sonSahne: 'Ayak', enIleri: 'Ayak' }));
  }
  // Gün sonu özeti (2026-12-11): 3. gün yeni bitti, kart açık (sayılar örnek)
  if (ekran === 'gun-sonu') {
    const d = dalgaDurumu(4, () => 0.5, Date.now());
    const donenler = [{ ad: 'Nirel', esya: 'iksir-sisesi' }, { ad: 'Borka', esya: 'koruyucu-tilsim' }];
    return { ...d, dukkan: { ...d.dukkan, sikke: 38, gunSonu: { gun: 3, tamir: 5, sikke: 38, donenler } } };
  }
  // Dükkânı düzenle: dükkânın başı, bütün süsler alınmış (denemek için)
  if (ekran === 'duzenle') {
    let d = baslangicDurumu({ ...yeniDukkan(() => 0), sikke: 9999 });
    for (const id of DUZENLE_SUSLERI) d = satinAl(d, id).durum; // her biri ilk boş yere konur
    return baslangicDurumu({ ...d.dukkan, sikke: 0 });
  }
  // Mini oyunlar (2026-12-09): ilk dalganın eşyaları rafta, pencere boş; ziyaretçi bekliyor (run21'de oynuyor)
  if (ekran === 'run21' || ekran === 'ziyaretci' || ekran === 'kazi-kazan' || ekran === 'kristal-hafiza' || ekran === 'uc-sise' || ekran === 'buyulu-zar' || ekran === 'yuksek-alcak' || ekran === 'iksir-karistir' || ekran === 'sikke-cevir' || ekran === 'run-carki' || ekran === 'kedi-kupasi' || ekran === 'takas-pazarligi' || ekran === 'yildiz-fali') {
    let d = baslangicDurumu({ ...yeniDukkan(() => 0, 0, yeniHikaye()), sikke: 20 });
    while (d.dukkan.pencere.length) d = penceredenAl(d);
    const ziyaretci = { ...d.dukkan.ziyaretci, hal: ekran === 'ziyaretci' ? 'bekliyor' : 'oynandi' };
    ziyaretci.oyun = ['kazi-kazan', 'kristal-hafiza', 'uc-sise', 'buyulu-zar', 'yuksek-alcak', 'iksir-karistir', 'sikke-cevir', 'run-carki', 'kedi-kupasi', 'takas-pazarligi', 'yildiz-fali'].includes(ekran) ? ekran : 'run21'; // kısayolda oyun sabit
    return { ...d, bakis: 'pencere', dukkan: { ...d.dukkan, ziyaretci } };
  }
  // Hediye paketi (yeni alet): kristal küre bitmiş ve hazır tepsisinde, paket alınmış
  if (ekran === 'paket') {
    const d = hazirDurum('teslim', esya);
    return gelenGuncelle({ ...d, dukkan: { ...d.dukkan, yukseltmeler: ['hediye-paketi'] } }, { hazir: true });
  }
  // Alet yükseltmesi (2026-12-09): dükkânın başı, üç yükseltmeyi de almaya yetecek sikke
  // Sandık (2026-12-11): dükkânın başı, sandığın anahtarı alınmış
  if (ekran === 'sandik') return baslangicDurumu({ ...yeniDukkan(() => 0), sandik: { anahtar: true } });
  // Sandıkta yarım iş (2. adım): küre Onar'a kadar gelmiş, sandığa konmuş; tepsi boş, müşteriler pencerede
  if (ekran === 'sandik-dolu') {
    const d = gelenGuncelle(hazirDurum('onar', KRISTAL_KURE), { basladi: true, sonSahne: 'Onar' });
    const malzemeler = { 'kristal-tozu': 3, 'run-tozu': 3, 'ay-ipligi': 3, 'ejder-pulu': 3 }; // birleştirmeyi denemeye yetecek
    return sandigaKoy({ ...d, dukkan: { ...d.dukkan, sandik: { anahtar: true, malzemeler } } }).durum;
  }
  if (ekran === 'alet-katalog') return baslangicDurumu({ ...yeniDukkan(() => 0), sikke: 200 });
  // Arka oda (Oturum 24): oda kapalı, açmaya ve bir zemin süsü almaya yetecek sikke, bakış odada
  if (ekran === 'oda') return { ...baslangicDurumu({ ...yeniDukkan(() => 0), sikke: 300 }), bakis: 'oda' };
  if (ekran === 'cati') return { ...baslangicDurumu({ ...yeniDukkan(() => 0), sikke: 300, genisleme: 1 }), bakis: 'oda' }; // çatı katı kapalı
  // Gitar ve Cadılar koltukları (2026-12-09): oda açık, 4 yeni koltuk odada, 2 gitar duvarda; kalan 4 gitara yetecek sikke
  if (ekran === 'gitar-koltuk') {
    let d = baslangicDurumu({ ...yeniDukkan(() => 0), sikke: 9999, genisleme: 1 });
    for (const id of ['seytan-koltuk', 'hayalet-koltuk', 'frankenstein-koltuk', 'goz-koltuk', 'gitar-simsek', 'gitar-akustik']) d = satinAl(d, id).durum;
    return { ...baslangicDurumu({ ...d.dukkan, sikke: 4 * 64 }), bakis: 'oda' };
  }
  // Yan duvarlar (2026-12-10): oda ve çatı açık; dört yan duvarın her birinde süs (sağ duvarda raf + kuzgun), bakış odada
  if (ekran === 'yan-duvar') {
    let d = baslangicDurumu({ ...yeniDukkan(() => 0), sikke: 9999, genisleme: 2 });
    const yerler = { 'gitar-simsek': { x: 1048, y: 24 }, 'gitar-akustik': { x: 1104, y: 24 }, 'duvar-rafi': { x: 1132, y: 60 }, kuzgun: { x: 1140, y: 45 }, 'vitray-ay': { x: 1220, y: -84 }, 'gitar-yildiz': { x: 1340, y: -84 } };
    for (const id of Object.keys(yerler)) d = satinAl(d, id).durum;
    return { ...baslangicDurumu({ ...d.dukkan, sikke: 200, yerlesim: { ...d.dukkan.yerlesim, ...yerler } }), bakis: 'oda' };
  }
  // Evcil hayvan (2026-12-09): oda açık, yatak ve kap odada, kedi gelmiş; pencerede sabırsız müşteri (oyalama denemesi)
  if (ekran === 'pet' || ekran === 'sahiplen') {
    let d = baslangicDurumu({ ...yeniDukkan(() => 0), sikke: 48, genisleme: 1 });
    for (const id of ['pet-yatagi', 'mama-kabi']) d = satinAl(d, id).durum;
    if (ekran === 'sahiplen') return { ...baslangicDurumu({ ...d.dukkan, sikke: 0 }), bakis: 'oda' }; // kart açık
    d = sahiplen(d, 'kedi', 'tekir').durum;
    const gelis = { ...d.dukkan.gelis, [d.dukkan.pencere[0]]: 0 };
    return { ...baslangicDurumu({ ...d.dukkan, sikke: 0, gelis }), bakis: 'oda' };
  }
  // Hatırlama (2026-12-11): küre tepside; onu geçen sefer iksir şişesini mutlu alan Nirel getirdi
  if (ekran === 'donen-musteri') {
    const d = hazirDurum('incele', esya);
    const nirel = { tip: 'elf-okcu', varyant: 0, ad: 'Nirel', onceki: { esya: 'iksir-sisesi', ruh: 'mutlu', iz: 0, paket: false } };
    return { ...d, bakis: 'tezgah', dukkan: { ...d.dukkan, musteriler: { ...d.dukkan.musteriler, 'kristal-kure': nirel } } };
  }
  // Diğer müşteriler pencerede bekler; bu eşya tepside
  const dukkan = { pencere: MUSTERILER.filter((e) => e.id !== esya.id).map((e) => e.id), raf: [], musteriler: yeniDukkan(() => 0).musteriler };
  let d = gelenGuncelle(yeniOyunDurumu(esya, dukkan), { alindi: true });
  const sahneler = esya.akis.map((a) => a.sahne);
  const kacinci = sahneler.indexOf(ekranSahnesi(ekran));
  if (kacinci < 0) return d; // akışta olmayan ekran (ör. Müşteriler galerisi): hiçbir adım bitmiş sayılmaz
  for (const s of sahneler.slice(1, kacinci)) if (BITMIS[s]) d = BITMIS[s](d, esya);
  return d;
}

/** "?ekran=parlat" ya da "#ekran=parlat" → 'parlat'; yoksa ya da bilinmiyorsa null. */
export function adrestenEkran(arama, diyez) {
  for (const parca of [arama, diyez]) {
    const ad = new URLSearchParams((parca ?? '').replace(/^[?#]/, '')).get('ekran');
    if (ad && ekranSahnesi(ad.toLowerCase())) return ad.toLowerCase();
  }
  return null;
}

// "Dalga seç" kısayolu (Sueda, 2026-12-07): istenen dalgayı ve özel müşteriyi beklemeden görmek için.

/** Hikâyenin son dalgası: özel müşterilerin en son geldiği dalga. */
export const SON_DALGA = Math.max(...OZEL_MUSTERILER.flatMap((o) => o.dalgalar));
const sinirla = (dalga) => Math.min(SON_DALGA, Math.max(1, Math.round(dalga)));

/** Önceki dalgalar hep iyi geçmiş gibi hikâye: biten özel müşterilerin hatıraları duvarda, önceki dalgada kehanet varsa o müşteri. */
export function dalgaHikayesi(dalga, rastgele = Math.random) {
  const n = sinirla(dalga);
  const hatiralar = OZEL_MUSTERILER.filter((o) => o.dalgalar.at(-1) < n)
    .sort((a, b) => a.dalgalar.at(-1) - b.dalgalar.at(-1)).map((o) => o.hatira);
  const kehanetVar = dalganinOzelleri(n - 1).some((o) => o.kehanet && ziyaretSirasi(o, n - 1) < o.dalgalar.length - 1);
  return { dalga: n, kehanet: kehanetVar ? musteriSec(rastgele) : null, hatiralar };
}

/** O dalganın başı: Tezgâh, pencerede o dalganın müşterileri. */
export const dalgaDurumu = (dalga, rastgele = Math.random, simdi = Date.now()) =>
  baslangicDurumu(yeniDukkan(rastgele, simdi, dalgaHikayesi(dalga, rastgele)));

/** "?dalga=7" ya da "#dalga=7" → 7 (1..SON_DALGA arasına çekilir); yoksa ya da sayı değilse null. */
export function adrestenDalga(arama, diyez) {
  for (const parca of [arama, diyez]) {
    const n = Number.parseInt(new URLSearchParams((parca ?? '').replace(/^[?#]/, '')).get('dalga'), 10);
    if (Number.isFinite(n)) return sinirla(n);
  }
  return null;
}
