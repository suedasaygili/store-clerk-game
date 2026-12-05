# Tasarım: Büyüteci (İncele) oynanabilir yapmak + alet ekranları altyapısı

Tarih: 2026-12-05 · Durum: Sueda'nın onayı bekleniyor

## Amaç ve neden
Tasarımı onaylanan İncele (büyüteç) yakın plan ekranını tarayıcıda oynanabilir yapmak.
Bu ekran, Sabitle / Onar / Parlat / Teslim ekranlarının **ortak altyapısı** olacak; sonraki aletler yalnızca kendi çalışma alanlarını ekleyecek.
Tasarım kaynağı: https://claude.ai/artifact/BW9zNV2dksVHWhUqzrk2Sk#artboard-YakinIncele

## Hedefler
- Oyuncu mercek ile eşyanın (tasarımdaki gibi **kristal küre**) üzerinde gezinir; mercek bir kusurun üstüne gelince kusur bulunur ve sağdaki "Bulgular" listesine eklenir.
- Tüm kusurlar bulununca "İleri" düğmesi açılır.
- Ekranın iskeleti (adım çubuğu, fiş paneli, Geri/İleri) yeniden kullanılabilir `AletEkrani` kalıbında durur.

## Hedef olmayanlar (bu adımda yok)
- Diğer alet ekranları, tezgâh sahnesi, müşteri, para, ses, kaydetme.
- Son piksel sanatı: ilk sürümde basit yer tutucu çizimler olabilir.

## Anti-hedef
- Tek dosyada büyük, iç içe geçmiş kod. Kural kodu çizim kodundan ayrılmazsa test edilemez ve sonraki aletler kopyala-yapıştır olur.

## Kısıtlar (MEMORY.md'den)
- Piksel sanat; yazılar Pixelify Sans, **sayılar Press Start 2P** (Pixelify'da rakam ❌).
- İnce renkli işaretleri piksellemeden sonra doğrudan pikselle çiz; yarı saydam gradyan kullanma.
- Tek seferde tek mekanik; her mekanikten sonra test.
- Sağ panel dolmaya yakın: yeni öğe eklerken taşmayı kontrol et.

## Yaklaşımlar
| Yaklaşım | Artı | Eksi |
|---|---|---|
| **Phaser 4 + JS + Vite** ✅ Sueda seçti | Sahneler, sürükleme, piksel ayarı, parçacık efekti hazır; en çok belge/örnek | Başta biraz öğrenme |
| Düz HTML/CSS + Canvas | Tasarımlar zaten HTML; paneller kolay | Efektler ve oyun döngüsü elle |
| KAPLAY | En kısa kod | Küçük topluluk; yazı ağırlıklı panellerde zor |
| Godot (web) / PixiJS | — | Elendi: Godot ayrı program kurulumu ister; PixiJS yalnızca çizim |

## Kararlar
- **Motor:** Phaser 4 (kararlı sürüm), düz JavaScript (TypeScript değil, öğrenmesi daha kolay), Vite geliştirme sunucusu. — *Sueda seçti (motor); JS ve Vite Claude'un kararı.*
- **Çözünürlük:** oyun alanı 1320×640, `Phaser.Scale.FIT` ile ekrana sığar, `pixelArt: true`. Tasarımdaki ölçüler korunur: adım çubuğu üstte (64 px), çalışma alanı 800×560 solda, sağ panel 512 px. Piksel resimler 200×140 çizilip 4× büyütülür; yazılar tam çözünürlükte. — *Claude'un kararı (ilk taslaktaki 480×270, tasarımdaki 800×560 çalışma alanına uymadığı için değişti).*
- **Klasör yapısı** (*Claude'un kararı*):
  ```
  oyun/
    index.html
    src/main.js                 Phaser'ı başlatır
    src/kalip/AletEkrani.js     ortak kalıp
    src/aletler/incele/InceleSahnesi.js   çizim + fare
    src/aletler/incele/inceleKurallari.js saf kurallar (Phaser yok)
    src/durum/oyunDurumu.js     eşya, bulgular, adım
    src/veri/esyalar.js         kristal küre: kusurlar ve konumları
    public/resimler/, public/yazitipleri/
    testler/  (Vitest)   testler/e2e/ (Playwright)
  ```
- **Ortak kalıp `AletEkrani`:** adım çubuğu (6 adım, etkin olanı vurgulu), sağ panel (müşteri fişi + bilgi alanı + Geri/İleri), sol çalışma alanı çerçevesi. Her alet sahnesi yalnızca `calismaAlaniniKur()` ve `bittiMi()` yazar; `bittiMi()` doğru olunca İleri açılır. Ekranlar arası veri tek `oyunDurumu` nesnesiyle taşınır.
- **İncele kuralı:** kusurlar eşya üzerinde daire alanlardır; mercek merkezi bir kusurun alanına girince (ya da hızlı harekette iki fare konumu arasındaki çizgi alandan geçince) o kusur "bulundu" olur (bir kez). Kusurlar normalde görünmez, yalnızca mercek altında görünür. Bütün kusurlar bulununca biter.
- **Kristal kürenin 4 kusuru** (tasarımdan): büyük çatlak (üstte), dal çatlak (sağa), büyü sızıntısı (mor) ve tasarımda "? Bulunmadı" olan 4.'sü için *Claude'un kararı:* ayağa yakın kılcal çatlak. Konumlar yer tutucu çizime göre, sonra resme göre ayarlanır.

## Test
1. **Vitest** (önce test, sonra kod): mercek kusurun içinde/dışında, aynı kusur iki kez sayılmıyor, hepsi bulununca `bittiMi()` doğru.
2. **Playwright**: sayfayı açar, fareyi kusurların üstünden geçirir, Bulgular listesinin dolduğunu ve İleri'nin açıldığını kontrol eder, ekran görüntüsü alır (rakamların Press Start 2P ile net olduğuna bakılır).
3. **Sueda oynar** ve yorum yapar.

## Uygulayıcıya kalanlar
- Yer tutucu çizimlerin biçimi, düğme görünümleri.
- Sueda'nın oyunu nasıl açacağı (yerel sunucu ya da ileride GitHub Pages) plan aşamasında netleşir.
