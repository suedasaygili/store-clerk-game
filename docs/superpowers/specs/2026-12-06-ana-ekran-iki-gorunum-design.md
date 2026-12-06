# Ana ekran: pencere görünümü ve tezgâh görünümü (tasarım)

Tarih: 2026-12-06 · Sueda: "ana ekrana geri dönelim, şu anda her şey tek ekranda biraz sıkışık duruyor."

## Neden
Bugünkü Tezgâh ekranı tek karede pencereyi, müşteriyi, rafı, iki tepsiyi ve dört köşeyi gösteriyor. Ayrıca sağdaki 512 px'lik panel ekranın üçte birini alıyor. Her şey küçük ve sıkışık. Sueda ana ekranı iki bakışa ayırmak istiyor. Oyuncu yukarıda müşteriyle, aşağıda işiyle uğraşacak.

## Sueda'nın istedikleri
1. **Pencere görünümü:** müşteri pencerede görünüyor, raflar kenarlardan yarım görünüyor.
2. **Tezgâh görünümü:** çalışmaya başlarken "kafayı aşağı çevirme" ya da başka bir geçiş. Tezgâhlar görünüyor.
3. Kullanılacak eşya ile eşya rafı düzgün bağlansın.
4. Fareyle etrafa bakma **göz önünde bulundurulsun**. Şimdilik yapılmıyor ama tasarım buna engel olmamalı.

## Yaklaşımlar (Sueda seçti: A)
- **A · Tek sahne, kamera kayar ✅ seçildi.** Duvar, pencere ve raflar üstte, tezgâh altta, ikisi tek uzun resim. "Tezgâha bak" denince kamera 0,4 sn içinde aşağı kayar. Kafa eğme hissini en iyi bu verir. Fareyle bakma (4) ileride aynı kameraya eklenir.
- B · İki ayrı ekran, arada kısa kararma. Yapması en kolayı bu, ama kayma hissi yok ve fareyle bakmaya uymuyor.
- C · Kayma, üstüne fare alt ya da üst kenara gelince kendiliğinden bakma. 4. maddenin bir kısmını şimdiden yapar. Ama tezgâhta alt kenardaki köşelere giderken yanlışlıkla tetiklenebilir. Ayrı bir adımda denenecek.

## Tasarım

### Ekran düzeni (Claude'un önerisi, Sueda'ya taslakla gösterildi: `kontroller/ana-ekran-taslak.png`)
- Üstte adım çubuğu aynı yerde kalıyor (y 0–68).
- **Sağ panel bu sahnede yok.** Sahne tam genişlikte: 1320 × 520 (y 72–592).
- Altta ince bir **ileti şeridi** var (y 596–636). Solda ileti yazısı, sağda bakış düğmesi duruyor ("Tezgâha bak ▼" ya da "Pencereye bak ▲", 48 px yükseklikte değilse en az 40 px). Düğmenin solunda küçük bir "Deneme ▸" düğmesi var. Kısayollar bunun üstünde açılan bir kutuda çıkıyor (gizli kalma kuralı aynı).
- İş ekranları (İncele, Sabitle, Onar, Parlat, Ayak, Rün, Teslim) **değişmiyor**. Panelleri ve düğmeleri aynı kalıyor.

