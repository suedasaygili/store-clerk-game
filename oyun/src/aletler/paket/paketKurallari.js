// Hediye paketi (yeni alet, 2026-12-09; Sueda kartta seçti). Phaser kullanmaz; doğrudan test edilir.
// Hazır eşya kutuya konur, kurdele yatay ve dikey çekilir, ortaya fiyonk bağlanır. İsteğe bağlı: paketsiz teslim aynen,
// yarım paket sayılmaz (ceza yok), paketli teslimde müşteri bahşiş verir.

/** bahsis: paketli teslimde müşterinin fazladan verdiği sikke. */
export const PAKET = { bahsis: 4 };

/** Teslimde bahşiş: eşya paketliyse PAKET.bahsis, değilse 0. */
export const teslimBahsisi = (durum) => (durum.esya && durum.gelen?.paket ? PAKET.bahsis : 0);

/** Kutunun yeri (çalışma alanı px, 4'e bölünebilir: piksel sanatıyla hizalı); pay: kenarı "geçmiş" saymak için içeride kalabilecek px. */
PAKET.kutu = { x: 240, y: 160, w: 320, h: 240 };
PAKET.pay = 12;
PAKET.fiyonkYaricap = 48;

export const kutuOrtasi = (k = PAKET.kutu) => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 });
export const yeniPaket = () => ({ yatay: false, dikey: false, fiyonk: false });
export const paketBittiMi = (paket) => Boolean(paket?.fiyonk);

/** Yol (sürükleme noktaları) bir eksende kutunun iki kenarını da geçti ve öbür eksende kutunun içinde kaldı mı? */
function gectiMi(yol, ek, k) {
  const [u, v, uw, vh] = ek === 'x' ? ['x', 'y', k.w, k.h] : ['y', 'x', k.h, k.w];
  const bas = k[u];
  const us = yol.map((p) => p[u]);
  const vs = yol.map((p) => p[v]);
  const ici = vs.every((d) => d >= k[v] && d <= k[v] + vh);
  return ici && Math.min(...us) <= bas + PAKET.pay && Math.max(...us) >= bas + uw - PAKET.pay;
}

/** Kurdele çekildi (bir basış boyunca yol). Yatay ya da dikey sayılırsa işlenir; değilse ileti yönlendirir. -> { paket, ileti } */
export function kurdeleCek(paket, yol, k = PAKET.kutu) {
  if (!yol?.length) return { paket, ileti: null };
  const yon = gectiMi(yol, 'x', k) ? 'yatay' : gectiMi(yol, 'y', k) ? 'dikey' : null;
  if (!yon) return { paket, ileti: 'Kurdeleyi kutunun bir ucundan öbür ucuna çek' };
  if (paket[yon]) return { paket, ileti: yon === 'yatay' ? 'Yatay kurdele bağlandı. Şimdi yukarıdan aşağı çek.' : 'Dikey kurdele bağlandı. Şimdi soldan sağa çek.' };
  const yeni = { ...paket, [yon]: true };
  if (yeni.yatay && yeni.dikey) return { paket: yeni, ileti: 'Kurdeleler tamam. Ortaya tıkla, fiyonk bağla.' };
  return { paket: yeni, ileti: yon === 'yatay' ? 'Yatay kurdele tamam. Şimdi yukarıdan aşağı çek.' : 'Dikey kurdele tamam. Şimdi soldan sağa çek.' };
}

/** Ortaya (kurdelelerin kesiştiği yere) tıklayınca fiyonk; kurdeleler bitmeden ya da uzakta ileti. -> { paket, ileti } */
export function fiyonkBagla(paket, nokta, k = PAKET.kutu) {
  if (!paket.yatay || !paket.dikey) return { paket, ileti: 'Önce kurdeleyi iki yönde de çek' };
  const o = kutuOrtasi(k);
  if (Math.hypot(nokta.x - o.x, nokta.y - o.y) > PAKET.fiyonkYaricap) return { paket, ileti: 'Fiyonk, kurdelelerin kesiştiği yere bağlanır' };
  return { paket: { ...paket, fiyonk: true }, ileti: null };
}

/** Tezgâhta paket aletine tıklanınca: açılamıyorsa yönlendiren ileti, açılabiliyorsa null (ceza yok). */
export function paketIletisi(durum) {
  if (!durum.esya || !durum.gelen?.alindi) return 'Paket bitmiş eşyaya yapılır. Önce raftan bir eşya seç.';
  if (!durum.gelen.hazir) return 'Önce eşyayı bitir, paket bitmiş eşyaya yapılır';
  return null;
}
