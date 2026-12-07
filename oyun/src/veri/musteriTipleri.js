// Müşteri tipleri (Sueda, 2026-12-06): 9 tür × 16 meslek, anlamsız 14 birleşim çıkınca 130 tip.
// Tasarım: docs/superpowers/specs/2026-12-06-musteri-tipleri-design.md. Phaser kullanmaz.
// Bu adımda yalnız görünüş; oyun özellikleri (bekleme, sabır, titizlik…) sonraki adımlarda eklenecek.

export const TURLER = [
  { id: 'insan', ad: 'İnsan' }, { id: 'elf', ad: 'Elf' }, { id: 'cuce', ad: 'Cüce' },
  { id: 'ork', ad: 'Ork' }, { id: 'goblin', ad: 'Goblin' }, { id: 'iskelet', ad: 'İskelet' },
  { id: 'kertenkele', ad: 'Kertenkele' }, { id: 'hayalet', ad: 'Hayalet' }, { id: 'kedi', ad: 'Kedi' },
];

// Varyant: giysi (gövde), koyu (gövde kenarı), sac, baslik (şapka/miğfer/kapüşon), bant (başlıktaki süs).
const v = (ad, giysi, koyu, sac, baslik, bant) => ({ ad, giysi, koyu, sac, baslik, bant });

export const MESLEKLER = [
  { id: 'cadi', ad: 'Cadı', varyantlar: [
    v('Mor', '#7a3a8a', '#5a2868', '#e88050', '#7a3a8a', '#c03048'),
    v('Yosun', '#3a7a40', '#285a2c', '#202830', '#2c3848', '#60a070'),
    v('Kabak', '#2a2430', '#1a1620', '#3a2418', '#d87028', '#a04818')] },
  { id: 'buyucu', ad: 'Büyücü', varyantlar: [
    v('Gece', '#2c4a60', '#1c3448', '#e0e0d8', '#2c4a60', '#f0e070'),
    v('Kızıl', '#8a2c2c', '#601c1c', '#d8d0c0', '#8a2c2c', '#f0c040'),
    v('Ak', '#c8c8d0', '#9a9aa8', '#f0f0e8', '#c8c8d0', '#60a0e0')] },
  { id: 'sovalye', ad: 'Şövalye', varyantlar: [
    v('Çelik', '#9aa4b0', '#6a7480', '#a8b0bc', '#a8b0bc', '#d03028'),
    v('Altın', '#c0a050', '#8a7030', '#c8b060', '#d0b060', '#3060c0'),
    v('Kara', '#4a4a58', '#30303c', '#5a5a68', '#5a5a68', '#e0e0e0')] },
  { id: 'okcu', ad: 'Okçu', varyantlar: [
    v('Orman', '#4a7a38', '#345a26', '#f0d070', '#3a6a2c', '#8a5a30'),
    v('Toprak', '#8a6a40', '#64482a', '#6a3a1c', '#6a5030', '#4a7a38'),
    v('Sonbahar', '#a05a28', '#783e18', '#c05020', '#7a4a20', '#d0a040')] },
  { id: 'soylu', ad: 'Soylu', varyantlar: [
    v('Gümüş', '#9a9aa8', '#6e6e7c', '#8a5028', '#e8b830', '#3060c0'),
    v('Gül', '#c05070', '#902e4c', '#f0d070', '#e8b830', '#e04050'),
    v('Zümrüt', '#2a7a5a', '#1c5a40', '#3a2418', '#e8b830', '#40c080')] },
  { id: 'bahcivan', ad: 'Bahçıvan', varyantlar: [
    v('Çimen', '#6a7a40', '#4c5a2c', '#8a5028', '#d8b060', '#a07830'),
    v('Toprak', '#7a5a3a', '#5a4028', '#3a2418', '#e0c070', '#c05040'),
    v('Çiçek', '#5a7aa0', '#405a78', '#e88050', '#d8b060', '#e070a0')] },
  { id: 'demirci', ad: 'Demirci', varyantlar: [
    v('Deri', '#8a5a30', '#64401e', '#c05020', '#5a3a20', '#a0a0a8'),
    v('Kurum', '#4a4448', '#302c30', '#202018', '#3a3030', '#d07020'),
    v('Kor', '#9a4a28', '#70341a', '#6a3a1c', '#5a2c18', '#f0a030')] },
  { id: 'tuccar', ad: 'Tüccar', varyantlar: [
    v('Safran', '#c08a30', '#906420', '#3a2418', '#a02828', '#e8b830'),
    v('Lacivert', '#2c3c70', '#1c2850', '#202018', '#a02828', '#d0b060'),
    v('Bordo', '#7a2a3a', '#581c28', '#6a3a1c', '#2c3c70', '#e8b830')] },
  { id: 'gezgin', ad: 'Gezgin', varyantlar: [
    v('Yol', '#2a7a8a', '#1c5a68', '#8a5028', '#6a4428', '#a07040'),
    v('Toz', '#9a8a6a', '#706448', '#3a2418', '#7a5a38', '#c05040'),
    v('Yaprak', '#5a7a3a', '#405a28', '#c06030', '#5a3e24', '#e0c070')] },
  { id: 'golge', ad: 'Gölge', varyantlar: [
    v('Kara', '#2a2a30', '#18181c', '#202020', '#2a2a30', '#a02828'),
    v('Gece mavisi', '#24304a', '#161e30', '#202020', '#24304a', '#5080c0'),
    v('Kan', '#4a1c20', '#301014', '#202020', '#3a1c20', '#c03030')] },
  { id: 'veba', ad: 'Veba doktoru', varyantlar: [
    v('Kül', '#5a5040', '#3a3428', '#202020', '#5a5040', '#d8ceb0'),
    v('Kara', '#2c2a2c', '#1a181a', '#202020', '#2c2a2c', '#c8c0a8'),
    v('Yosun', '#3e4a34', '#2a3222', '#202020', '#3e4a34', '#d8ceb0')] },
  { id: 'kapusonlu', ad: 'Kapüşonlu', varyantlar: [
    v('Mor', '#5a2a90', '#3e1a68', '#202020', '#5a2a90', '#e040f0'),
    v('Kızıl', '#8a2020', '#601414', '#202020', '#8a2020', '#f0a030'),
    v('Zehir', '#2a5a30', '#1a3e20', '#202020', '#2a5a30', '#a0f040')] },
  { id: 'muhafiz', ad: 'Muhafız', varyantlar: [
    v('Kale', '#5a4030', '#3e2c20', '#3a2418', '#8a929c', '#c0c0c8'),
    v('Saray', '#a02828', '#781c1c', '#202018', '#c0a050', '#e8e8e8'),
    v('Sınır', '#3a5a40', '#28402c', '#6a3a1c', '#7a828c', '#c0c0c8')] },
  { id: 'postaci', ad: 'Postacı', varyantlar: [
    v('Mavi', '#3a5a8a', '#284068', '#3a2418', '#2c4470', '#e8c040'),
    v('Kırmızı', '#a03030', '#782020', '#202018', '#802424', '#e8c040'),
    v('Yeşil', '#3a7050', '#28503a', '#c06030', '#2c5a40', '#f0f0e0')] },
  { id: 'simyaci', ad: 'Simyacı', varyantlar: [
    v('Bakır', '#a0602c', '#784420', '#e0e0d8', '#6a4428', '#40c0a0'),
    v('İksir', '#3a6a7a', '#284a58', '#8a5028', '#2a4a58', '#c040e0'),
    v('Kükürt', '#8a8a30', '#646420', '#202018', '#5a5a20', '#f0e040')] },
  { id: 'yabanci', ad: 'Yabancı', varyantlar: [
    v('Kazak', '#5a3428', '#40241c', '#4a2c1c', '#e0e0e8', '#c0c0d0'),
    v('Kot', '#4a6a90', '#344c6a', '#202018', '#30303a', '#e04040'),
    v('Neon', '#d04080', '#a02c60', '#f0d070', '#40e0d0', '#f0f040')] },
];

