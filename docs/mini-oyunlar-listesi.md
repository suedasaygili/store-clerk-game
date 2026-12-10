# Mini oyunlar — liste ve plan notu (2026-12-09)

> Sueda'nın fikri (2026-12-09): oyuna ilgiyi artırmak için her dalgada bir ziyaretçi eşya getirmeden oyun teklif eder. Sueda listeye "bayıldım" dedi ve plana eklenmesini istedi.
> **Durum:** ⏸️ Plan sırası: alet yükseltmesi ✅ → yeni alet (hediye paketi) ✅ → **mini oyunlar**. Sueda'nın görsel referansları: proje klasörü `store-clerk-game/minioyun-referanslar/` (22 dosya).

## Kurallar (Sueda'nın onayladığı çerçeve)
- Her dalgada bir ziyaretçi gelir; elinde eşya yok, oyun oynamayı teklif eder.
- Teklif reddedilebilir.
- Kazanınca sikke ya da süs; kaybetmenin cezası yok (ceza yok ilkesi).
- Dalga sayısı kadar (12) oyun; her oynayışta oyunlar dalgalara **rastgele sırayla** dağıtılır.
- Oyunlar yavaş yavaş eklenebilir (her oyun ayrı bir mekanik, tek tek öğrenilip yapılır).
- Sueda'nın yönü: blackjack, kazı kazan tarzı şeyler + büyülü dükkân teması.

## 12 oyun
1. **Rün 21:** Blackjack, kartların yerinde rün taşları var. ✅ yapıldı (2026-12-09, `?ekran=run21`).
2. **Kazı kazan parşömen:** Tozu silerek altındaki sembolleri açıyorsun, 3 eşleşme kazandırıyor. ✅ yapıldı (2026-12-09, `?ekran=kazi-kazan`).
3. **Kristal hafıza:** Ters çevrilmiş kristallerden eşleri buluyorsun. ✅ yapıldı (2026-12-09, `?ekran=kristal-hafiza`).
4. **Üç şişe:** Bardak oyunu gibi, iksir hangi şişede? ✅ yapıldı (2026-12-09, `?ekran=uc-sise`).
5. **Büyülü zar:** Zar at, kombinasyon topla (Yahtzee benzeri). ✅ yapıldı (2026-12-09, `?ekran=buyulu-zar`).
6. **Yüksek mi alçak mı:** Sıradaki tarot kartı büyük mü küçük mü? ✅ yapıldı (2026-12-09, `?ekran=yuksek-alcak`).
7. **İksir karıştır:** Tarifteki renkleri doğru sırayla dök. ✅ yapıldı (2026-12-09, `?ekran=iksir-karistir`).
8. **Sikke çevir:** Yazı-tura, kazandıkça risk artıyor. ✅ yapıldı (2026-12-09, `?ekran=sikke-cevir`; riske yalnız ziyaretçinin kesesi girer).
9. **Rün çarkı:** Çarkı çevirip ödülü alıyorsun. ✅ yapıldı (2026-12-09, `?ekran=run-carki`).
10. **Kedi kupası:** Evcil hayvanın hangi kutunun altına saklandığını tahmin et. ✅ yapıldı (2026-12-09, `?ekran=kedi-kupasi`).
11. **Takas pazarlığı:** Müşteriyle sikke üzerine blöf yapıyorsun. ✅ yapıldı (2026-12-09, `?ekran=takas-pazarligi`).
12. **Yıldız falı:** Yıldızları birleştirip takımyıldız çiziyorsun. ✅ yapıldı (2026-12-09, `?ekran=yildiz-fali`).

## Sonraki adımlar
- ✅ Ziyaretçinin gelişi + teklif kartı (ortak kalıp) ve Rün 21 yapıldı; tasarım `docs/superpowers/specs/2026-12-09-mini-oyunlar-design.md`.
- 12 oyunun hepsi yapıldı; ardından odanın 2. genişletme seviyesi (çatı katı) da yapıldı.
- Not: "Sikke çevir"de risk artarken kayıp da olur; ceza yok ilkesiyle uyumu tasarımda konuşulacak (ör. yalnız o oyunda kazanılan sikke riske girer).
