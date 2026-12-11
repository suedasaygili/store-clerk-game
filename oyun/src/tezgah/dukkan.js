// Dükkân: pencerede bekleyen müşteriler, raftaki eşyalar ve gelen tepsisi. Phaser kullanmaz.
// Sueda: müşterilerden gelen eşyalar bir rafa konsun, oradan seçilsin.
import { MUSTERILER, esyaBul } from '../veri/esyalar.js';
import { yeniOyunDurumu, gelenGuncelle } from '../durum/oyunDurumu.js';
import { KOSELER } from './tezgahKurallari.js';
import { musteriSec, tipBul, TURLER, meslekBul, VARSAYILAN_MUSTERI, titizlik, titizlikSozu, ton, tonSozleri, sabir, SABIR_SURESI } from '../veri/musteriTipleri.js';

import { musteriTepkisi, odeme } from '../aletler/teslim/teslimKurallari.js';
import { susBul, satilirMi } from '../veri/susler.js';
import { yukseltmeBul } from '../veri/yukseltmeler.js';
import { teslimBahsisi } from '../aletler/paket/paketKurallari.js';
import { oyunSirasi, yeniZiyaretci } from '../miniOyun/ziyaretciKurallari.js';
import { susGorunumu } from './susCiz.js';
import { bosYerBul, yerlesikKutular, rafYuzeyleri, raftakiler } from '../dekor/yerlesimKurallari.js';
import { odaAlanlari, alanlariBirlestir } from '../dekor/oda.js';
import { yeniDalgaPeti, teslimSonrasi } from '../pet/petKurallari.js';
import { dalganinYeniEsyalari } from '../veri/yeniEsyalar.js';
import { anahtarVerilirMi, anahtariVer, ANAHTAR_SOZU, isinDalgasi, sandiktaMi, sandiktakileriSonaAl, malzemeEkle, vitrinOdemesi, VITRIN_KUTUSU } from '../sandik/sandikKurallari.js';
import { ozelBul, ozelMusterisi, dalganinOzelleri, ziyaretSirasi } from '../veri/ozelMusteriler.js';
import { adlariVer, teslimKaydi, defteriGuncelle, geriGelenleriSec, hatirlamaSozu, ozelHatirlamaEki } from '../musteri/hatirlama.js';
import { yeniGun, gunuIsle } from './gunSonu.js';
import { REHBER_ESYASI, rehberAcikMi, rehberiKapat } from '../rehber/rehberKurallari.js';

const koseAdi = (id) => KOSELER.find((k) => k.id === id).ad.toLocaleLowerCase('tr');

