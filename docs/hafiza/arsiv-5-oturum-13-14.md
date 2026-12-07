# Arşiv 5 — Oturum 13-14 (MEMORY.md'den taşındı, 2026-12-07)

## 🌙 Sabah bakılacak — Müşteri dalı (Oturum 10)
- Sabır (6. adım) bırakıp dönmeden (5.) önce yapıldı: 5. adım sürekli müşteri akışı + aynı eşyadan iki tane ister, eşya tasarımı dalı bitince.
- Sabır değerleri: kısa postacı/simyacı/soylu/tüccar, uzun bahçıvan/gezgin/büyücü/okçu; elf/iskelet/hayalet +1, goblin/ork −1; süreler 2/4/6 dk.
- Sabırsız müşteri: pencerede "…" yüz, Teslim'de "Nihayet… " + cümle; ruh/ceza değişmez, sayaç gösterilmez.
- Yaşlı Orin: oyunun 1., 3., 5. dalgasında kürenin müşterisi (3 ziyaret), asasında mavi küre; fiş sözleri, kehanet (sonraki dalganın kürecisi), son ziyarette duvarda yıldız haritası. Sayfa yenilenince hikâye baştan.
- Özel müşteriler genelleşti: Grimsa (cüce demirci, tılsım, dalga 2-4-6, nal), Lirael (elf okçu, küre, 7-9-11, gümüş tüy), Pip (goblin tüccar, tılsım, 8-10-12, bakır para); sözler `docs/superpowers/specs/2026-12-06-ozel-musteri-orin-design.md`. Kalan 6'sı kendi eşyalarını bekliyor.
- Orin yüzünden oyun açılışında kürenin müşterisi artık hep Orin (rastgele değil).
- Bilinen küçükler (inceleme): kısayolla açılan oyunda hikâye yok (Orin gelmez); Teslim'de Orin'in asa küresi kırpılıyor; sıradan Ak büyücü Orin'e benziyor.

## Oturum günlüğü
- **Oturum 13 (2026-12-06)**: büyülü yüzük + Taş yuvası, pelerin + Dikiş, kalkan + Çekiç (PR 6). Ayrıntı: `docs/hafiza/arsiv-4-oturum-13.md`.

### 2026-12-07 — Oturum 14: PR 6 main ile birleşti (müşteri dalı + eşya dalı)
- main (PR 8, müşteriler) PR 6'ya birleştirildi; 11 dosyada çakışma çözüldü. Dalga artık 6 eşya (12 dalgalık hikâye 72 teslim sürer → sabah bakılacak). Testlerde müşteri tonu nedeniyle Teslim/fiş sözleri `toContain`.
- Sueda (sabah): "bir sıkıntı görmedim, devam edelim; ama yüzük/pelerin/kalkan **test edilmedi** olarak kalsın, deneyince onaylandıya çeviririz."
- Sıradaki adım: Sueda PR 6'yı birleştirir; yeni eşya ya da müşteri 4-5. adım (Sueda seçer). Test edilmedi olanlar denenince ✅.

