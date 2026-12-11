// Sandık (Sueda 2026-12-11): dükkânın köşesinde kilitli sandık. Anahtarı Yaşlı Orin 2. gelişinde verir (hikâyeli ödül,
// sikkeyle alınmaz). Kayıt dukkan.sandik = { anahtar, ... }; yoksa kilitli. Saf JS, Phaser yok. Tasarım 2026-12-11-sandik-design.md.
import { YASLI_ORIN } from '../veri/ozelMusteriler.js';
import { yeniOyunDurumu } from '../durum/oyunDurumu.js';
import { esyaBul } from '../veri/esyalar.js';
import { ton, VARSAYILAN_MUSTERI } from '../veri/musteriTipleri.js';

export const KILITLI_ILETI = 'Kilitli. Anahtarı kimde acaba?';
export const ANAHTAR_SOZU = 'Bu anahtar dükkânın eski sahibindeydi. Köşedeki sandığı açar. Artık senin.';
/** Anahtarı veren: Yaşlı Orin, 2. ziyareti (dalga 3). */
const ANAHTAR_DALGASI = YASLI_ORIN.dalgalar[1];

export const anahtarVarMi = (dukkan) => Boolean(dukkan?.sandik?.anahtar);

/** Teslim edilen eşyayı Orin 2. gelişinde getirdiyse ve anahtar henüz yoksa true. Hikâyesiz oyunda hep false. */
export function anahtarVerilirMi(durum) {
  const { esya, dukkan } = durum;
  if (!esya || !dukkan?.hikaye || anahtarVarMi(dukkan)) return false;
  return dukkan.musteriler?.[esya.id]?.ozel === YASLI_ORIN.id && isinDalgasi(durum) === ANAHTAR_DALGASI;
}

/** Anahtar verildi: sandık kaydı açılır (öbür alanlar korunur). */
export const anahtariVer = (dukkan) => ({ ...dukkan, sandik: { ...(dukkan.sandik ?? {}), anahtar: true } });

/** Tezgâh'ta sandığa tıklandı: kilitliyse ileti (ceza yok), açıksa Sandık ekranı. */
export const sandigaTikla = (dukkan) => (anahtarVarMi(dukkan) ? { sahne: 'Sandik' } : { ileti: KILITLI_ILETI });

/** İşin geldiği dalga: sandıkta bekleyip sonraki dalgada biten iş, geldiği dalgadan sayılır (Orin'in ziyareti kaybolmasın). */
export const isinDalgasi = (durum) => durum.gelen?.dalga ?? durum.dukkan?.hikaye?.dalga;

// --- 2. adım: yarım eşyayı saklama ---
export const SANDIK_YUVA_SAYISI = 3;
/** Eşyası sandığa konan müşterinin sözü, tonuna göre (docs/yazim-rehberi.md). */
export const BEKLEME_SOZLERI = {
  neseli: 'Acelesi yok, sonra uğrarım! Kolay gelsin.',
  resmi: 'Anlıyorum, işiniz çok. Sonra uğrarım.',
  huysuz: 'Hıh. Tamam, sonra gelirim.',
  gizemli: 'Beklerim. Ben hep beklerim.',
  utangac: 'Olur, hiç acelem yok. Sonra uğrarım.',
  telasli: 'Tamam tamam, dönüşte alırım!',
};

/** Sandıktaki yarım işler: [{ esyaId, musteri, is }]; is = durumun eşya, dükkân ve bakış dışındaki her şeyi. */
export const sandiktakiler = (dukkan) => dukkan?.sandik?.esyalar ?? [];
export const sandiktaMi = (dukkan, id) => sandiktakiler(dukkan).some((k) => k.esyaId === id);
const sandigiYaz = (dukkan, esyalar) => ({ ...dukkan, sandik: { ...(dukkan.sandik ?? {}), esyalar } });

/** Tepsideki başlanmış eşyayı sandığa koy (ceza yok: olmuyorsa durum aynı, ileti yönlendirir). -> { durum, ileti } */
export function sandigaKoy(durum) {
  const { esya, gelen, dukkan } = durum;
  const dur = (ileti) => ({ durum, ileti });
  if (!anahtarVarMi(dukkan)) return dur(KILITLI_ILETI);
  if (!esya || !gelen?.alindi) return dur('Tepside eşya yok.');
  if (gelen.hazir) return dur('Bu iş bitti, müşterisine ver.');
  if (!gelen.basladi) return dur('Bu işe daha başlamadın, rafta bekleyebilir.');
  if (sandiktakiler(dukkan).length >= SANDIK_YUVA_SAYISI) return dur('Sandık dolu, önce birini bitir.');
  const { esya: _e, dukkan: _d, bakis: _b, ...is } = durum;
  const musteri = dukkan.musteriler?.[esya.id] ?? VARSAYILAN_MUSTERI;
  const kayit = { esyaId: esya.id, musteri, is: { ...is, gelen: { ...gelen, dalga: isinDalgasi(durum) } } };
  const yeni = yeniOyunDurumu(null, sandigiYaz(dukkan, [...sandiktakiler(dukkan), kayit]));
  return { durum: { ...yeni, bakis: 'tezgah' }, ileti: BEKLEME_SOZLERI[ton(musteri.tip)] };
}