/** Pencerede bütün eşyalar; her eşyayı getiren müşteri rastgele bir tip (Sueda: 130 müşteri tipi). */
export function yeniDukkan(rastgele = Math.random, simdi = Date.now(), hikaye = undefined) {
  const musteriler = Object.fromEntries(MUSTERILER.map((e) => [e.id, musteriSec(rastgele)]));
  const pencere = MUSTERILER.map((e) => e.id);
  if (hikaye) {
    const ozeller = dalganinOzelleri(hikaye.dalga);
    // Listeden kalan eşyalar: her biri kendi dalgasında sıradakilerin ardından gelir (src/veri/yeniEsyalar.js)
    for (const id of dalganinYeniEsyalari(hikaye.dalga)) { pencere.push(id); musteriler[id] = musteriSec(rastgele); }
    // Kendi eşyasını getiren özel müşteri: eşya sıradakilerin sonuna eklenir (Sueda: yalnız sahibiyle gelsin)
    for (const o of ozeller) if (!pencere.includes(o.esya)) pencere.push(o.esya);
    // Önceki dalgada kürede görülen müşteri gelir (yerinde özel müşteri yoksa)
    if (hikaye.kehanet && !ozeller.some((o) => o.esya === MUSTERILER[0].id)) musteriler[MUSTERILER[0].id] = hikaye.kehanet;
    let kehanet = null;
    for (const o of ozeller) {
      musteriler[o.esya] = ozelMusterisi(o); // özel müşteri (7. adım)
      // Kehanet önceden belli: son ziyaret değilse bir sonraki dalgada küreyi o getirir
      if (o.kehanet && ziyaretSirasi(o, hikaye.dalga) < o.dalgalar.length - 1) kehanet = musteriSec(rastgele);
    }
    hikaye = { ...hikaye, kehanet };
  }
  const dukkan = {
    pencere,
    raf: [],
    musteriler,
    gelis: Object.fromEntries(pencere.map((id) => [id, simdi])), // müşterinin pencereye geldiği an (sabır)
    sikke: 0, // altın sikke (Sueda, 2026-12-07); teslimEt yeni dalgaya taşır
    susler: [], // sikkeyle alınan süslerin kimlikleri (taşınır)
    yukseltmeler: [], // sikkeyle alınan alet yükseltmeleri (taşınır; veri/yukseltmeler.js)
    ...(hikaye ? { hikaye } : {}),
  };
  // Mini oyunlar (2026-12-09): oyun sırası ve dalganın ziyaretçisi; rastgele sayılar en sonda (önceki çekilişler değişmesin)
  dukkan.oyunSirasi = oyunSirasi(rastgele);
  dukkan.ziyaretci = yeniZiyaretci(dukkan, rastgele);
  dukkan.musteriler = adlariVer(musteriler, rastgele); // hatırlama (2026-12-11): herkesin adı var; çekiliş en sonda
  return dukkan;
}

/** Oyunun hikâyesi: kaçıncı dalga, kürede görülen (sonraki dalgada gelecek) müşteri, duvardaki hatıralar. */
export const yeniHikaye = () => ({ dalga: 1, kehanet: null, hatiralar: [] });

/** Eşyayı getiren özel müşteri ve bu dalgadaki ziyaret sırası; sıradan müşteride null. */
function ozelZiyaret(durum, esyaId) {
  const o = ozelBul(musteriOf(durum, esyaId).ozel);
  const dalga = isinDalgasi(durum); // sandıkta bekleyen iş geldiği dalgadan sayılır
  if (!o) return null;
  return { o, sira: Math.max(0, ziyaretSirasi(o, dalga)) };
}

/** Eşyayı getiren müşteri { tip, varyant }; kayıt yoksa (eski durum, kısayol) varsayılan. */
export const musteriOf = (durum, esyaId) => durum.dukkan?.musteriler?.[esyaId] ?? VARSAYILAN_MUSTERI;

/** Müşteri sabır süresinden uzun bekledi mi (geldiği andan beri)? Geliş kaydı yoksa hiç sabırsızlanmaz. */
export function sabirsizMi(durum, esyaId, simdi = Date.now()) {
  const gelis = durum.dukkan?.gelis?.[esyaId];
  if (gelis == null) return false;
  if (ozelBul(musteriOf(durum, esyaId).ozel)?.sonsuzSabir) return false; // Bay Tak hiç sabırsızlanmaz
  return simdi - gelis > SABIR_SURESI[sabir(musteriOf(durum, esyaId).tip)];
}

/** Fişteki söz: müşterinin ton başı + eşyanın sözü + titizlik cümlesi (varsa). */
export function fisSozu(durum) {
  const musteri = musteriOf(durum, durum.esya.id);
  const tz = titizlikSozu(titizlik(musteri.tip));
  const oz = ozelZiyaret(durum, durum.esya.id);
  // Tırnaksız: hepsi aynı müşterinin ağzından (Sueda 2026-12-11, ortada tırnak "birleştirilmiş" gibi duruyordu)
  const birlestir = (...parcalar) => parcalar.filter(Boolean).join(' ').replaceAll('"', '');
  if (oz) return birlestir(oz.o.fisSozleri[oz.sira], tz); // özel müşteri kendini sözüyle tanıtır (fiş dar)
  const bas = hatirlamaSozu(musteri.onceki) ?? tonSozleri(ton(musteri.tip), musteri.varyant ?? 0).fisBasi; // geri gelen geçen tamiri anar
  const soz = birlestir(bas, durum.esya.musteriSozu, tz);
  return musteri.ad ? `${musteri.ad}: ${soz}` : soz; // hatırlama: müşterinin adı
}

