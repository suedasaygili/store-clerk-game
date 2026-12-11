// Kolu bırakınca sıkma sonucunu oyun durumuna uygular. Sabitle ve Onar (gevşet-çevir-yeniden sık) ikisi de kullanır.
import { sikmaSonucu } from './sabitleKurallari.js';
import { sabitleGuncelle, hasarEkle } from '../../durum/oyunDurumu.js';

export const KAYMA = 40; // gevşek bırakınca küre bu kadar derece kayar
export const SIKMA_ILETILERI = {
  dogru: 'Sağlam tutuyor',
  gevsek: 'Gevşek kaldı, küre kaydı',
  fazla: 'Fazla sıktın, çatlak büyüdü',
};

/** Güç 0 → { durum (aynı), sonuc: null }. Aksi halde yeni durum ve 'dogru' | 'gevsek' | 'fazla'. */
export function sikmayiUygula(durum, guc) {
  if (guc === 0) return { durum, sonuc: null };
  const sonuc = sikmaSonucu(guc);
  if (sonuc === 'dogru') return { durum: sabitleGuncelle(durum, { sikildi: true }), sonuc };
  if (sonuc === 'gevsek') return { durum: sabitleGuncelle(durum, { aci: (durum.sabitle.aci + KAYMA) % 360 }), sonuc };
  return { durum: hasarEkle(durum, 'catlak-buyudu'), sonuc };
}
