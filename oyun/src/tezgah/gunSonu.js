// Gün sonu özeti (Sueda 2026-12-11: "çok iyi fikirmiş, bayıldım"). Phaser kullanmaz.
// Gün = dalga. Gün boyunca dukkan.gun sayılır; son teslimde dukkan.gunSonu olur ve Tezgâh'ta kart açılır.
// Tasarım: docs/superpowers/specs/2026-12-11-gun-sonu-design.md
import { esyaBul } from '../veri/esyalar.js';

export const yeniGun = () => ({ tamir: 0, sikke: 0, donenler: [] });

/** Bir teslim: tamir +1, kazanılan sikke eklenir; daha önce gelmiş müşteri (donen {ad, esya}) listeye girer. */
export function gunuIsle(gun = yeniGun(), { sikke = 0, donen = null } = {}) {
  return { tamir: gun.tamir + 1, sikke: gun.sikke + sikke, donenler: donen ? [...gun.donenler, donen] : gun.donenler };
}

/** Teslim dışı kazanç (mini oyun, evcil hayvan buluntusu): yalnız günün sikkesine eklenir. dukkan -> yeni dukkan */
export function kazancEkle(dukkan, n) {
  if (!n) return dukkan;
  const gun = dukkan.gun ?? yeniGun();
  return { ...dukkan, gun: { ...gun, sikke: gun.sikke + n } };
}

/** Kartın alt başlığı: kaç tamir yapıldığına göre kısa, sıcak bir söz (ceza yok: az iş de güzel). */
export function gunSonuSozu(tamir) {
  if (tamir <= 0) return 'Sakin bir gündü, çayını içtin.';
  if (tamir <= 2) return 'Az ama özenli iş çıkardın.';
  if (tamir <= 5) return 'Yorucu ama güzel bir gündü.';
  return 'Tezgâh bugün hiç boş kalmadı!';
}

/** Geri gelenler satırı: "Nirel (kristal küre), Borka (iksir şişesi)"; kimse yoksa sıcak bir cümle. */
export function donenYazisi(donenler = []) {
  if (!donenler.length) return 'Bugün tanıdık yüz yoktu.';
  return donenler.map(({ ad, esya }) => `${ad} (${(esyaBul(esya)?.ad ?? esya).toLocaleLowerCase('tr')})`).join(', ');
}
