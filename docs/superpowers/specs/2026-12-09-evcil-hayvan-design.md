# Evcil hayvan — tasarım

Tarih: 2026-12-09 · Sueda: "Önerinden hoşlandım, bi yapıyı kur. Pet tasarımları için örnekler atacağım, tasarım için onu bekle." Yardım türü kartında "1 ve 2 olsun" (oyalama + sikke getirme).
İşaret: **(S)** Sueda'nın kararı · **(C)** Claude'un önerisi, Sueda düzeltebilir.

## Neden
Dükkân genişledi (arka oda, PR 36); oda boş bir yer ve rahat oyunda dükkâna "canlılık" katacak bir arkadaş isteniyor. Sikkenin yeni bir harcama yeri de olur.

## Hedef / hedef değil / anti-hedef
- ✅ **Çoğunlukla ortamı canlandırır** (S): dolaşır, uyur, mama kabına gider, oyuncu onu sever.
- ✅ **Arada küçük yardım** (S): (1) sabırsız müşteriyi oyalar, (2) arada sikke getirir.
- ❌ Hedef değil (bu iş): aynı anda birden çok hayvan, hayvan bakımı/açlık göstergesi, hayvanın istasyonlara (Onar vb.) girmesi.
- ❌ Anti-hedef: **ceza** (hayvan eşya devirmez, aç kalıp küsmez, beslenmezse bir şey kaybedilmez). Pencere/tezgâh işini örtmek ya da tıklamaları çalmak.

## Yaklaşımlar (yardım türü)
1. **Sabırsız müşteriyi oyalar** — seçildi (S). Var olan sabır sistemine ceza eklemeden oturur.
2. **Arada sikke getirir** — seçildi (S). Tamir oyununa dokunmaz.
3. Onar'da kayıp parçayı bulur — seçilmedi; istasyon koduna girer, en çok iş.
4. Tezgâhtaki eşyayı devirip sürpriz iş çıkarır — listeye alınmadı (ceza ilkesine ters).

## Yapı (C)
- **Nerede yaşar:** arka odanın zemininde (PR 36'nın `zemin` alanı, zemin çizgisi y = 112). Pencere görünümüne yalnız oyalamak için kısa süre gelir.
- **Nasıl gelir:** arka oda açıkken Katalog'dan **evcil hayvan yatağı** (zemin süsü) alınınca hayvan gelir; ilk gelişte kısa bir ileti ("Yatağa biri yerleşti!"). **Mama kabı** ayrı, isteğe bağlı zemin süsü. Fiyatlar süs basamaklarından (16/32/64/128): yatak 32, kap 16.
- **Hâller (saf durum makinesi `petKurallari.js`):** `dolas` (zeminde sağa-sola yürür), `otur`, `uyu` (yatakta), `ye` (kap varsa kabın yanında), `sevil` (tıklanınca: kalp + mutlu kare), `oyala` (pencerede). Geçişler rastgele ama `rastgele` dışarıdan verilir (test edilebilir); kap yoksa `ye` hiç seçilmez (ceza yok, yalnız eksik hâl).
- **Sevme:** hayvana tıklayınca 1-2 sn `sevil` hâli, üstünde küçük kalp. Ödül yok, yalnız sevimlilik.
- **Oyalama (yardım 1):** pencerede sabırsız müşteri varken ve hayvan uyumuyorsa hayvan pencere pervazına atlar (~3 sn), müşterinin "…" balonu kalkar ve sabrı baştan başlar (`dukkan.gelis[esyaId] = simdi`). "Arada" olsun diye **dalga başına en fazla 2 kez**.
- **Sikke getirme (yardım 2):** her **3 teslimde bir** yatağa küçük bir buluntu bırakır (1-3 sikke, `rastgele` ile). Yatağa tıklayınca alınır, sayaca eklenir. Birikmez: alınmamış buluntu varken yenisi gelmez.
- **Durum:** `dukkan.pet = { var, hal, x, oyalamaSayisi, teslimSayaci, buluntu }`; yeni dalgaya taşınır (`oyalamaSayisi` sıfırlanır).
- **Hareketli çizim (oyunda ilk kez):** her hâl için 2-4 kare, kodla piksel piksel boyanır (eşya/süs çizimi gibi, sprite sheet değil); kareler sırayla değişir (Phaser zamanlayıcısı). Kare çizimleri `src/pet/petCiz.js`, sahne bağlantısı `TezgahSahnesi`.
- **Kısayol:** `?ekran=pet` (oda açık, yatak ve kap alınmış, hayvan var, pencerede sabırsız müşteri).

## Görünüş
Örnekler: proje klasörü `store-clerk-game/pet-ornekler/` (7 görsel: kediler, kurbağalar, köpekler, pati kalıpları). **Yalnız ilham**; bazıları "kopyalanamaz" notlu, hiçbir pikseli alınmaz, oyunun tarzında sıfırdan çizilir.
- **Tür: kedi, kurbağa ya da köpek; sahiplenirken oyuncu seçer** (S, kartta).
- **Sahiplenme (C):** yatak alınınca odada küçük bir seçim kartı açılır: 3 tür × kürk/renk. Seçim kalıcı (bir dükkân, bir hayvan).
- **Renkler (C), aynı kareler yalnız palet değişir:** kedi 6 (tekir, sarman, kara, beyaz, üç renkli, smokin) · köpek 4 (sarı, kahve-beyaz, benekli, gri) · kurbağa 4 (yeşil, mavi, kristal, ateş; büyü dükkânına uysun diye son ikisi büyülü parıltılı).
- **Boy (C):** kedi ve köpek ~20×16, kurbağa 18×13 sanat pikseli, önden (Sueda: yandan 14×10 benzemedi); 1 px koyu dış çizgi, 3 ton gölge (süslerle aynı kural).
- **Türe göre hareket (C):** kedi yürür, uyurken top gibi kıvrılır (örneklerdeki yuvarlak uyuyan kediler); köpek yürür, kuyruk sallar, uyurken yana yatar; kurbağa yürümez **zıplar**, uyurken gözlerini kapar, oyalarken dilini çıkarır.
- **Kareler (C):** dolaş 4, otur 2 (göz kırpma/kuyruk), uyu 2 (nefes), ye 2, sevil 2 (+ kalp), oyala 2.
- **Yatak (C):** tek süs, oyunda hayvanın türüne göre çizilir: kedi/köpek yuvarlak minder, kurbağa nilüfer yaprağı.

## Adım sırası (her biri tek mekanik, önce test; çizim işi en sona, davranış önce tek türle oturur) (C)
1. Kedi (tek renk) + yatak: odada dolaşır ve uyur (ilk hareketli çizim).
2. Sevme.
3. Mama kabı ve `ye` hâli.
4. Oyalama.
5. Sikke getirme.
6. Sahiplenme kartı + kedi renkleri.
7. Köpek.
8. Kurbağa (zıplama).

## Builder'a kalan
Kare sayıları ve hızları, yürüme hızı, hâl süreleri, ileti cümleleri, test adları.

## Bağımlılık
Kod, arka oda PR'ı (36) `main`'e birleşince `main` üstüne kurulur.
