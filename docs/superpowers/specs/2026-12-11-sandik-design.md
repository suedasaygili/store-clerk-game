# Sandık, anahtar ve malzemeler — tasarım (2026-12-11)

> Sueda (2026-12-11): "Ara sıra sürpriz malzeme tarzı şeyler çıkabilir, onları sandıkta saklayıp sonra birleştirip satabiliriz.
> Ya da oyunun ilerisi için kullanılabilir bir şey olabilir. Anahtar bence hikâyeli bir ödül olmalı, paralı değil."
> Aşağıda Sueda'nın söylemediği her şey **Claude'un önerisi**dir; beğenilmeyen ❌ işaretlenir.

## Amaç
Zor bir eşyayı aceleye getirmek zorunda kalmamak (yarım işi saklamak) ve tamirlerden küçük sürprizler toplamak.
Hepsi **ödül**: sandığı hiç kullanmayan oyuncu oyunu aynen bitirir (ceza yok ilkesi).

## Hedefler / hedef olmayanlar
- ✅ Kilitli sandık baştan dükkânda durur; anahtarı bir özel müşteri hikâyesinin içinde verir (sikkeyle alınmaz, Sueda).
- ✅ Başlanmış (yarım) eşya sandığa konur, ilerlemesi korunur, sonraki dalgada kaldığı yerden sürer.
- ✅ Tamirden ara sıra malzeme düşer, sandıkta birikir; üç malzeme birleşip satılık tılsım olur.
- ❌ Hedef değil: malzemeyi sikkeyle satın almak, sandığın dolup eşya kaybettirmesi, bekleyen müşterinin kızması (ceza olurdu).
- ⏸️ İleride: malzemelerle alet yükseltmesi (Sueda: "oyunun ilerisi için"), yeni tarifler.
- Başarısızlık sayılır: sandık fark edilmiyorsa, malzeme hiç düşmüyor gibi geliyorsa ya da yarım eşya kaydedilmiyorsa.

## Yaklaşımlar
1. **Tezgâh görünümünde sandık + kendi yakın plan ekranı** (seçilen): sandığa tıklayınca istasyonlar gibi kendi ekranı açılır
   (✅ "her alet kendi ekranı" kararına uyar); içinde yarım eşya yuvaları, malzeme rafı ve Birleştir.
2. Raf üstünde "sakla" düğmesi, malzemeler sağ üst sayaçta — ❌ seçilmedi: sandık görünmez olur, hikâyeli anahtarın anlamı kalmaz.
3. Arka odaya sandık — ❌ seçilmedi: arka oda süs alanı; yarım işe tezgâhtan bir tıkla ulaşmak gerekir.

## Kurallar (Claude'un önerileri)

### 1. Anahtar (hikâye)
- Sandık oyunun başından tezgâh görünümünün sol alt köşesinde (rafın altında) **kilitli** durur. Tıklanınca ileti: "Kilitli. Anahtarı kimde acaba?"
- Anahtarı **Yaşlı Orin 2. gelişinde (dalga 3)** Teslim'de verir. 3. gelişini seçmedim çünkü orada zaten yıldız haritasını bırakıyor
  ve dalga 5 çok geç; oyuncu sandığı oyunun ortasında kullanabilsin.
- Orin'in sözü (yazım rehberine göre, sade): "Bu anahtar dükkânın eski sahibindeydi. Köşedeki sandığı açar. Artık senin."
- Teslim panelinde "🗝 Sandık anahtarı" satırı; anahtar `dukkan.hikaye.anahtar = true`, yeni dalgaya taşınır.
- Hikâyesiz kısayollarda anahtar yok; deneme için `?ekran=sandik` anahtarlı açar.

### 2. Yarım eşyayı saklama
- Sandık ekranında **3 eşya yuvası**. Tepsideki başlanmış eşya "Sandığa koy" ile yuvaya girer; tepsi boşalır, raftan başka eşya alınabilir.
- Eşyanın bütün iş durumu (adım, bulunan/onarılan kusurlar, dolum vb.) olduğu gibi saklanır; "Tepsiye al" ile kaldığı yerden sürer.
- Müşterisi pencereden "Acelesi yok, sonra uğrarım." deyip ayrılır (ton varyantlı). Sandıktaki eşya **dalganın bitmesini engellemez**.
- Eşya sandıktayken aynı eşya yeni dalgada pencereye gelmez (kimlik çakışmasın).
- Bitirilen sandık eşyası teslim edilmek üzere hazır olunca müşterisi pencereye geri gelir (hatırlama defterindeki adıyla) ve öder.
- Yuvalar doluysa "Sandık dolu, önce birini bitir." (kilit + yönlendirme). Hazır (bitmiş) eşya sandığa girmez.

### 3. Malzeme düşmesi
- Dört malzeme, her tamir köşesine bir tane: **kristal tozu** (cam), **rün tozu** (büyü/rün), **ay ipliği** (kâğıt/kumaş), **ejder pulu** (metal).
- Anahtar alındıktan sonra her teslimde **%30** olasılıkla o eşyanın köşesinin malzemesinden 1 tane düşer (iş kalitesinden bağımsız; ceza yok).
- Teslim panelinde "✦ +1 Kristal tozu (sandığa)" satırı. Her malzemeden en çok 9 tutulur; doluysa düşmez, ileti söyler.

### 4. Birleştirme ve satma
- Sandık ekranında "Birleştir": seçilen 3 malzeme bir tılsım olur.
  - Aynı üç malzeme → o köşenin tılsımı (ör. Kristal tılsım), değeri **16** sikke.
  - Üç farklı malzeme → Gökkuşağı tılsımı, değeri **32** sikke (fiyatlar ikinin kuvveti kuralında).
- Satma: tılsım pencere kenarındaki küçük vitrine konur (en çok 1). Sıradaki teslimde müşteri onu görüp alır,
  ödemeye eklenir: "Ödeme: +6 · Tılsım: +16". Vitrin boşsa satış yok, ceza yok.
- Hemen "Sat" düğmesi yerine vitrin seçildi: satışı müşteri yapar, dükkân hissi verir ve mevcut teslim akışını kullanır.

## Sıra (tek mekanik kuralı; her adım: test → kod → deneme)
1. Kilitli sandık + Orin'in anahtarı + boş sandık ekranı.
2. Yarım eşyayı sandığa koyma / geri alma.
3. Malzeme düşmesi ve sandıkta gösterilmesi.
4. Birleştirme + pencere vitrini.

## Builder'a kalanlar
- Sandık, anahtar, 4 malzeme ve 5 tılsımın piksel çizimi (`esya_cizim.py` yöntemi); sandığın tezgâhtaki tam yeri ekran görüntüsüyle seçilir.
- Kayıt biçimi: `dukkan.sandik = { esyalar: [{ esyaId, musteri, is }], malzemeler: { kristal: n, … }, vitrin: null|tilsimId }`.
- Kısayollar (KURAL): `?ekran=sandik` (anahtarlı, boş), `?ekran=sandik-dolu` (1 yarım eşya + her malzemeden 3).
- "Gün sonu" ekranı ayrı işte yapılıyor; o gelince "sonraki dalga" yerine "ertesi gün" denebilir, kural aynı kalır.
