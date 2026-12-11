// Sandık (Sueda 2026-12-11): dükkânın köşesinde kilitli sandık. Anahtarı Yaşlı Orin 2. gelişinde verir (hikâyeli ödül,
// sikkeyle alınmaz). Kayıt dukkan.sandik = { anahtar, ... }; yoksa kilitli. Saf JS, Phaser yok. Tasarım 2026-12-11-sandik-design.md.
import { YASLI_ORIN } from '../veri/ozelMusteriler.js';

export const KILITLI_ILETI = 'Kilitli. Anahtarı kimde acaba?';
export const ANAHTAR_SOZU = 'Bu anahtar dükkânın eski sahibindeydi. Köşedeki sandığı açar. Artık senin.';
/** Anahtarı veren: Yaşlı Orin, 2. ziyareti (dalga 3). */
const ANAHTAR_DALGASI = YASLI_ORIN.dalgalar[1];

export const anahtarVarMi = (dukkan) => Boolean(dukkan?.sandik?.anahtar);

/** Teslim edilen eşyayı Orin 2. gelişinde getirdiyse ve anahtar henüz yoksa true. Hikâyesiz oyunda hep false. */
export function anahtarVerilirMi(durum) {
  const { esya, dukkan } = durum;
  if (!esya || !dukkan?.hikaye || anahtarVarMi(dukkan)) return false;
  return dukkan.musteriler?.[esya.id]?.ozel === YASLI_ORIN.id && dukkan.hikaye.dalga === ANAHTAR_DALGASI;
}

/** Anahtar verildi: sandık kaydı açılır (öbür alanlar korunur). */
export const anahtariVer = (dukkan) => ({ ...dukkan, sandik: { ...(dukkan.sandik ?? {}), anahtar: true } });

/** Tezgâh'ta sandığa tıklandı: kilitliyse ileti (ceza yok), açıksa Sandık ekranı. */
export const sandigaTikla = (dukkan) => (anahtarVarMi(dukkan) ? { sahne: 'Sandik' } : { ileti: KILITLI_ILETI });
