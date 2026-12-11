# Yan duvarlara süs (2026-12-10)

Sueda onayladı (ileri fikirlerden): arka odanın ve çatı katının **yan duvarları** da Düzenle ekranında süslenebilsin. Telefonda (dokunmatik) da çalışmalı. Ayrıntı kararları Claude'un (KURAL 10).

## Kararlar
- **Hangi duvarlar:** arka odanın sol ve sağ yan duvarı, çatı katının sol ve sağ diz duvarı (eğik çatıya değil). Yalnız o bölge açıksa.
- **Ne konur:** duvar süsü olan her şey (`yer` içinde `duvar`): tablolar, gitarlar, raflar… Duvar rafı yan duvarda da kendi yüzeyini açar.
- **Görünüş:** süs perspektifle yan duvara "yapışık" çizilir: arka köşeye yakın kısmı küçük, bize yakın kısmı büyük. Piksel sanat bozulmasın diye her ekran sanat pikseli tersine izdüşümle süsün en yakın pikselinden boyanır (odanın kendi çizimi gibi).
- **Merdiven önde:** sol yan duvardaki süsler merdivenin arkasında kalır (merdiven duvara yaslı, basamak aralarından görünür).
- **Kural aynı:** yan duvar "düz" bir sanal dikdörtgen olarak tutulur (dünyada kimsenin görmediği yerde, x ≥ 1000). Yerleşim kuralları (ızgara, çakışma, raf, boş yer bulma) hiç değişmeden çalışır; yalnız çizim ve parmak/fare noktası izdüşümle çevrilir.
- **Derinlik:** odak uzaklığı 240 sanat pikseli (≈ 70° görüş). Oda yan duvarı 56, çatı diz duvarı 84 sanal piksel derin; yükseklik arka duvarın duvar alanıyla aynı (oda 10-80, çatı dik duvar 46-80).
- **Satın alma:** arka duvar doluysa yeni duvar süsü kendiliğinden yan duvara konabilir (boş yer bulma sırası: pencere duvarı › oda arka duvarı › yan duvarlar).

## Kod
- `src/dekor/oda.js`: `YAN_DUVARLAR` (sanal dikdörtgen + köşe, kaçış noktası), `odaAlanlari` yan duvarları da verir.
- `src/dekor/yanDuvar.js` (saf): `sanaldanDunyaya`, `dunyadanSanala`, `yanDuvarNoktasi`, `yanDuvarinda`, `egikBoya`, `susuYerindeBoya`, `ekranKoseleri`.
- Düzenle ve Tezgâh çizimleri `susuYerindeBoya` ile; kısayol `?ekran=yan-duvar`.

## Düzeltme (2026-12-11)
Sueda: "Duvarları hafif içe büküp daha uzun mu yapsak". Oda arka duvarı daraldı (x 40 › 70, w 250 › 190); yan duvarlar ekranda 40 › 70 piksel, sanal derinlik 40 › 76. Uzun duvarın bize yakın ucu ekranın üstünden taşmasın diye oda yan duvar alanı y 18-80. Odanın zemini ve tavanı da daraldı (186 piksel).
