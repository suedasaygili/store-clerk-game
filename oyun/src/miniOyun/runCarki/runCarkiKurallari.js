// Mini oyun 9: Rün çarkı — saf kurallar (2026-12-09). Durdur'a basınca çark 540° daha dönüp durur (zamanlama).
// Ödül dilimin sikkesi; "Tekrar" bir çevirme daha (en çok 3; 3.'de 0).
export const CARK = { dilimler: [2, 12, 4, 24, 6, 16, 3, 'tekrar'], durmaAcisi: 540, enCok: 3, hiz: 300 };
const DILIM = 360 / CARK.dilimler.length;

/** Çark saat yönünde `aci` derece dönmüşken tepedeki okun altındaki dilim. */
export function dilimAt(aci) {
  const a = (((-aci) % 360) + 360) % 360;
  return Math.floor(a / DILIM) % CARK.dilimler.length;
}

export const yeniOyun = () => ({ cevirme: 0, hal: 'hazir', odul: 0, son: null });
export const cevirmeyeBasla = (o) => (o.hal === 'hazir' ? { ...o, hal: 'donuyor' } : o);

/** Basış anındaki açı → çark aci+540'ta durur. */
export function durdur(o, aci) {
  if (o.hal !== 'donuyor') return o;
  const dur = aci + CARK.durmaAcisi;
  const dilim = dilimAt(dur);
  const deger = CARK.dilimler[dilim];
  const cevirme = o.cevirme + 1;
  const son = { dilim, aci: dur };
  if (deger === 'tekrar' && cevirme < CARK.enCok) return { ...o, cevirme, hal: 'hazir', son };
  return { ...o, cevirme, hal: 'bitti', odul: deger === 'tekrar' ? 0 : deger, son };
}

export const oyunBittiMi = (o) => o.hal === 'bitti';
export const oyunOdulu = (o) => (oyunBittiMi(o) ? o.odul : null);
