# Büyülü pusula + Halka hizala (kısa tasarım)

Tarih: 2026-12-07 · Durum: 🧪 Sueda'nın onayı bekleniyor

## Neden
Plan madde 2: katalogdan her seferinde bir yeni mekanikle bir eşya. Halka hizala tek ekranlık, küçük bir mekanik; sonra Işınlanma kolyesi (31) ve Cep boyutu'nun (44) yolunu açar.

## Eşya
- **Büyülü pusula** (katalog 49), Metal ve mekanik köşesi (örs + çekiç zaten açık; köşeye küçük bir "halka anahtarı" eklenir).
- Müşteri: "Hep yanlış yönü gösteriyor." Akış: Gelen › **Halka** › Hazır.

## Mekanik: Halka hizala
- Ekranda büyük pusula. Kasanın tepesinde sabit, altın bir **kuzey çentiği** var.
- İçeride iki eşmerkezli halka (dış, iç); her birinde bir rün işareti, başta rastgele açıda.
- Halkanın üstüne basıp merkez etrafında sürükleyince halka döner (fare açısı kadar).
- Bırakınca işaret çentiğe **±6°** yakınsa halka "tık" diye yerine oturur, parlar ve kilitlenir. Uzaksa olduğu yerde kalır, ileti: "Biraz daha: işaret çentiğe gelmeli".
- **Sıra (yönlendirme, ceza yok):** önce dış halka; dış kilitlenmeden iç halka dönmez, ileti "Önce dış halkayı hizala".
- **Beceri hatası (kalıcı):** halkayı çok hızlı çevirmek (saniyede 540°'den fazla) kasayı çizer: "Çok hızlı çevirdin: halka kasayı çizdi" (halka başına en çok bir çizik). Teslim'de müşteri tepkisi bu izlere göre (titizlik eşikleri aynen).
- İki halka kilitlenince iğne titreyip kuzeyi gösterir → İleri "Hazır tepsisine ›".

## Kapsam dışı
- Üçüncü halka, ses, ayarlanabilir zorluk. Işınlanma kolyesi / Cep boyutu sonraki adımlar.
- PR 12'nin dosyalarına (kolye, miğfer, özel müşteriler) dokunulmaz; ortak dosyalarda (esyalar.js, main.js, hazirDurumlar.js, tezgahCiz.js) yalnız satır eklenir.

## Yaklaşımlar
- **A (seçilen): Halkayı sürükleyerek döndür.** Küre döndürmenin bildik hissi; fareyle doğrudan.
- B: Halkayı tıklayınca 15° döner. Daha kolay ama beceri yok, hata da yok.
- C: Tek halka. Çok kısa; sıra kuralı ve "ikinci dene" hissi kaybolur.

## Builder'a kalan
Çizim ölçüleri, renkler (metal üç ton), kilit parıltısının süresi, `?ekran=halka` kısayolu, testler (kurallar Vitest; sürükleme, kilit, hızlı çevirme Playwright).