/**
 * Sandıktaki i. işi tepsiye al; kaldığı yerden sürer, müşterisi yeniden sayılır (sabrı simdi'den başlar).
 * Tepside başlanmamış eşya varsa rafa döner; başlanmış ya da hazır iş varsa kilit. -> { durum, ileti }
 */
export function sandiktanAl(durum, i, simdi = Date.now()) {
  const { esya, gelen, dukkan } = durum;
  const kayit = sandiktakiler(dukkan)[i];
  if (!kayit) return { durum, ileti: null };
  if (esya && gelen?.alindi && (gelen.basladi || gelen.hazir)) {
    return { durum, ileti: `Önce tepsideki ${esya.ad} bitsin ya da onu da sandığa koy.` };
  }
  const raf = esya && gelen?.alindi ? [...dukkan.raf, esya.id] : dukkan.raf;
  const kalan = sandiktakiler(dukkan).filter((_, j) => j !== i);
  const yeniDukkan = {
    ...sandigiYaz(dukkan, kalan), raf,
    musteriler: { ...dukkan.musteriler, [kayit.esyaId]: kayit.musteri },
    gelis: { ...(dukkan.gelis ?? {}), [kayit.esyaId]: simdi },
  };
  return { durum: { ...kayit.is, esya: esyaBul(kayit.esyaId), dukkan: yeniDukkan, bakis: 'tezgah' }, ileti: null };
}

/** Yeni dalgada sandıktaki eşyalarla aynı eşyalar pencerenin sonuna kalır (önce sandıktaki biter; kimlik çakışmasın). */
export function sandiktakileriSonaAl(pencere, dukkan) {
  return [...pencere.filter((id) => !sandiktaMi(dukkan, id)), ...pencere.filter((id) => sandiktaMi(dukkan, id))];
}

// --- 3. adım: tamirden artan malzemeler ---
/** Her tamir köşesine bir malzeme (Claude'un önerisi, Sueda onayladı 2026-12-11). */
export const MALZEMELER = [
  { id: 'kristal-tozu', ad: 'Kristal tozu', kose: 'cam' },
  { id: 'run-tozu', ad: 'Rün tozu', kose: 'run' },
  { id: 'ay-ipligi', ad: 'Ay ipliği', kose: 'kagit' },
  { id: 'ejder-pulu', ad: 'Ejder pulu', kose: 'mekanik' },
];
export const DUSME_OLASILIGI = 0.3;
export const MALZEME_EN_COK = 9;
export const malzemeBul = (id) => MALZEMELER.find((m) => m.id === id) ?? null;
export const malzemeSayisi = (dukkan, id) => dukkan?.sandik?.malzemeler?.[id] ?? 0;

/**
 * Teslimde malzeme düşer mi? Anahtar varsa ve zar < %30 ise eşyanın köşesinin malzemesi (iş kalitesinden bağımsız, ceza yok).
 * -> { id, dolu } | null. dolu: o malzemeden 9 var, sandığa girmez.
 */
export function malzemeDususu(durum, zar) {
  const { esya, dukkan } = durum;
  if (!esya || !anahtarVarMi(dukkan) || zar >= DUSME_OLASILIGI) return null;
  const m = MALZEMELER.find((x) => x.kose === esya.kose);
  if (!m) return null;
  return { id: m.id, dolu: malzemeSayisi(dukkan, m.id) >= MALZEME_EN_COK };
}

/** Malzemeyi sandığa ekle (en çok 9). */
export function malzemeEkle(dukkan, id) {
  if (!id || malzemeSayisi(dukkan, id) >= MALZEME_EN_COK) return dukkan;
  const malzemeler = { ...(dukkan.sandik?.malzemeler ?? {}), [id]: malzemeSayisi(dukkan, id) + 1 };
  return { ...dukkan, sandik: { ...(dukkan.sandik ?? {}), malzemeler } };
}

