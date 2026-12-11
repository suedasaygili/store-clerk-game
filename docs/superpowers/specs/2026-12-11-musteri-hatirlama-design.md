# Müşteri hatırlaması + isimler — tasarım (TASLAK, Sueda'nın seçimi bekleniyor)

## Neden
Sueda (2026-12-11): "Müşterilere hatırlama olayı ekleyebiliriz ya hepsine isim mi versek?" Dükkân yaşayan bir mahalle gibi hissettirsin: tekrar gelen müşteri oyuncuyu ve geçen tamiri tanısın.

## Bugün ne var
- 130 sıradan müşteri tipi (`musteriTipleri.js`, `musteriSec`): yalnız tip + varyant, isimsiz, her dalgada yeni rastgele kişi.
- 10 özel müşteri (`ozelMusteriler.js`): adlı, 3 kez gelir, sözleri sabit; geçen tamirin iyi ya da kötü geçmesi sözü değiştirmez.
- Teslim'de ruh hâli (mutlu / memnun / üzgün) ve kalan iz zaten hesaplanıyor (`musteriTepkisi`), ama hiçbir yere kaydedilmiyor.

## Yaklaşımlar
1. **Herkese isim, bazıları geri gelir** (Claude'un önerisi): isim + geri dönüş birlikte hatırlamayı anlamlı kılar.
2. **Yalnız özel müşteriler hatırlar**: en küçük kod, ama sıradan müşteriler hâlâ yüzsüz kalır.
3. **Herkese isim, geri dönüş yok**: hatırlama olmaz; yalnız süs.

## Tasarım (1. yaklaşım için öneri)
- **İsim**: her müşteri gelirken türüne uygun bir ad alır (ör. elf "Nirel", cüce "Borka", goblin "Zıpzıp", iskelet "Kemal Kemik"); her türe ~12 ad. Fişin başında ve Teslim'de görünür.
- **Defter**: teslimde müşteri kaydedilir: ad, tip, varyant, eşya, ruh hâli, iz kaldı mı, paketli mi. En fazla ~20 kişi tutulur.
- **Geri gelme**: yeni dalgada her sıradan yer için %25 şansla defterden biri döner (aynı yüz, aynı ad), yeni bir eşyayla.
- **Hatırlayan söz** (fişte, ton başının yerine), geçen sefere göre:
  - mutlu: "Yine ben, Nirel! Geçen sefer kürem pırıl pırıldı, bunu da sana getirdim."
  - memnun: "Selam, ben geldim yine. Tılsım iyi iş görüyor, şimdi bu var."
  - üzgün: "Geçen sefer biraz iz kalmıştı ama yine sana geldim. Bu sefer dikkatli olur musun?"
  - paketliydi: "O kurdeleyi hâlâ saklıyorum, biliyor musun?"
- **Özel müşteriler** de aynı defteri kullanır: 2. ve 3. ziyaret sözüne geçen tamire göre kısa bir ek gelir.
- **Ceza yok**: hatırlama yalnız söz; ödeme ve kurallar değişmez.

## Bırakılan / sonraya
- Müdavime indirim, sadakat puanı, isim yazdırma: ⏸️.
- Kayıt (oyun kaydı) şimdilik yok; defter oynayış boyunca durur.
