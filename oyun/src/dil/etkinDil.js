// Oyunda geçerli dil. İngilizce seçiliyse Phaser'ın her Text nesnesi yazısını sözlükten çevirir: `setText` tek
// noktadan yamanır, böylece sahne kodları Türkçe yazmaya devam eder. Dil değişince açık sahneler yeniden kurulur.
import Phaser from 'phaser';
import { cevirmenKur, baslangicDili } from './dil.js';
import { SOZLUK, KALIPLAR } from './en/index.js';

const ANAHTAR = 'dil';
let dil = 'tr';
const cevirmen = cevirmenKur({ sozluk: SOZLUK, kaliplar: KALIPLAR });

export const etkinDil = () => dil;
export const cevir = (metin) => (dil === 'en' ? cevirmen.cevir(metin) : metin);

function kayitliDil() {
  try { return globalThis.localStorage?.getItem(ANAHTAR) ?? null; } catch { return null; }
}
function diliKaydet(d) {
  try { globalThis.localStorage?.setItem(ANAHTAR, d); } catch { /* gizli sekme */ }
}

let turkceBaslik = null;
function belgeyiGuncelle() {
  if (typeof document === 'undefined') return;
  turkceBaslik ??= document.title; // sayfanın kendi (Türkçe) başlığı
  document.documentElement.lang = dil;
  document.title = dil === 'en' ? 'Magic Repair Shop' : turkceBaslik;
}

// main.js en başta bir kez çağırır.
export function diliKur(pencere = globalThis) {
  dil = baslangicDili({ arama: pencere.location?.search ?? '', kayitli: kayitliDil(), tarayici: pencere.navigator?.language ?? '' });
  const asil = Phaser.GameObjects.Text.prototype.setText;
  Phaser.GameObjects.Text.prototype.setText = function setText(deger) {
    if (dil === 'en' && deger !== null && deger !== undefined && deger !== '') {
      deger = Array.isArray(deger) ? deger.map(cevir) : cevir(deger);
    }
    return asil.call(this, deger);
  };
  belgeyiGuncelle();
  pencere.__dil = { etkin: etkinDil, eksikler: () => cevirmen.eksikler(), cevir };
}

// Dil seçici: dili değiştirir, kaydeder ve çalışan sahneleri yeniden başlatır (oyun durumu registry'de kalır).
export function diliDegistir(oyun, yeni) {
  if (yeni === dil) return;
  dil = yeni;
  diliKaydet(yeni);
  belgeyiGuncelle();
  for (const sahne of oyun.scene.getScenes(true)) {
    if (sahne.yenidenCiz) sahne.yenidenCiz(sahne.registry.get('durum')); // Tezgâh: bakış ve kamera yerinde kalır
    else sahne.scene.restart();
  }
}
