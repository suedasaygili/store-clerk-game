// Telefonda oynama (Sueda 2026-12-10: "deneme işlerini telefonda da yapabilmem için telefon tarayıcısında da açılabilsin").
// Oyun 1320×640 (yatay); telefonda: dik tutunca "yan çevir" uyarısı, ilk dokunuşta tam ekran + yatay kilit (Android),
// sayfa kaydırma / iki dokunuşla yakınlaşma / uzun basınca menü kapalı. iPhone tam ekranı desteklemez: "Ana Ekrana Ekle".

/** Tam ekran ister (destek varsa ve henüz değilse), sonra yatay yöne kilitlemeyi dener. İstendiyse true. */
export async function tamEkranIste(belge, ekran) {
  const kok = belge.documentElement;
  if (belge.fullscreenElement || belge.webkitFullscreenElement) return false;
  const iste = kok.requestFullscreen ?? kok.webkitRequestFullscreen;
  if (!iste) return false;
  try { await iste.call(kok); } catch { return false; }
  try { await ekran.orientation?.lock?.('landscape'); } catch { /* bazı tarayıcılar kilitlemez; sorun değil */ }
  return true;
}

const STIL = `
  html, body { overscroll-behavior: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }
  #oyun { height: 100dvh; touch-action: none; }
  #oyun canvas { touch-action: none; }
  #yanCevir { display: none; position: fixed; inset: 0; z-index: 20; background: #120f1c; color: #ece3d0;
    font: 700 22px "Pixelify Sans", system-ui, sans-serif; text-align: center; place-content: center; gap: 14px; padding: 24px; }
  #yanCevir .simge { font-size: 64px; color: #f0b35a; }
  #yanCevir .not { font-weight: 400; font-size: 16px; color: #a89fbc; }
  @media (orientation: portrait) and (pointer: coarse) { #yanCevir { display: grid; } }
`;

/** Sayfaya telefon stilini, "yan çevir" uyarısını ve ilk dokunuşta tam ekranı ekler. */
export function telefonKabugunuKur(pencere = globalThis.window, cevir = (m) => m) {
  if (!pencere?.document) return;
  const belge = pencere.document;
  const stil = belge.createElement('style');
  stil.textContent = STIL;
  belge.head.appendChild(stil);
  const uyari = belge.createElement('div');
  uyari.id = 'yanCevir';
  uyari.innerHTML = `<div class="simge">↻</div><div>${cevir('Telefonu yan çevir')}</div>`
    + `<div class="not">${cevir('Oyun yatay ekranda oynanır. iPhone\'da tam ekran için: Paylaş › Ana Ekrana Ekle.')}</div>`;
  belge.body.appendChild(uyari);
  const dokunmatik = pencere.matchMedia?.('(pointer: coarse)').matches;
  if (dokunmatik) {
    pencere.addEventListener('pointerup', () => { tamEkranIste(belge, pencere.screen); }, { once: true });
  }
}
