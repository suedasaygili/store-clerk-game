# Gitar ve Cadılar Bayramı koltukları — tasarım (2026-12-09)

Sueda'nın yeni referansları (`dekorasyon/yeni-referanslar/`): 6 anahtarlık tarzı piksel gitar, 6 Cadılar Bayramı koltuğu. Referans yalnız ilham; çizimler oyunun kendi yöntemiyle (`esya_cizim.py`: bölge + malzeme, 3 ton, koyu kontur, ışık sol üstten) sıfırdan.

## Kararlar (Claude, Sueda'nın denemesi bekleniyor)
- **Gitarlar duvara asılır** (zemin değil): dükkânın iki duvar sütunu baştan açık, arka oda (60 sikke) gerekmez; gitar gerçekte de duvar askısında sergilenir; ince eşya olduğu için 4 yönlü çizim gerekmez. Katalog'da **Duvar (C)** sekmesinde, boy `buyuk` (≤24×32) → 64 sikke.
- Gitarlar dik durur: üstte duvar askısı (küçük demir kanca), sap aşağı, gövde altta.
- 6 gitar: kırmızı şimşek (sivri gövde), akustik (ses deliği), buz mavisi (beyaz pena koruyucu), altın ok (V gövde), gün batımı (koyu kahve → turuncu), pembe yıldız (yıldız gövde).
- **Koltuklar arka odanın zemin süsü**, Mobilya (D) sekmesi, boy `mobilya` → 128 sikke, tema `cadilar`, ön/sağ yan/arka/sol yan çizimli (PR 36 kuralı).
- Referanstaki balkabağı ve kara kedi koltuk **zaten var** (`kabak-koltuk`, `kedi-koltuk`): yenisi eklenmez. 4 yeni: şeytan (boynuz, kuyruk), hayalet (dalgalı örtü, yüz), Frankenstein (yeşil, cıvata, dikiş), göz (açık mavi, kocaman göz).
- Ortak koltuk iskeleti (`koltuk_govde`, `koltuk_yan`, `koltuk_arka`) yeniden kullanılır; oturuş yüksekliği eski koltuklarla aynı kalır.
- Gezegen referanslarına dokunulmadı (istenmedi).

## Test
- Vitest: 6 gitar Katalog'da C, duvar, 64 sikke, ≤24×32, test pikseli boyalı, duvar renkleri yok; 4 koltuk D, zemin, 128 sikke, tema cadılar, `donerMi`, yan/arka çizimi var ve boyu ≤48; eski koltuk çizimleri değişmedi.
- Ekran: Katalog'da sekmeler, Düzenle'de duvarda gitar, arka odada dört yönde koltuk (`kontroller/gitar-*.png`, `koltuk-*.png`).
