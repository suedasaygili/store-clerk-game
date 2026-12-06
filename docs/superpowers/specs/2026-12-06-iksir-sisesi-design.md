# İksir şişesi + Doldur mekaniği — tasarım (taslak)

Tarih: 2026-12-06 · Durum: 🧪 taslak, Sueda'nın yol seçimi ve onayı bekleniyor

## Neden
Sueda kalan 48 eşyanın kataloğunu beğendi ("burdan devam edebilirsin"). Sıradaki adım ilk yeni eşyayı oyuna koymak. Kural 2: tek seferde tek mekanik.
Büyülü ayna ilk sıradan çıktı: aletler küre geometrisine bağlı, düz eşyada çalışmıyor (MEMORY ❌ YANLIŞ satırı). İksir şişesinin gövdesi yuvarlak, kürenin aletleri neredeyse aynen çalışır; öğrenilecek tek yeni şey **Doldur**.

## Yaklaşımlar (kararda soruldu)
1. **İksir şişesiyle başla** (önerilen): gövde küre gibi davranır; yeni olan şişe çizimi ve Doldur. Düz eşya temeli ilk düz eşyaya kalır.
2. Aynayı düz eşya olarak yap: önce tüm aletlere "düz yüzey (ön/arka)" desteği. Büyük iş, ama kitap/kalkan/parşömen için temel.
3. Aynaya kendi ekranı: hızlı, ama aletler yeniden kullanılmaz.

## Eşya
- Ad: İksir şişesi · köşe: cam · müşteri: "Sızdırıyor, yarısı gitti." · mutlu söz: "Tek damla kaçmıyor, üstelik ağzına kadar dolu!"
- Görünüş: katalogdaki çizim (`docs/esya-tasarim/esyalar.png`, 21): yuvarlak cam gövde, kısa boyun, mantar tıpa, içinde kırmızı iksir. Kürenin yerine aynı ölçüde gövde; ayak yerine boyun + tıpa.
- Kusurlar (gövdede, boylam/enlem ile, küre gibi döner):
  - Boyun dibinde çatlak (sızıntının kaynağı), önde-üstte
  - Arkada küçük çatlak (çevirmeden bulunmaz; İncele'deki "çevir ve bul" dersi korunur)
- İş akışı: **Gelen › İncele › Sabitle › Onar › Doldur › Hazır** (Parlat ve Ayak yok).

## Gerekli altyapı değişikliği (küçük)
- Eşya verisine `cizim: 'kure' | 'sise'`. `kureSanati` / `alaniCiz` bu alana göre küreyi ya da şişeyi çizer; `ayak` yerine eşyanın sabit parçası (kürede ayak, şişede boyun + tıpa).
- Sabitle çeneleri, Onar alevi, İncele merceği gövdeyi küre sayar; değişmez.
- Teslim, Tezgâh küçük resmi ve kısayol (`?ekran=doldur`) eşyaya göre.

## Doldur (yeni mekanik)
Ekran düzeni ortak kalıp (`AletEkrani`): solda çalışma alanı, sağda fiş + "Doldurma" bilgisi, Geri/İleri.

1. Masada: tıpası çıkarılmış şişe (ortada), **huni** ve **iksir kabı** (kepçe yerine eğilen küçük kazan).
2. Hazırlık (yönlendirme, ceza yok): huni şişenin ağzına takılmadan kap eğilmez; ileti "Önce huniyi şişenin ağzına tak".
3. Dökme: kabı **basılı tutunca** eğilir ve iksir akar (Onar'daki "basılı tut = kullan" kalıbı ✅). Bırakınca akış durur.
4. Şişenin yanında seviye çizgisi; hedef bant yeşil (Sabitle'deki güç çubuğu gibi). Seviye bandın içindeyken kap masaya bırakılınca biter.
5. Az doldurmak sorun değil: tekrar dökülür. **Fazla doldurmak beceri hatası**: iksir taşar, şişenin dışında kalıcı leke kalır (`{ tur: 'tasma' }` hasarı), Teslim'de müşteri fark eder ("Ama şişe biraz yapış yapış…"). Seviye yine bant üstündeyse biraz dökülüp banda iner (taşma bir kez sayılır), iş biter.
6. Bitince tıpa kendiliğinden takılır; "Hazır tepsisine ›".

## Kapsam dışı (şimdilik)
- Farklı renkte iksirlerden doğrusunu seçmek (Simya şişesi için ayrı mekanik olabilir).
- Ayna ve düz eşyalar.

## Test (her görevde önce test)
- Vitest: seviye artışı (gerçek süreye göre), bant içinde/üstünde, taşma hasarı bir kez, huni yokken akış yok, akış yalnız basılıyken.
- Playwright: şişe Tezgâh'ta raftan seçilir, köşeye girilir, akış Gelen › … › Doldur › Hazır; Doldur'da huni → dök → bırak → bitti; taşma → Teslim tepkisi "memnun".
