// Oyunun sabit ölçüleri ve renkleri. Değerler tasarımdaki İncele ekranından alındı.
export const GENISLIK = 1320;
export const YUKSEKLIK = 640;

// Sol: aletin çalışma alanı. Sağ: müşteri fişi, bilgi, Geri/İleri.
export const ALAN = { x: 0, y: 72, w: 800, h: 560 };
export const PANEL = { x: 808, y: 72, w: 512, h: 560 };

export const RENK = {
  zemin: '#120f1c',
  panel: '#1a1528',
  cizgi: '#3a3450',
  vurgu: '#f0b35a',
  bittiZemin: '#3a5a48',
  bittiYazi: '#cfe8d8',
  bekleyenYazi: '#8a8299',
  yazi: '#ece3d0',
  fisZemin: '#efe3c4',
  fisYazi: '#3b2516',
  fisBaslik: '#7a5a3a',
  sizinti: '#c9a6ff',
  bulunmamis: '#6e6684',
};

// Yazılar Pixelify Sans; rakamlar her zaman Press Start 2P (Pixelify'da 5→S, 2→Z gibi okunuyor).
export const YAZI = '"Pixelify Sans"';
export const SAYI = '"Press Start 2P"';

// Playtest sürümü (Sueda 2026-12-08: "başkasına da atayım"): sayfa `window.OYUN_PLAYTEST = true` derse oyun hep baştan
// başlar, ?ekran / ?dalga kısayolları ve "Deneme kısayolları" düğmesi kapanır.
export const playtestMi = () => globalThis.OYUN_PLAYTEST === true;
