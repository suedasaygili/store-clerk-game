// Müşteri hatırlaması (Sueda 2026-12-11: "Herkese isim, bazıları geri gelir"). Phaser kullanmaz.
// Her müşterinin türüne uygun bir adı olur; teslim edilen her iş deftere yazılır; yeni dalgada defterden
// bazıları yeni eşyayla geri gelir ve geçen tamiri anar. Yalnız söz değişir: ödeme ve kurallar aynı (ceza yok).
// Tasarım: docs/superpowers/specs/2026-12-11-musteri-hatirlama-design.md
import { tipBul, titizlik, VARSAYILAN_MUSTERI } from '../veri/musteriTipleri.js';
import { musteriTepkisi } from '../aletler/teslim/teslimKurallari.js';
import { esyaBul } from '../veri/esyalar.js';

/** Türe göre adlar (Claude'un önerisi). Özel müşterilerin adları (Orin, Grimsa, Pip…) burada yok. */
export const ISIMLER = {
  insan: ['Ayla', 'Bora', 'Defne', 'Kerem', 'Lale', 'Tamer', 'Nehir', 'Selim', 'Melek', 'Oğuz'],
  elf: ['Nirel', 'Aelin', 'Thalor', 'Sylwen', 'Elrin', 'Faelis', 'Ilvar', 'Lunara'],
  cuce: ['Borka', 'Thrak', 'Brumli', 'Gundra', 'Haldi', 'Torvi', 'Rugga', 'Barlin'],
  ork: ['Grub', 'Mazga', 'Thokk', 'Urzla', 'Krag', 'Brakka', 'Gorza', 'Dumok'],
  goblin: ['Zıpzıp', 'Fıstık', 'Nikko', 'Skrit', 'Tıngır', 'Zub', 'Kıvrak', 'Pırtık'],
  iskelet: ['Kemal Kemik', 'Takırdak', 'Osso', 'Kaburga Ana', 'Çıtır', 'Bilye', 'Sökük', 'Kaval'],
  kertenkele: ['Sssira', 'Kssar', 'Yeşim', 'Pullu', 'Ssaval', 'Kıvrım', 'Saz', 'Zümra'],
  hayalet: ['Fısıltı', 'Puslu', 'Ninni', 'Esinti', 'Sisli Bey', 'Huu', 'Gölge', 'Serin'],
  kedi: ['Pamuk', 'Tarçın', 'Minnoş', 'Boncuk', 'Karamel', 'Fındık', 'Paşa', 'Mırmır'],
};

const turAdlari = (tipId) => ISIMLER[tipBul(tipId)?.tur] ?? ISIMLER.insan;

/** Müşteri tipinin türünden bir ad; `kullanilan`daki adlar (liste bitmediyse) atlanır. */
export function adSec(tipId, rastgele = Math.random, kullanilan = new Set()) {
  const hepsi = turAdlari(tipId);
  const bos = hepsi.filter((a) => !kullanilan.has(a));
  const liste = bos.length ? bos : hepsi;
  return liste[Math.min(liste.length - 1, Math.floor(rastgele() * liste.length))];
}

/** Adı olmayan sıradan müşterilere ad verir (yeni nesne). Özel müşteri ve adı olan değişmez; dalgada ad tekrarlanmaz. */
export function adlariVer(musteriler, rastgele = Math.random) {
  const kullanilan = new Set(Object.values(musteriler).map((m) => m.ad).filter(Boolean));
  const yeni = {};
  for (const [id, m] of Object.entries(musteriler)) {
    if (m.ozel || m.ad) { yeni[id] = m; continue; }
    const ad = adSec(m.tip, rastgele, kullanilan);
    kullanilan.add(ad);
    yeni[id] = { ...m, ad };
  }
  return yeni;
}

// --- Defter: teslim edilen işler ---
export const DEFTER_SINIRI = 20;