### Dünya ve kamera
- Dünya 1320 × 1040 boyutunda. Üst yarı (0–520) pencere görünümü, alt yarı (520–1040) tezgâh görünümü. Piksel sanatı 4× büyütülüyor (sanat tuvali 330 × 260).
- Kameranın görüş alanı sahne alanı kadar (1320 × 520, ekranda y 72'den başlıyor). `scrollY` 0 olunca pencere, 520 olunca tezgâh görünüyor.
- Adım çubuğu, ileti şeridi ve elde taşınan eşya kameraya bağlı değil. Ya ayrı bir kamerada ya da `setScrollFactor(0)` ile ekrana sabit duruyorlar (hangisi seçileceği uygulayana kalmış).
- Geçiş 400 ms süren, yumuşak başlayıp yumuşak biten bir kayma. Kayma sürerken tıklamalar yok sayılıyor.
- **Fareyle bakmaya hazırlık (4):** dünyanın genişliği ileride ekrandan geniş olabilir. Kamera kodu yalnız `scrollY` değil, `scrollX` de alabilecek şekilde yazılıyor. Bu adımda `scrollX` hep 0.

### 1 · Pencere görünümü
- Ortada kemerli pencere ve müşteri silueti var, müşteri eşyasını uzatıyor. Pencere bugünkünden büyük, yaklaşık 2 kat.
- Sol ve sağ kenarda **raflar ekranın kenarında kesik, yarım görünüyor**. İki yanda 3'er raf satırı var, görünen kısımda her satırda 2 yuva var. Toplam 12 yuva var, bugünkü raf 6 yuvalı.
- Alt kenarda tezgâhın üst kenarı bir şerit olarak görünüyor. Böylece aşağıda tezgâh olduğu anlaşılıyor.
- Tıklananlar:
  - Penceredeki eşya rafa konuyor (bugünkü `penceredenAl`).
  - Raftaki eşya seçiliyor. **Seçilen eşya gelen tepsisine konuyor ve kamera kendiliğinden tezgâha iniyor** (Sueda 3: kullanılacak eşya raftan seçilip tezgâha geliyor). Seçim kilitliyse (başlanmış ya da hazır eşya varsa) bugünkü ileti çıkıyor ve kamera inmiyor.
  - Elde hazır eşya varken müşteriye tıklanınca Teslim ekranı açılıyor. El boşken müşteriye tıklanınca yönlendiren ileti çıkıyor ("Önce hazır tepsisindeki … al": tepsi tezgâhta).

### 2 · Tezgâh görünümü
- Üst kenarda pencerenin alt kenarı ve tezgâh yüzeyi ince bir şerit olarak görünüyor.
- Dört köşe tam genişlikte duruyor (her biri 330 px). Aletler bugünkü çizimden ölçeklenip daha ferah yerleştiriliyor. Kilitli köşeler aynı kalıyor.
- Gelen ve hazır tepsileri ön sırada, tezgâhın üst şeridinde (taslaktaki gibi ortada) duruyor.
- **Müşteri fişi** (panel kalktığı için) gelen tepsisinin yanında küçük bir kâğıt olarak görünüyor. Üstünde eşyanın adı ve müşterinin sözü yazıyor. Tepsi boşsa fiş yok. *Claude'un kararı.*
- Tıklananlar: köşeye tıklayınca iş açılıyor (bugünkü `koseHedefi`). Hazır tepsisindeki eşyayı ele alıp tekrar tıklayınca geri koyuyorsun (bugünkü gibi).

### Hangi görünümde açılır (*Claude'un kararı*)
- Oyunun başı, yeni müşteri ve Teslim'den dönüş ("Tezgâha dön ›" yerine **"Pencereye dön ›"**) **pencere** görünümünde açılıyor.
- İş ekranlarından dönüş ("‹ Tezgâha dön", "Hazır tepsisine ›") **tezgâh** görünümünde açılıyor ve kayma olmuyor.
- Durum: `durum.bakis: 'pencere' | 'tezgah'`. Sahne açılırken kamera hemen bu bakışa konuyor, sadece düğmeyle bakış değiştirilince kayıyor.

### Elde eşya ile bakış değiştirmek
- Hazır eşya elindeyken "Pencereye bak ▲" düğmesine basılabiliyor. Eşya ekrana sabit, fareyi izlemeye devam ediyor ve bakış değişince elden düşmüyor.
- İleti eldeki eşyaya göre değişiyor. Tezgâhta "… elinde: yukarı bak, müşteriye ver", pencerede "… elinde: müşteriye tıkla, ver".

### Klavye (*Claude'un kararı, küçük*)
- ↑ / W pencereye, ↓ / S tezgâha bakıyor. Düğmeyle aynı işi görüyor.

## Hedef dışı (bu adımda yok)
- Fareyle sağa-sola ve yukarı-aşağı bakma. Kenar bakışı da yok.
- Müşteri yürüme ya da uzatma animasyonu, yeni eşya, yeni köşe.
- İş ekranlarındaki panelin değişmesi.

## Kaçınılacaklar (MEMORY.md'den)
- İstasyonlara "İleri ›" düğmesiyle girmek ❌. Köşeye tıklanarak girme aynen kalıyor.
- Kısayolların açık durması ❌. Gizli kalıyorlar.
- Müşteriye tıklayınca kendiliğinden teslim ❌. Eşya elle alınıp veriliyor.
- Aletleri tek sırada küçük dizmek ❌. Büyük ve dağınık kalıyorlar.
- Phaser'da `setDepth(-1)` ile arkaya atmak ❌.

## Uygulayana kalanlar
- Sabit katmanlar için ikinci kamera mı yoksa `setScrollFactor(0)` mı kullanılacağı. Tıklama koordinatlarının dünya ve ekran arasında doğru çevrilmesi şart, testlerdeki `oyunNoktasi` da ona göre değişmeli.
- `AletEkrani`'ye paneli kapatan bir ayar (`panel: false`) eklemek ya da Tezgâh'ı ondan ayırmak. Adım çubuğu her iki durumda ortak kalmalı.
- Aletlerin ve tepsilerin yeni ölçekteki tam yerleri (kurallar: büyük, dağınık, iş sırası soldan sağa).
- Testlerdeki yardımcıların (`penceredenAl`, `raftanSec`, `koseyeGir`, `musteriyeVer`) gerekirse önce bakışı değiştirmesi.
