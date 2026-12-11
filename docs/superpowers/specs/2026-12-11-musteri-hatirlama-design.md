# Müşteri hatırlaması + isimler — tasarım

Sueda 2026-12-11 kartta **"Herkese isim, bazıları geri gelir"** seçti. Ayrıntılar Claude'un kararları (KURAL 10).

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

## Tasarım (seçilen: 1. yaklaşım)
- **İsim**: her müşteri gelirken türüne uygun bir ad alır (ör. elf "Nirel", cüce "Borka", goblin "Zıpzıp", iskelet "Kemal Kemik"); her türe ~12 ad. Sıradan müşteride fiş sözünün, herkeste Teslim balonunun başında "Nirel: …" diye görünür (özel müşteriler fişte kendini zaten sözüyle tanıtır; fiş dar). Aynı dalgada iki kişiye aynı ad verilmez (liste biterse tekrar olabilir). Özel müşteriler kendi adlarını kullanır.
- **Defter**: teslimde müşteri kaydedilir: ad, tip, varyant, eşya, ruh hâli, iz kaldı mı, paketli mi. En fazla ~20 kişi tutulur.
- **Geri gelme**: yeni dalgada her sıradan yer için %25 şansla defterden biri döner (aynı yüz, aynı ad), yeni bir eşyayla.
- **Hatırlayan söz** (fişte, ton başının yerine; fiş dar olduğu için ton başı kadar kısa):
  - mutlu: "Yine ben! İksir şişesi hâlâ pırıl pırıl."
  - memnun: "Yine ben. İksir şişesi iyi gidiyor."
  - üzgün: "Yine ben. Geçen sefer biraz iz kalmıştı, olsun."
  - paketliydi (üzgün değilse): "Yine ben! O kurdeleyi hâlâ saklıyorum."
- Geri gelen, önceki dalgada değil defterden seçilir; kehanetle gelen ve özel müşterinin yerine geri gelen konmaz. Aynı kişi aynı dalgada bir kez gelir.
- **Özel müşteriler** de aynı defteri kullanır: 2. ve 3. ziyarette Teslim balonuna geçen tamire göre kısa bir ek gelir (fişe sığmıyordu).
- Fiş kâğıdı 1 sanat pikseli uzadı (24 › 25): en uzun ad + en uzun baş + titizlik cümlesi her eşyada sığsın (e2e `hatirlama.spec.js`).
- **Kod**: saf modül `src/musteri/hatirlama.js` (isim listesi, `adlariVer`, `teslimKaydi`, `defteriGuncelle`, `geriGelenleriSec`, `hatirlamaSozu`, `ozelHatirlamaEki`); `dukkan.defter` sikke gibi dalgadan dalgaya taşınır. Rastgele çekilişler en sona eklenir (eski çekilişler değişmesin). Kısayol `?ekran=donen-musteri`.
- **Ceza yok**: hatırlama yalnız söz; ödeme ve kurallar değişmez.

## Bırakılan / sonraya
- Müdavime indirim, sadakat puanı, isim yazdırma: ⏸️.
- Kayıt (oyun kaydı) şimdilik yok; defter oynayış boyunca durur.