/** Teslim anındaki iş kaydı; eşya yoksa null. */
export function teslimKaydi(durum) {
  if (!durum.esya) return null;
  const m = durum.dukkan?.musteriler?.[durum.esya.id] ?? VARSAYILAN_MUSTERI;
  const { ruh } = musteriTepkisi(durum.hasarlar, durum.esya, titizlik(m.tip));
  return {
    ad: m.ad ?? null, tip: m.tip, varyant: m.varyant, ...(m.ozel ? { ozel: m.ozel } : {}),
    esya: durum.esya.id, ruh, iz: durum.hasarlar.length, paket: Boolean(durum.gelen?.paket),
  };
}

const ayniKisi = (a, b) => (a.ozel || b.ozel ? a.ozel === b.ozel : a.ad === b.ad && a.tip === b.tip);

/** Kaydı deftere yazar: aynı kişinin eski kaydı silinir, yenisi sona eklenir; en eskiler sınırdan düşer. */
export function defteriGuncelle(defter = [], kayit) {
  if (!kayit) return defter;
  return [...defter.filter((k) => !ayniKisi(k, kayit)), kayit].slice(-DEFTER_SINIRI);
}

// --- Geri gelme ---
export const GERI_GELME_SANSI = 0.25;

/**
 * Yeni dalgada her sıradan yere `olasilik` şansla defterden biri gelir: aynı yüz ve ad, `onceki` ziyaretiyle.
 * `korunan` yerler (özel müşteri, kehanet) değişmez; özel müşteri kayıtları sıradan yere gelmez; kişi bir kez gelir.
 */
export function geriGelenleriSec(musteriler, korunan = [], defter = [], rastgele = Math.random, olasilik = GERI_GELME_SANSI) {
  const yeni = { ...musteriler };
  const kullanilan = new Set(Object.values(musteriler).map((m) => m.ad).filter(Boolean));
  const gelenler = new Set();
  for (const id of Object.keys(musteriler)) {
    if (korunan.includes(id) || musteriler[id].ozel) continue;
    if (rastgele() >= olasilik) continue;
    const adaylar = defter.filter((k) => !k.ozel && k.ad && !gelenler.has(k) && !kullanilan.has(k.ad));
    if (!adaylar.length) continue;
    const k = adaylar[Math.min(adaylar.length - 1, Math.floor(rastgele() * adaylar.length))];
    gelenler.add(k);
    kullanilan.add(k.ad);
    yeni[id] = { tip: k.tip, varyant: k.varyant, ad: k.ad, onceki: { esya: k.esya, ruh: k.ruh, iz: k.iz, paket: k.paket } };
  }
  return yeni;
}

// --- Sözler (doğal, kısa; ilk kelimeler farklı, docs/yazim-rehberi.md kural 7) ---
const kucuk = (s) => s.toLocaleLowerCase('tr');

/** Geri gelen müşterinin fişteki ilk sözü (ton başı kadar kısa, fiş kâğıdına sığsın): geçen seferki eşya ve ruh hâline göre. */
export function hatirlamaSozu(onceki) {
  if (!onceki) return null;
  const ad = esyaBul(onceki.esya)?.ad ?? 'Eşyam';
  if (onceki.paket && onceki.ruh !== 'uzgun') return 'Beni hatırladın mı? O kurdeleyi hâlâ saklıyorum.';
  return {
    mutlu: `Ben geldim! ${ad} hâlâ pırıl pırıl.`,
    memnun: `Tanıdın mı? ${ad} iyi gidiyor.`,
    uzgun: 'Geçen sefer iz kalmıştı ama yine sana geldim.',
  }[onceki.ruh] ?? 'Selam, ben yine geldim.';
}

/** Özel müşterinin tekrar ziyaretinde, Teslim'de geçen tamire göre kısa ek. */
export function ozelHatirlamaEki(onceki) {
  if (!onceki) return null;
  return {
    mutlu: 'Geçen seferki işini hâlâ herkese anlatıyorum.',
    memnun: 'Geçen seferkinden de memnundum bu arada.',
    uzgun: 'Geçen sefer biraz iz kalmıştı, bakalım bu sefer nasıl.',
  }[onceki.ruh] ?? null;
}
