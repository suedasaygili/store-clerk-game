# Alet yükseltmesi — tasarım (2026-12-09)

> Sueda (2026-12-07): sikke yeni alet ve dekorasyona harcansın. Plan sırası: dekorasyon ✅ → evcil hayvan ✅ → **alet yükseltmesi** → yeni alet.
> Sueda (2026-12-09): "Bir şeyler bitince ben söylemeden plandan devam edebilirsin." Bu yüzden aşağıdaki kararlar **Claude'un önerisi** olarak uygulandı; beğenilmeyen ❌ işaretlenir.

## Amaç
Sikkenin süsten başka bir harcama yeri: oyuncu sık kullandığı aletin daha iyisini alır, iş **kolaylaşır**. Hiçbir yükseltme zorunlu değil; almayan oyuncu oyunu aynen bitirir (ceza yok ilkesi).

## Hedefler / hedef olmayanlar
- ✅ Tek mekanik: yükseltmeyi sikkeyle almak + aletin kuralının yumuşaması.
- ✅ İlk üç yükseltme, en çok iş gören ya da en çok zorlayan aletlerden.
- ❌ Hedef değil: seviye ağacı, yükseltmeyi geri satmak, aleti bozulan/aşınan yapmak (ceza olurdu), yeni alet (sonraki iş).
- Başarısızlık sayılır: yükseltme alınınca fark hissedilmiyorsa ya da almayınca oyun zorlaşıyorsa.

## Yaklaşımlar
1. **Katalog'da "Alet" sekmesi** (seçilen) — süs kartlarının aynısı: resim, ad, ne yaptığı, fiyat, "Satın al ›" / "Takılı ✓". Mevcut alışveriş yeri, yeni ekran yok, Sueda zaten biliyor.
2. Tezgâhta aletin üstüne tıklayınca yükseltme penceresi — ❌ uymuyor: alete tıklamak istasyonu açıyor (✅ karar), çakışır.
3. Ayrı "Alet ustası" müşterisi/ekranı — büyük iş, tek mekanik kuralına ters; ileride hikâyeye eklenebilir.

## Kurallar (Claude'un kararları)
- Yükseltmeler `src/veri/yukseltmeler.js`: `{ id, ad, alet, aciklama, fiyat, ayar }`. Her alet en çok bir yükseltme (seviye 2); kalıcı, bir kez alınır.
- İlk üç (aletin kullanımı 52 eşyada sayıldı: Rün 17, Dikiş 10, Sil 6, Parlat 5):
  | id | Ad | Alet | Etki | Fiyat |
  |---|---|---|---|---|
  | `altin-kalem` | Altın rün kalemi | Rün (17 eşya) | kalem ucu 22 → 30 px: çizgiye daha kolay değer | 64 |
  | `buyuk-sunger` | Büyük sünger | Sil (6 eşya) | sünger 30 → 42 px, bir parça 150 → 100 px ovmada silinir | 32 |
  | `ipek-bez` | İpek bez | Parlat | sürtünme artışı 0,0025 → 0,0015: daha zor çizer | 64 |
  Fiyatlar süslerle aynı "ikinin kuvveti" kuralında (16/32/64/128).
- Satın alma süslerle aynı: yetmezse düğme sönük, "N sikke daha lazım" (ceza yok); alınanlar `dukkan.yukseltmeler`'de, sikke ve süsler gibi yeni dalgaya taşınır.
- Kurallar saf kalır: kural fonksiyonları isteğe bağlı `ayar` alır (varsayılan eski sabit); sahne `aletAyari(dukkan, alet)` ile birleştirilmiş sabiti verir.
- Görünür fark: yükseltilmiş alet kendi ekranında farklı çizilir (altın kalem sarı-altın, büyük sünger daha büyük, ipek bez açık mor) ve bilgi panelinde "★ Altın rün kalemi" satırı çıkar.
- Kısayol (KURAL): `?ekran=alet-katalog` → Tezgâh, 200 sikke, Katalog "Alet" sekmesinde açık; `?ekran=altin-kalem` → Rün ekranı, kalem takılı.

## Builder'a kalanlar
- Kart resmi: aletin küçük piksel çizimi (`ciz(px)`, süs kartıyla aynı ölçekleme).
- Sekme genişliği 8 sekmeye göre hesaplanır.

## İleride
- Dikiş, Halka, Onar vb. için yükseltme; ikinci seviye; Tezgâh'taki alet çiziminin de değişmesi.
