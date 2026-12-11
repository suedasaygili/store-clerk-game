# Müşteri hatırlaması — plan

Tasarım: `docs/superpowers/specs/2026-12-11-musteri-hatirlama-design.md`. Her görevde önce test (kırmızı), sonra kod.

1. **İsimler** — `src/musteri/hatirlama.js`: `ISIMLER` (9 tür), `adlariVer(musteriler, rastgele)`; özel müşteri ve adı olan atlanır, dalgada tekrar yok. Test: `testler/hatirlama.test.js`.
2. **Defter** — `teslimKaydi(durum)` (ad, tip, varyant, ozel, esya, ruh, iz, paket), `defteriGuncelle(defter, kayit)` (aynı kişi güncellenir, en çok 20).
3. **Geri gelme** — `geriGelenleriSec(musteriler, korunan, defter, rastgele, olasilik)`; korunan yerler (özel, kehanet) değişmez, kişi bir kez gelir.
4. **Sözler** — `hatirlamaSozu(onceki)`, `ozelHatirlamaEki(onceki)`.
5. **Bağla** — `yeniDukkan` sonunda `adlariVer`; `teslimEt` defteri günceller ve taşır, yeni dalgada geri gelenleri seçer; `fisSozu` ve Teslim balonu adı ve hatırlamayı söyler. Test: `testler/dukkan.test.js` ek.
6. **Kısayol** — `?ekran=donen-musteri` (Tezgâh, küreyi geçen sefer mutlu ayrılan biri getirir). Test: `hazirDurumlar.test.js` + e2e fiş yazısı.
7. Tüm Vitest + ilgili e2e, ekran görüntüsü `kontroller/donen-musteri-*.png`, MEMORY.md.
