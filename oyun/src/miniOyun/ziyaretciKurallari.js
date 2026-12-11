// Mini oyunlar (Sueda 2026-12-09): her dalgada eşya getirmeyen bir ziyaretçi oyun teklif eder. Phaser kullanmaz.
// 12 oyun her oynayışta karışık sırayla dalgalara dağıtılır; yapılmamış oyunlar atlanır (yavaş yavaş eklenir).
// Ceza yok: reddetmek, kaçırmak ya da kaybetmek sikke düşürmez. Tasarım docs/superpowers/specs/2026-12-09-mini-oyunlar-design.md
import { kazancEkle } from '../tezgah/gunSonu.js';
import { musteriSec } from '../veri/musteriTipleri.js';

/** Liste docs/mini-oyunlar-listesi.md; sahne: oyunun Phaser sahnesi (yapılmışsa). */
export const MINI_OYUNLAR = [
  { id: 'run21', ad: 'Rün 21', yapildi: true, sahne: 'Run21', davet: 'bir el Rün 21 oynayalım mı' },
  { id: 'kazi-kazan', ad: 'Kazı kazan parşömen', yapildi: true, sahne: 'KaziKazan', davet: 'bir parşömen kazıyalım mı' },
  { id: 'kristal-hafiza', ad: 'Kristal hafıza', yapildi: true, sahne: 'KristalHafiza', davet: 'kristallerin eşlerini bulabilir misin' },
  { id: 'uc-sise', ad: 'Üç şişe', yapildi: true, sahne: 'UcSise', davet: 'iksirin hangi şişede olduğunu bulabilir misin' },
  { id: 'buyulu-zar', ad: 'Büyülü zar', yapildi: true, sahne: 'BuyuluZar', davet: 'bir el Büyülü zar atalım mı' },
  { id: 'yuksek-alcak', ad: 'Yüksek mi alçak mı', yapildi: true, sahne: 'YuksekAlcak', davet: 'fal kartlarımla bir tahmin oyunu oynayalım mı' },
  { id: 'iksir-karistir', ad: 'İksir karıştır', yapildi: true, sahne: 'IksirKaristir', davet: 'tarifimden bir iksir karıştırabilir misin' },
  { id: 'sikke-cevir', ad: 'Sikke çevir', yapildi: true, sahne: 'SikkeCevir', davet: 'kesemi ortaya koyuyorum, yazı mı tura mı oynayalım mı', odulSozu: 'Bilirsen kesem 24 sikkeye kadar büyür.' },
  { id: 'run-carki', ad: 'Rün çarkı', yapildi: true, sahne: 'RunCarki', davet: 'rün çarkımı bir kez çevirmek ister misin', odulSozu: 'Doğru anda durdurursan 24 sikkeye kadar.' },
  { id: 'kedi-kupasi', ad: 'Kedi kupası', yapildi: true, sahne: 'KediKupasi', davet: 'dostunla bir kupa oyunu oynayalım mı' },
  { id: 'takas-pazarligi', ad: 'Takas pazarlığı', yapildi: true, sahne: 'TakasPazarligi', davet: 'şu kristal biblo için pazarlık edelim mi', odulSozu: 'Fiyatı tutturursan sikkeler senin.' },
  { id: 'yildiz-fali', ad: 'Yıldız falı', yapildi: true, sahne: 'YildizFali', davet: 'yıldızlardan falıma bakar mısın' },
].map((o) => ({ yapildi: false, ...o }));

/** Oyun sonucuna göre ödül (sikke). Kaybetmek 0: ceza yok. */
export const ODUL = { kazandi: 12, berabere: 4, kaybetti: 0 };

export const miniOyunBul = (id) => MINI_OYUNLAR.find((o) => o.id === id) ?? null;

/** 12 oyunun karışık sırası (Fisher–Yates). */
export function oyunSirasi(rastgele = Math.random) {
  const s = MINI_OYUNLAR.map((o) => o.id);
  for (let i = s.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(rastgele() * (i + 1)));
    [s[i], s[j]] = [s[j], s[i]];
  }
  return s;
}

/** Dalga N'nin oyunu: sıranın (N-1). yerinden başlayıp ilk yapılmış oyun. Eski kayıtta sıra yoksa liste sırası. */
export function dalganinOyunu(dukkan) {
  const sira = dukkan?.oyunSirasi ?? MINI_OYUNLAR.map((o) => o.id);
  const bas = ((dukkan?.hikaye?.dalga ?? 1) - 1) % sira.length;
  for (let k = 0; k < sira.length; k++) {
    const id = sira[(bas + k) % sira.length];
    if (miniOyunBul(id)?.yapildi) return id;
  }
  return null;
}

/** Dalganın ziyaretçisi: oyunu ve görünüşü (sıradan müşteri tipi); pencere boşalınca gelir. */
export function yeniZiyaretci(dukkan, rastgele = Math.random) {
  const oyun = dalganinOyunu(dukkan);
  return oyun ? { oyun, tip: musteriSec(rastgele), hal: 'bekliyor' } : null;
}

/** Pencerede ziyaretçi var mı: bekliyor, pencere boş ve hazır eşyanın sahibi beklemiyor. */
export function ziyaretciGorunurMu(durum) {
  const { dukkan, gelen } = durum;
  if (dukkan?.ziyaretci?.hal !== 'bekliyor') return false;
  if ((dukkan.pencere ?? []).length) return false;
  return !(durum.esya && gelen?.alindi && gelen?.hazir);
}

const ziyaretciHali = (durum, hal) => ({ ...durum, dukkan: { ...durum.dukkan, ziyaretci: { ...durum.dukkan.ziyaretci, hal } } });

/** "Şimdi değil": ziyaretçi gider (bedeli yok). -> { durum, ileti } */
export const teklifiReddet = (durum) => ({ durum: ziyaretciHali(durum, 'gitti'), ileti: 'Ziyaretçi el salladı, başka zaman uğrar' });

/** "Oyna": oyun açılır; ziyaretçi bu dalgada bir kez oynar. */
export const oyunaBasla = (durum) => ziyaretciHali(durum, 'oynandi');

/** Oyun bitti: sonuç 'kazandi' | 'berabere' | 'kaybetti' → sikke eklenir (kaybetmek düşürmez). */
export function oduluVer(durum, sonuc) {
  return sikkeEkle(durum, ODUL[sonuc] ?? 0);
}

/** Doğrudan sikke ekler (ödülü tablodan gelmeyen oyunlar için, ör. Sikke çevir). */
export function sikkeEkle(durum, n) {
  return { ...durum, dukkan: kazancEkle({ ...durum.dukkan, sikke: (durum.dukkan.sikke ?? 0) + n }, n) }; // gün sonu özeti de sayar
}