const CIKARILANLAR = new Set([
  'hayalet-demirci', 'hayalet-bahcivan', 'hayalet-okcu', 'hayalet-sovalye', 'hayalet-muhafiz', 'hayalet-postaci', 'hayalet-yabanci',
  'iskelet-bahcivan', 'iskelet-yabanci', 'kedi-demirci', 'kedi-veba', 'goblin-soylu', 'goblin-yabanci', 'kertenkele-yabanci',
]);

export const MUSTERI_TIPLERI = TURLER.flatMap((t) => MESLEKLER
  .map((m) => ({ id: `${t.id}-${m.id}`, tur: t.id, meslek: m.id, ad: `${t.ad} · ${m.ad}` }))
  .filter((tip) => !CIKARILANLAR.has(tip.id)));

const TIP_DIZINI = new Map(MUSTERI_TIPLERI.map((t) => [t.id, t]));
export const tipBul = (id) => TIP_DIZINI.get(id) ?? null;
export const meslekBul = (id) => MESLEKLER.find((m) => m.id === id) ?? null;

/** Eski kayıtlarda ya da kısayollarda müşteri yoksa kullanılan. */
export const VARSAYILAN_MUSTERI = { tip: 'insan-gezgin', varyant: 0 };

/** Rastgele bir müşteri: { tip, varyant }. Şimdilik bütün tipler eşit olasılıkta (nadirlik sonraki adımlarda). */
export function musteriSec(rastgele = Math.random) {
  const tip = MUSTERI_TIPLERI[Math.min(MUSTERI_TIPLERI.length - 1, Math.floor(rastgele() * MUSTERI_TIPLERI.length))].id;
  const varyant = Math.min(2, Math.floor(rastgele() * 3));
  return { tip, varyant };
}

