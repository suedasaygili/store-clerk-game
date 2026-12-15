# Yazım rehberi (oyun içi yazılar)

Sueda, 2026-12-11: "Oyun içi yazılar çok samimiyetsiz, çok AI hissettiriyor." Bu rehber her yeni cümlede uygulanır;
müşteri konuşmalarını `testler/dilDenetimi.test.js` denetler.

## Nereden çıktı
- Oyun yazarlarının ipuçları (nomnomnami, "tips for game writers"): kutu başına tek fikir; karakterler birbirinden farklı
  konuşsun; her karaktere bir hâl ver ve o hâlin dışına çıkma; ard arda satırlar aynı kelimeyle başlamasın; yüksek sesle oku.
- Game Developer, "10 tips for writing better mobile game dialogue": gerçek insanlar gibi yaz (kısaltma, yarım cümle);
  oyuncunun zaten gördüğünü anlatma; dolgu kelimeleri at; mekaniği karakter değil arayüz öğretsin.
- Stardew Valley, Spiritfarer, Potionomics gibi dükkân/rahat oyunlar: şatafatlı söz yerine küçük, somut ayrıntı
  ("Kedim pencerede miyavlıyor bile").

## Kurallar
1. **Konuşur gibi yaz.** "Sağ ol", "Of", "Hıh", "bi tek" olur. Çeviri kokan kalıp yok: "kendimi güvende hissediyorum",
   "takdire şayan", "tatmin edici", "hizmetinizde", "beklentimin altında".
2. **Fal kurabiyesi yok.** "Kader beni buraya getirdi", "Yıldızlar razı", "Dükkânın hep aydınlık olsun" gibi süslü ama boş
   cümleler yerine somut bir şey söylet: "Yarın yağmur yağacakmış, bak."
3. **Üç nokta seyrek.** Bir sözde en çok bir "…", o da gerçekten duraksayan karakterde (utangaç).
4. **Ünlem yığma.** Bir sözde en çok bir ünlem; mutlu söz + ton başı yan yana gelince ikisi de bağırmasın.
5. **Her ton ayrı bir insan.** Neşeli: konuşkan, lafı uzatır. Resmi: kibar, "siz" der. Huysuz: kısa keser, söylenir.
   Gizemli: az konuşur, tuhaf ama somut. Utangaç: özür diler, "siz" der, yarım bırakır. Telaşlı: acele, kısa.
6. **Aynı cümle her müşteride tekrar etmesin.** Her tonun 3 varyantı var; müşterinin görünüş varyantı hangisini
   söyleyeceğini seçer (aynı müşteri hep aynı ağız).
7. **Ard arda ziyaretler aynı kelimeyle başlamaz** ("Yine ben" ×8 vardı).
8. **Fiş tek ağızdan.** Fişteki ton başı + eşya sözü + titizlik tek konuşma; ortada tırnak yok.

## Alet ipuçları (2. adım)
9. **Mekaniği arayüz öğretir, ama insan gibi.** Kısa, fiille başlayan tek cümle: "Kaba basılı tut, seviye yeşile gelince bırak."
10. **"X: Y · Z: W" zinciri yok.** İki iş varsa iki kısa cümle: "Basılı tutup tozlu yeri ov. Bezi bırakmak için keçeye tıkla."
11. **"(al)", "tıkla (al)" yok.** "Çekici al", "Makarayı al".
12. **Bitti iletisi küçük bir sevinç + sıradaki iş:** "Göçük düzeldi! Hazır tepsisine koyabilirsin."
13. **Beceri hatası sakin anlatılır, suçlamaz:** "Fazla sıktın, çatlak büyüdü." (ne oldu + sonucu, virgülle)

## İngilizce (2026-12-15)
14. **Aynı kurallar İngilizcede de geçerli.** Kısaltma serbest ("it's", "I'll"), yarım cümle olur; "Kindly", "Please be
    informed", "It is my pleasure" gibi çeviri kokan kalıp yok.
15. **Tonlar İngilizcede de ayrı:** neşeli "Hiii!", "Ooh, I love it!"; resmi "Good day. My compliments."; huysuz "Hmph.",
    "Here. Take it."; gizemli "Don't ask where I found it."; utangaç "Um… I'm not bothering you, am I?"; telaşlı
    "Sorry, I'm in a rush!".
16. **İngilizce yazı Türkçeden uzunsa kısalt**, kutuya sığdırmak için anlamı daralt ("Empty back room. Buy furniture in the
    Catalog, place it with Decorate."). Sözlük ve kurallar: `docs/superpowers/specs/2026-12-15-ingilizce-design.md`.

## Sıradaki adımlar
- 3. adım: mini oyunlar, Katalog, Düzenle, evcil hayvan, tezgâh iletileri.