/** Pencerede eşyasını uzatan müşterinin balondaki sözü (fişteki sözün aynısı); eşya yoksa null. */
export const penceredekiSoz = (durum, esyaId) => (esyaId && esyaBul(esyaId) ? fisSozu({ ...durum, esya: esyaBul(esyaId) }) : null);

/** Eşyayı getiren müşterinin adı (özel müşteride kendi adı); eski kayıtta ad yoksa null. */
export function konusanAdi(durum) {
  const m = musteriOf(durum, durum.esya?.id);
  return ozelBul(m.ozel)?.ad ?? m.ad ?? null;
}

/** Defterdeki kayıt: özel müşteride kimliğiyle. */
const defterKaydi = (dukkan, { ozel }) => (dukkan?.defter ?? []).find((k) => k.ozel === ozel) ?? null;

/** Tepsi boş, müşteriler pencerede. */
// İlk gün rehberi (2026-12-11): yalnız gerçekten yeni oyunda (varsayılan) açılır; Orin'in küresi teslim edilince kapanır.
export const baslangicDurumu = (dukkan = { ...yeniDukkan(Math.random, Date.now(), yeniHikaye()), rehber: true }) => yeniOyunDurumu(null, dukkan);

/** Rafta yer: iki yanda 3 satır × 2 yuva (tezgahCiz RAF_SATIRLARI × RAF_YUVALARI). */
export const RAF_YUVA_SAYISI = 12;
const rafDolu = (dukkan) => dukkan.raf.length >= RAF_YUVA_SAYISI;