// --- Titizlik (2. adım): Teslim'deki tepki eşiklerini değiştirir. Meslekten taban, tür bir basamak kaydırır. ---
export const TITIZLIKLER = ['rahat', 'normal', 'titiz'];
const TITIZ_MESLEKLER = new Set(['soylu', 'simyaci', 'buyucu', 'demirci']);
const RAHAT_MESLEKLER = new Set(['gezgin', 'bahcivan', 'okcu', 'yabanci']);
const TUR_KAYMASI = { ork: -1, goblin: -1, cuce: 1, elf: 1 };

export function titizlik(tipId) {
  const tip = tipBul(tipId) ?? tipBul(VARSAYILAN_MUSTERI.tip);
  const taban = TITIZ_MESLEKLER.has(tip.meslek) ? 2 : RAHAT_MESLEKLER.has(tip.meslek) ? 0 : 1;
  return TITIZLIKLER[Math.max(0, Math.min(2, taban + (TUR_KAYMASI[tip.tur] ?? 0)))];
}

/** Müşteri titizliğini fişteki sözüyle belli eder (Sueda: "sözünden anlaşılsın"); normalde cümle yok. */
export const titizlikSozu = (t) => ({ titiz: 'İz istemem, lütfen dikkatli ol!', rahat: 'Ufak bir iz dert değil.' }[t] ?? null);

// --- Konuşma tonu (3. adım): fiş ve Teslim cümlelerinin başı tondan. Meslekten gelir; hayalet ve ork türü ezer. ---
export const TONLAR = ['neseli', 'resmi', 'huysuz', 'gizemli', 'utangac', 'telasli'];
const MESLEK_TONU = {
  bahcivan: 'neseli', tuccar: 'neseli', gezgin: 'neseli',
  soylu: 'resmi', sovalye: 'resmi', muhafiz: 'resmi',
  demirci: 'huysuz', veba: 'huysuz',
  golge: 'gizemli', kapusonlu: 'gizemli', buyucu: 'gizemli', cadi: 'gizemli',
  okcu: 'utangac', yabanci: 'utangac',
  postaci: 'telasli', simyaci: 'telasli',
};
const TUR_TONU = { hayalet: 'gizemli', ork: 'huysuz' };

export function ton(tipId) {
  const tip = tipBul(tipId) ?? tipBul(VARSAYILAN_MUSTERI.tip);
  return TUR_TONU[tip.tur] ?? MESLEK_TONU[tip.meslek];
}

const TON_SOZLERI = {
  neseli: { fisBasi: 'Merhaba merhaba!', mutluBasi: 'Oleey!', memnun: 'Fena değil, sağ ol! Ama…', uzgun: 'Eh… Olsun, yine de sağ ol.' },
  resmi: { fisBasi: 'İyi günler, usta.', mutluBasi: 'Takdire şayan.', memnun: 'Tatmin edici. Yalnız…', uzgun: 'Beklentimin altında, açıkçası.' },
  huysuz: { fisBasi: 'Hıh.', mutluBasi: 'Hıh, iyi iş.', memnun: 'İdare eder. Ama…', uzgun: 'Bu mu yani? Hiç beğenmedim.' },
  gizemli: { fisBasi: 'Kader beni buraya getirdi…', mutluBasi: 'Kehanet doğru çıktı…', memnun: 'Yıldızlar razı… ama…', uzgun: 'Gölgeler bundan hoşlanmadı.' },
  utangac: { fisBasi: 'Şey… rahatsız etmiyorum umarım…', mutluBasi: 'Ah… çok güzel olmuş…', memnun: 'T-teşekkürler… ama şey…', uzgun: 'Ş-şey… sorun değil… galiba.' },
  telasli: { fisBasi: 'Çabuk, çabuk, vaktim yok!', mutluBasi: 'Harika, hemen gidiyorum!', memnun: 'Tamam tamam, olur! Ama…', uzgun: 'Off, olmamış ama koşmam lazım!' },
};
/** Tonun sözleri { fisBasi, mutluBasi, memnun, uzgun }; bilinmeyen ton → neşeli. */
export const tonSozleri = (t) => TON_SOZLERI[t] ?? TON_SOZLERI.neseli;

// --- Sabır (6. adım): uzun bekleyen sabırsızlanır (yüz + "Nihayet…"); ceza yok. Meslekten taban, tür kaydırır. ---
export const SABIRLAR = ['kisa', 'orta', 'uzun'];
export const SABIR_SURESI = { kisa: 120000, orta: 240000, uzun: 360000 }; // ms
const KISA_SABIRLI = new Set(['postaci', 'simyaci', 'soylu', 'tuccar']);
const UZUN_SABIRLI = new Set(['bahcivan', 'gezgin', 'buyucu', 'okcu']);
const SABIR_KAYMASI = { elf: 1, iskelet: 1, hayalet: 1, goblin: -1, ork: -1 };

export function sabir(tipId) {
  const tip = tipBul(tipId) ?? tipBul(VARSAYILAN_MUSTERI.tip);
  const taban = KISA_SABIRLI.has(tip.meslek) ? 0 : UZUN_SABIRLI.has(tip.meslek) ? 2 : 1;
  return SABIRLAR[Math.max(0, Math.min(2, taban + (SABIR_KAYMASI[tip.tur] ?? 0)))];
}