// --- 4. adım: birleştirme ve pencere vitrini ---
/** Aynı üç malzeme → o köşenin tılsımı (16); üç farklı → Gökkuşağı tılsımı (32). Fiyatlar ikinin kuvveti. */
export const TILSIMLAR = [
  { id: 'kristal-tilsim', ad: 'Kristal tılsım', deger: 16, malzeme: 'kristal-tozu' },
  { id: 'run-tilsimi', ad: 'Rün tılsımı', deger: 16, malzeme: 'run-tozu' },
  { id: 'ay-tilsimi', ad: 'Ay tılsımı', deger: 16, malzeme: 'ay-ipligi' },
  { id: 'ejder-tilsimi', ad: 'Ejder tılsımı', deger: 16, malzeme: 'ejder-pulu' },
  { id: 'gokkusagi-tilsimi', ad: 'Gökkuşağı tılsımı', deger: 32, malzeme: null },
];
export const tilsimBul = (id) => TILSIMLAR.find((t) => t.id === id) ?? null;
export const tilsimSayisi = (dukkan, id) => dukkan?.sandik?.tilsimlar?.[id] ?? 0;

/** Seçilen üç malzemeden çıkan tılsımın kimliği; tarif yoksa null. */
export function birlestirmeSonucu(secim) {
  if (secim.length !== 3) return null;
  const farkli = new Set(secim).size;
  if (farkli === 1) return TILSIMLAR.find((t) => t.malzeme === secim[0])?.id ?? null;
  return farkli === 3 ? 'gokkusagi-tilsimi' : null;
}

const sandikAlani = (dukkan, alan, degisen) => ({ ...dukkan, sandik: { ...(dukkan.sandik ?? {}), [alan]: { ...(dukkan.sandik?.[alan] ?? {}), ...degisen } } });

/** Üç malzemeyi birleştir (ceza yok: olmuyorsa dükkân aynı, ileti yönlendirir). -> { dukkan, ileti } */
export function birlestir(dukkan, secim) {
  if (secim.length !== 3) return { dukkan, ileti: 'Üç malzeme seç.' };
  const sonuc = birlestirmeSonucu(secim);
  if (!sonuc) return { dukkan, ileti: 'Üç aynı ya da üç farklı malzeme seç.' };
  const gereken = {};
  for (const id of secim) gereken[id] = (gereken[id] ?? 0) + 1;
  const eksik = Object.keys(gereken).find((id) => malzemeSayisi(dukkan, id) < gereken[id]);
  if (eksik) return { dukkan, ileti: `Yeterli ${malzemeBul(eksik).ad} yok.` };
  const kalan = Object.fromEntries(Object.entries(gereken).map(([id, n]) => [id, malzemeSayisi(dukkan, id) - n]));
  const yeni = sandikAlani(sandikAlani(dukkan, 'malzemeler', kalan), 'tilsimlar', { [sonuc]: tilsimSayisi(dukkan, sonuc) + 1 });
  return { dukkan: yeni, ileti: `${tilsimBul(sonuc).ad} hazır!` };
}

/** Tılsımı pencere vitrinine koy (en çok 1). -> { dukkan, ileti } */
export function vitrineKoy(dukkan, id) {
  if (dukkan.sandik?.vitrin) return { dukkan, ileti: 'Vitrinde zaten bir tılsım var.' };
  if (!tilsimSayisi(dukkan, id)) return { dukkan, ileti: `${tilsimBul(id).ad} yok.` };
  const yeni = sandikAlani(dukkan, 'tilsimlar', { [id]: tilsimSayisi(dukkan, id) - 1 });
  return { dukkan: { ...yeni, sandik: { ...yeni.sandik, vitrin: id } }, ileti: `${tilsimBul(id).ad} vitrinde. Sıradaki müşteri görürse alır.` };
}

/** Vitrindeki tılsımı sandığa geri al. */
export function vitrindenAl(dukkan) {
  const id = dukkan.sandik?.vitrin;
  if (!id) return dukkan;
  const yeni = sandikAlani(dukkan, 'tilsimlar', { [id]: tilsimSayisi(dukkan, id) + 1 });
  return { ...yeni, sandik: { ...yeni.sandik, vitrin: null } };
}

/** Teslimde müşteri vitrindeki tılsımı alır: ödemeye eklenecek sikke (yoksa 0). */
export const vitrinOdemesi = (durum) => tilsimBul(durum.dukkan?.sandik?.vitrin)?.deger ?? 0;

/** Vitrin rafı ve üstündeki tılsımın yeri (sanat pikseli): pencerenin sağında duvarda. Süsler buraya konmaz. */
export const VITRIN_KUTUSU = { x: 213, y: 103, w: 16, h: 15, ad: 'vitrin' };
/** Süs yerleştirmede engel: sandık açıksa vitrin rafı (Sueda: "Pencerenin orada dekorasyon varsa?"). */
export const vitrinEngelleri = (dukkan) => (anahtarVarMi(dukkan) ? [VITRIN_KUTUSU] : []);