/** Penceredeki ilk eşya rafa konur; raf doluysa (yer açılana kadar) alınmaz. */
export function penceredenAl(durum) {
  const [ilk, ...kalan] = durum.dukkan.pencere;
  if (!ilk || rafDolu(durum.dukkan) || sandiktaMi(durum.dukkan, ilk)) return durum; // sandıktaki aynı eşya önce bitsin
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
export function teslimEt(durum, rastgele = Math.random, simdi = Date.now()) {
  const sonra = teslimEtIc(durum, rastgele, simdi);
  return durum.esya?.id === REHBER_ESYASI && rehberAcikMi(sonra) ? rehberiKapat(sonra) : sonra; // Orin'in küresi: ilk gün rehberi biter
}

function teslimEtIc(durum, rastgele, simdi) {
  const { pencere, raf } = durum.dukkan;
  let { hikaye } = durum.dukkan;
  const oz = hikaye && durum.esya ? ozelZiyaret(durum, durum.esya.id) : null;
  if (oz && oz.sira === oz.o.dalgalar.length - 1 && !hikaye.hatiralar.includes(oz.o.hatira)) {
    hikaye = { ...hikaye, hatiralar: [...hikaye.hatiralar, oz.o.hatira] }; // son ziyaret: hatıra bırakır
  }
  const kazanc = teslimOdemesi(durum) + teslimBahsisi(durum) + vitrinOdemesi(durum); // paketliyse bahşiş (hediye paketi), + vitrindeki tılsım (sandık)
  const sikke = (durum.dukkan.sikke ?? 0) + kazanc;
  const pet = teslimSonrasi(durum.dukkan.pet, rastgele); // evcil hayvan arada yatağına sikke bırakır (Görev 7)
  const defter = defteriGuncelle(durum.dukkan.defter ?? [], teslimKaydi(durum)); // hatırlama: iş deftere yazılır
  const anahtarGeldi = anahtarVerilirMi(durum);
  const yerlesim = anahtarGeldi ? vitrinYeriniAc(durum.dukkan) : durum.dukkan.yerlesim; // raf yerindeki süs kenara
  let sandik = malzemeEkle(anahtarGeldi ? anahtariVer(durum.dukkan) : durum.dukkan, durum.dusenMalzeme).sandik;
  if (sandik?.vitrin) sandik = { ...sandik, vitrin: null }; // müşteri tılsımı aldı // Orin 2. gelişinde anahtar; Teslim'in çektiği malzeme
  const gun = durum.esya ? gunuIsle(durum.dukkan.gun, { sikke: kazanc, donen: donenMusteri(durum, oz) }) : durum.dukkan.gun; // gün sonu özeti
  if (pencere.length || raf.length) return baslangicDurumu({ ...durum.dukkan, ...(hikaye ? { hikaye } : {}), sikke, defter, ...(gun ? { gun } : {}), ...(pet ? { pet } : {}), ...(sandik ? { sandik } : {}), ...(yerlesim ? { yerlesim } : {}) });
  const gunSonu = { gun: durum.dukkan.hikaye?.dalga ?? null, ...(gun ?? yeniGun()) }; // gün (dalga) bitti: Tezgâh'ta kart açılır
  const yeni = yeniDukkan(rastgele, simdi, hikaye ? { ...hikaye, dalga: hikaye.dalga + 1 } : undefined);
  const oyunSirasi = durum.dukkan.oyunSirasi ?? yeni.oyunSirasi; // sıra oynayış boyunca aynı kalır; ziyaretçi o sıradan
  const ziyaretci = yeniZiyaretci({ ...yeni, oyunSirasi }, rastgele);
  // Hatırlama: defterden bazıları geri gelir (kehanetle gelen yerinde kalır); çekiliş en sonda
  const korunan = hikaye?.kehanet ? [MUSTERILER[0].id] : [];
  const musteriler = geriGelenleriSec(yeni.musteriler, korunan, defter, rastgele);
  const yeniPencere = sandik ? sandiktakileriSonaAl(yeni.pencere, { sandik }) : yeni.pencere; // sandıktakiyle aynı eşya sona
  return baslangicDurumu({ ...yeni, pencere: yeniPencere, musteriler, defter, gun: yeniGun(), gunSonu, oyunSirasi, ziyaretci, sikke, susler: durum.dukkan.susler ?? [], yukseltmeler: durum.dukkan.yukseltmeler ?? [], yerlesim: yerlesim ?? {}, genisleme: durum.dukkan.genisleme ?? 0, ...(sandik ? { sandik } : {}), ...(pet ? { pet: yeniDalgaPeti(pet) } : {}), ...(durum.dukkan.petBekliyor ? { petBekliyor: true } : {}) });
}

/** Teslim edilen eşyanın sahibi daha önce gelmiş mi: defterden dönen sıradan müşteri ya da özel müşterinin 2.+ ziyareti. -> {ad, esya} | null */
function donenMusteri(durum, oz) {
  const m = musteriOf(durum, durum.esya.id);
  if (oz) return oz.sira > 0 ? { ad: oz.o.ad, esya: durum.esya.id } : null;
  return m.onceki && m.ad ? { ad: m.ad, esya: durum.esya.id } : null;
}

/** Gün sonu kartı kapandı: özet silinir (yeni gün zaten başladı). */
export const gunSonuKapat = (durum) => {
  const { gunSonu, ...dukkan } = durum.dukkan;
  return { ...durum, dukkan };
};

/** Süs kataloğunda bir süsün hâli: 'alindi' | 'yakinda' (konacağı alan henüz yok) | 'alinabilir' | 'pahali'. */
export function susDurumu(durum, id) {
  const { sikke = 0, susler = [] } = durum.dukkan;
  if (susler.includes(id)) return 'alindi';
  const sus = susBul(id);
  if (!satilirMi(sus, odaAlanlari(durum.dukkan))) return 'yakinda';
  return sikke >= sus.fiyat ? 'alinabilir' : 'pahali';
}

/**
 * Süsü sikkeyle al (ceza yok: yetmezse ya da zaten varsa durum aynı kalır, ileti yönlendirir). -> { durum, ileti }
 * Dükkânda yer yoksa süs yine alınır ama kutuya girer (ileti Düzenle'ye yönlendirir).
 * Alınan süs dükkânda ilk boş uygun yere konur (dukkan.yerlesim). engeller: ekrandaki hatıra ve rozet kutuları (sanat pikseli).
 */
export function satinAl(durum, id, { engeller = [] } = {}) {
  const sus = susBul(id);
  const hal = susDurumu(durum, id);
  if (hal === 'alindi') return { durum, ileti: `${sus.ad} zaten dükkânda` };
  if (hal === 'yakinda') return { durum, ileti: `${sus.ad} yere konur; önce arka odayı aç` };
  if (hal === 'pahali') return { durum, ileti: `${sus.ad} için ${sus.fiyat - (durum.dukkan.sikke ?? 0)} sikke daha lazım` };
  const konum = bosYer(durum.dukkan, sus, engeller);
  const yerlesim = { ...(durum.dukkan.yerlesim ?? {}), ...(konum ? { [id]: konum } : {}) }; // yer yoksa kutuya girer
  const dukkan = { ...durum.dukkan, sikke: durum.dukkan.sikke - sus.fiyat, susler: [...(durum.dukkan.susler ?? []), id], yerlesim };
  const bekle = id === 'pet-yatagi' && !dukkan.pet; // yatak alınınca sahiplenme kartı açılır (Görev 8)
  if (bekle) dukkan.petBekliyor = true;
  const kutuda = konum ? null : `${sus.ad} kutuya kondu: dükkânda yer yok, Düzenle'de yer aç`;
  return { durum: { ...durum, dukkan }, ileti: bekle ? (kutuda ? `Yatağa kim gelsin? ${kutuda}` : 'Yatağa kim gelsin? Arka odadaki karttan seç') : kutuda };
}

/** Alet yükseltmesinin Katalog'daki hâli: 'alindi' | 'alinabilir' | 'pahali'. */
export function yukseltmeDurumu(durum, id) {
  const { sikke = 0, yukseltmeler = [] } = durum.dukkan;
  if (yukseltmeler.includes(id)) return 'alindi';
  return sikke >= yukseltmeBul(id).fiyat ? 'alinabilir' : 'pahali';
}

/** Alet yükseltmesini sikkeyle al (ceza yok: yetmezse ya da zaten takılıysa durum aynı, ileti yönlendirir). -> { durum, ileti } */
export function yukseltmeAl(durum, id) {
  const y = yukseltmeBul(id);
  const hal = yukseltmeDurumu(durum, id);
  if (hal === 'alindi') return { durum, ileti: `${y.ad} zaten takılı` };
  if (hal === 'pahali') return { durum, ileti: `${y.ad} için ${y.fiyat - (durum.dukkan.sikke ?? 0)} sikke daha lazım` };
  const dukkan = { ...durum.dukkan, sikke: durum.dukkan.sikke - y.fiyat, yukseltmeler: [...(durum.dukkan.yukseltmeler ?? []), id] };
  return { durum: { ...durum, dukkan }, ileti: `${y.ad} takıldı` };
}

/** Dükkânın ek alanları: açık arka oda + rafların yüzeyleri. digerleri: yerleşik süs kutuları. */
export const dukkanAlanlari = (dukkan, digerleri) => alanlariBirlestir(odaAlanlari(dukkan), { yuzey: rafYuzeyleri(digerleri) });

/** Dükkânda süse ilk boş uygun yer (raf yüzeyleri ve açık arka oda dahil) ya da null. */
function bosYer(dukkan, sus, engeller = []) {
  const digerleri = yerlesikKutular(dukkan, susOlcusu);
  return bosYerBul(sus, { digerleri, engeller, ekAlanlar: dukkanAlanlari(dukkan, digerleri) });
}

/** Kutudaki süsler (Sueda 2026-12-08): alınmış ama dükkâna konmamış olanlar. */
export const kutudakiler = (dukkan) => (dukkan.susler ?? []).filter((id) => !dukkan.yerlesim?.[id]);

/** Süsü dükkândan kutuya kaldır; raf ise üstündekiler de kutuya girer. -> yeni durum */
export function kutuyaKaldir(durum, id) {
  const yerlesim = { ...(durum.dukkan.yerlesim ?? {}) };
  if (!yerlesim[id]) return durum;
  const kutular = yerlesikKutular(durum.dukkan, susOlcusu);
  const kalkanlar = [id, ...(susBul(id).yuzeyAcar ? raftakiler(kutular, kutular.find((k) => k.id === id)) : [])];
  for (const k of kalkanlar) delete yerlesim[k];
  return { ...durum, dukkan: { ...durum.dukkan, yerlesim } };
}

/** Kutudaki süsü ilk boş yere koy; yer yoksa kutuda kalır, ileti söyler. -> { durum, ileti } */
export function kutudanCikar(durum, id, { engeller = [] } = {}) {
  if (!kutudakiler(durum.dukkan).includes(id)) return { durum, ileti: null };
  const sus = susBul(id);
  const konum = bosYer(durum.dukkan, sus, engeller);
  if (!konum) return { durum, ileti: `${sus.ad} için dükkânda yer yok` };
  return { durum: { ...durum, dukkan: { ...durum.dukkan, yerlesim: { ...(durum.dukkan.yerlesim ?? {}), [id]: konum } } }, ileti: null };
}

/**
 * Sandık anahtarı gelince vitrin rafının yerindeki duvar süsü boş bir yere taşınır; yer yoksa kutuya girer.
 * Hatıra ve rozet engeli burada bilinmez (sahne çizer); süs onların üstüne düşerse Düzenle'de taşınabilir.
 */
function vitrinYeriniAc(dukkan) {
  const kesisir = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  let yerlesim = { ...(dukkan.yerlesim ?? {}) };
  for (const k of yerlesikKutular(dukkan, susOlcusu).filter((k) => kesisir(k, VITRIN_KUTUSU))) {
    delete yerlesim[k.id];
    const konum = bosYer({ ...dukkan, yerlesim }, susBul(k.id), [VITRIN_KUTUSU]);
    if (konum) yerlesim = { ...yerlesim, [k.id]: { ...konum, ...(dukkan.yerlesim[k.id].yon ? { yon: dukkan.yerlesim[k.id].yon } : {}) } };
  }
  return yerlesim;
}

/** Süsün ölçüsü (sanat pikseli); yon verilirse döndürülmüş görünümünkü. */
export const susOlcusu = (id, yon = 0) => {
  const s = susBul(id); const g = yon ? susGorunumu(id, yon) : s;
  return { w: g.w, h: g.h, ...(s.yuzeyAcar ? { yuzeyAcar: s.yuzeyAcar } : {}) };
};

/** Teslimde müşterinin ödediği altın sikke: kalıcı izlere ve titizliğe göre ruh hâli → ODEME. Eşya yoksa 0. */
export function teslimOdemesi(durum) {
  if (!durum.esya) return 0;
  const tip = musteriOf(durum, durum.esya.id).tip;
  return odeme(musteriTepkisi(durum.hasarlar, durum.esya, titizlik(tip)).ruh);
}

/** Özel müşterinin Teslim'de ekleyeceği söz (ziyaret sözü, Orin'de kehanet, son ziyarette hatıra); sıradan müşteride null. */
export function ozelSoz(durum) {
  const oz = ozelZiyaret(durum, durum.esya?.id);
  if (!oz) return null;
  const { o, sira } = oz;
  const ek = sira > 0 ? ozelHatirlamaEki(defterKaydi(durum.dukkan, { ozel: o.id })) : null; // hatırlama: geçen tamiri anar
  const anahtar = anahtarVerilirMi(durum) ? ANAHTAR_SOZU : null; // sandık anahtarı (Orin 2. gelişi)
  return [ek, ozelZiyaretSozu(durum, o, sira), anahtar].filter(Boolean).join(' ') || null;
}

function ozelZiyaretSozu(durum, o, sira) {
  if (sira === o.dalgalar.length - 1) return o.hatiraSozu;
  const { kehanet } = durum.dukkan.hikaye ?? {};
  if (o.kehanet && kehanet) {
    const tip = tipBul(kehanet.tip);
    return o.kehanetSozu(`${TURLER.find((t) => t.id === tip.tur).ad} ${meslekBul(tip.meslek).ad}`.toLocaleLowerCase('tr'));
  }
  return o.teslimSozleri[sira];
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
// Tezgâhtaki aletlerin adları (yönlendirme iletisi için)
const ALET_ADI = { Incele: 'büyüteç', Sabitle: 'kıskaç', Onar: 'alev lambası', Parlat: 'parlatma tablası', Doldur: 'huni', Run: 'rün kalemi', Tas: 'kuyumcu pensesi', Dikis: 'iğne', Cekic: 'çekiç', Sil: 'sünger', Isik: 'ateşböceği ağı', Halka: 'halka anahtarı', Bile: 'bileği taşı' };

export function aletHedefi(durum, koseId, sahne) {
  const kose = koseHedefi(durum, koseId);
  if (kose.ileti) return kose;
  const { akis } = durum.esya;
  const sira = (s) => akis.findIndex((a) => a.sahne === s);
  if (sira(sahne) < 0) return { ileti: `${durum.esya.adDe} ${ALET_ADI[sahne] ?? 'bu alet'} kullanılmaz` };
  const enIleri = Math.max(sira(akis[1].sahne), sira(durum.gelen.enIleri ?? akis[1].sahne), sira(durum.gelen.sonSahne ?? akis[1].sahne));
  if (sira(sahne) > enIleri) return { ileti: `Daha sırası gelmedi, önce ${akis[enIleri].ad}` };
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
  if (tezgahta) return 'Tepsi boş. Yukarı bak, raftan bir eşya seç.';
  if (dukkan.pencere.length && rafDolu(dukkan)) return 'Raf dolu. Önce raftan bir eşya seç, sonra pencereden yenisini al.';
  if (dukkan.pencere.length) return 'Müşteri pencerede bekliyor. Uzattığı eşyaya tıkla, rafa konsun.';
  if (dukkan.raf.length) return 'Raftan bir eşya seç, gelen tepsisine konsun';
  return 'Dükkân sakin';
}

/** Eli boşken hazır eşyanın müşterisine tıklandı (yönlendirme). */
export const musteriIletisi = (durum) => `Önce hazır tepsisindeki ${belirtme(durum.esya.ad)} al, tezgâha bak`;

/** Türkçe belirtme hâli: "Koruyucu tılsım" → "Koruyucu tılsım’ı", "Kristal küre" → "Kristal küre’yi". */
export function belirtme(ad) {
  const unluler = ad.match(/[aıoueiöü]/gi) ?? ['a'];
  const son = unluler[unluler.length - 1].toLowerCase();
  const ek = { a: 'ı', ı: 'ı', o: 'u', u: 'u', e: 'i', i: 'i', ö: 'ü', ü: 'ü' }[son];
  return /[aıoueiöü]$/i.test(ad) ? `${ad}’y${ek}` : `${ad}’${ek}`;
}
