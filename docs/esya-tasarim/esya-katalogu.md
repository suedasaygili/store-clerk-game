# Eşya kataloğu: kalan 48 eşya (tasarım taslağı)

Tarih: 2026-12-06 · Durum: 🧪 Sueda'nın bakması bekleniyor · Oyun koduna dokunulmadı.

Kaynak: `docs/esya-listesi.md` (50 eşya). Kristal küre (6) ve koruyucu tılsım (35) oyunda var; geriye 48 eşya kalıyor.
Çizim tarzı Sueda'nın konsept klasöründen (`esya_storage_design`, 14 görsel): kalın koyu kontur, her malzemede üç ton (açık, ana, koyu), ışık sol üstten, parıltı için tek beyaz piksel.

- Çizimler: [`esyalar.png`](esyalar.png) (köşelere göre gruplu, her eşya 32×32 sanat pikseli, 4 kat büyütülmüş).
- Çizimi üreten betik: [`esya_cizim.py`](esya_cizim.py) (`python3 esya_cizim.py`). Kürede olduğu gibi kodla çizildi; bir eşyanın şekli ya da rengi tek satırla değişir.

## Köşelere dağılım

| Köşe | Eşya sayısı | Bu köşenin ortak işi |
|---|---|---|
| Cam ve kristal (açık) | 12 | çatlak, bulanıklık, eksik sıvı |
| Büyü ve rün (açık) | 14 | sönük rün, yerinden çıkmış taş, lanet |
| Kâğıt ve kumaş (kilitli) | 10 | yırtık, sökük, solmuş yazı |
| Metal ve mekanik (kilitli) | 12 | körelmiş ağız, göçük, kırık dişli |

Claude'un kararı: "Mekanik" köşesinin adı **Metal ve mekanik** olsun, çünkü kılıç, kalkan, zırh gibi silahlar başka hiçbir köşeye uymuyor. Beğenmezsen eski adı kalır.

İşaretler: ✓ = oyunda olan alet (yeniden kullanılır) · ★ = yeni mekanik (aşağıdaki listede).

## Cam ve kristal

| No | Eşya | Müşteri ne diyor (bozukluk) | İş akışı |
|---|---|---|---|
| 5 | Büyülü ayna | "Yansımam çatlak çıkıyor." Camda çatlak, çerçevede kir | ✓İncele › ✓Sabitle › ✓Onar › ✓Parlat |
| 10 | Büyülü kum saati | "Kum akmıyor, zaman durdu." Camda çatlak, kum eksik | ✓İncele › ✓Onar › ★Doldur |
| 21 | İksir şişesi | "Sızdırıyor, yarısı gitti." Boyunda çatlak, sıvı eksik | ✓İncele › ✓Onar › ★Doldur |
| 22 | Simya şişesi | "İçindeki karışım bulandı." Bulanık cam, yanlış karışım | ✓Parlat › ★Doldur (iki sıvıyı doğru oranda) |
| 23 | Büyülü mürekkep şişesi | "Mürekkep kurudu, kalem yazmıyor." | ★Doldur |
| 26 | Kristal parçaları | "Kristalim kırıldı, parçaları burada." | ★Birleştir (parçaları yerine oturt) › ✓Onar |
| 27 | Büyülü değerli taş | "Işığı söndü." Yüzeyde çizikler | ✓İncele › ✓Parlat |
| 30 | Büyülü fener | "Işığı titriyor." Camı kırık, ışık sönük | ✓Onar › ★Işık topla |
| 41 | Ejderha yumurtası | "Kabuğunda çatlak var, üşüyor." | ✓İncele › ✓Ayak (tutkal) › ★Kuluçka (ısıyı tut) |
| 42 | Kavanozda peri kanadı | "Kanat soldu, kavanoz sızdırıyor." | ✓Onar (kavanoz) › ★Işık topla |
| 45 | Şişelenmiş anı | "Anı bulanıklaştı, hatırlayamıyorum." | ✓Parlat › ★Doldur |
| 46 | Yakalanmış yıldız | "Yıldız sönüyor." | ✓Onar (cam) › ★Işık topla |

## Büyü ve rün

| No | Eşya | Müşteri ne diyor (bozukluk) | İş akışı |
|---|---|---|---|
| 1 | Asa | "Ucundan kıvılcım çıkmıyor." Sönük rünler, gövdede çatlak | ✓Ayak (tutkal) › ✓Rün |
| 2 | Değnek | "Tepedeki taş yerinden oynadı." | ★Taş yuvası › ✓Rün |
| 7 | Büyülü muska | "Taşı düştü." | ★Taş yuvası › ✓Rün |
| 8 | Lanetli kolye | "Taktığımdan beri şansım yok!" Lanet rünü | ✓Rün (ters rünü sil, doğrusunu çiz) |
| 9 | Büyülü yüzük | "Taş yerinden çıktı." | ★Taş yuvası |
| 25 | Büyülü mum | "Fitili koptu, alevi yanmıyor." | ★Doldur (mumu kalıba dök) › ✓Rün |
| 31 | Işınlanma kolyesi | "Yarı yolda kaldım!" İç halka kaymış | ★Halka hizala (döndürerek) › ✓Rün |
| 32 | Büyülü bilezik | "İki taşı düştü." | ★Taş yuvası (birden çok taş) |
| 33 | Büyülü küpe | "Biri sönük, biri parlak." Çift uyumsuz | ✓Rün (ikisini eşle) |
| 34 | Ruh bağı yüzüğü | "Bağ koptu, artık hissetmiyorum." | ★Taş yuvası › ✓Rün |
| 36 | Büyülü saç tokası | "Tokanın büyüsü saçımı düzleştirmiyor." | ✓Rün |
| 37 | Dönüşüm maskesi | "Yarım dönüştüm, kulaklarım kaldı!" Maskede çatlak | ✓Ayak (tutkal) › ✓Rün |
| 44 | Cep boyutu | "Kese yutuyor ama geri vermiyor." Girdap kararsız | ★Halka hizala › ✓Rün |
| 50 | Tanıdık bağlama kristali | "Kedim kaçtı, kristal sönük." | ✓Onar › ✓Rün |

## Kâğıt ve kumaş

| No | Eşya | Müşteri ne diyor (bozukluk) | İş akışı |
|---|---|---|---|
| 3 | Büyü kitabı | "Sayfaları koptu, büyüler karıştı." | ★Yapıştır (sayfaları sırala ve yapıştır) |
| 4 | Kara kitap (grimoire) | "Kilidi kırıldı, kendi kendine açılıyor!" | ★Yapıştır › ✓Rün (kilit mührü) |
| 18 | Uçan süpürge | "Çalıları döküldü, yan yan uçuyor." | ★Dikiş (çalıyı bağla) |
| 19 | Büyülü pelerin | "Yırtıldı, görünmezlik yarım çalışıyor." | ★Dikiş |
| 24 | Büyü parşömeni | "Yırtıldı, yazısı soldu." | ★Yapıştır › ★Mürekkep (solmuş yazının üstünden geç) |
| 28 | Büyü malzemeleri kesesi | "Dibi delindi, malzemeler döküldü." | ★Dikiş |
| 38 | Büyülü çizme | "Kanadı koptu, uçamıyorum." | ★Dikiş |
| 39 | Görünmezlik peçesi | "Delik var, delikten görünüyorum." | ★Dikiş (görünmez iplikle) |
| 40 | Büyülü el çantası | "Sapı koptu." | ★Dikiş |
| 48 | Konuşan bebek | "Artık konuşmuyor, kolu da sökük." | ★Dikiş › ✓Rün (ses rünü) |

## Metal ve mekanik

| No | Eşya | Müşteri ne diyor (bozukluk) | İş akışı |
|---|---|---|---|
| 11 | Büyülü kılıç | "Ağzı köreldi, büyüsü söndü." | ★Bile › ✓Rün |
| 12 | Büyülü hançer | "Ucu kırıldı." | ★Bile |
| 13 | Yay | "Kirişi koptu." | ★Ger (kirişi doğru gerginliğe getir) |
| 14 | Büyülü oklar | "Uçları köreldi, tüyleri döküldü." | ★Bile › ★Dikiş (tüy) |
| 15 | Büyülü kalkan | "Ortası göçtü." | ★Çekiç (göçüğü düzelt) |
| 16 | Büyü eldiveni | "Parmak eklemi tutukluk yapıyor." | ★Dişli › ✓Parlat |
| 17 | Büyülü zırh | "Göğsünde göçük var." | ★Çekiç › ✓Parlat |
| 20 | Çağırma çanı | "Sesi çatlak, kimse gelmiyor." | ★Çekiç › ★Ses ayarı |
| 29 | İksir kazanı | "Dibi delindi." | ★Çekiç (yama) |
| 43 | Minyatür büyülü şato | "Kapısı açılmıyor, kulesi düştü." | ★Dişli › ✓Ayak (tutkal) |
| 47 | Büyülü müzik kutusu | "Melodisi yanlış çalıyor." | ★Dişli › ★Ses ayarı |
| 49 | Büyülü pusula | "Hep yanlış yönü gösteriyor." | ★Halka hizala |

## Yeni mekanikler (★) ve hangi eşyaları açtıkları

Her biri ayrı bir adım olarak, sırayla öğrenilir (kural 2). Ne kadar çok eşya açarsa o kadar değerli.

| Mekanik | Kısaca nasıl oynanır | Kaç eşya | Köşe |
|---|---|---|---|
| Dikiş | İğneyi yırtığın iki yanındaki noktalara sırayla götür; Rün'deki "noktadan noktaya" kalıbına benzer | 8 | Kâğıt ve kumaş |
| Doldur | Huniyle dök; sıvı çizgiye gelince bırak (fazla taşar, az eksik kalır) | 6 | Cam |
| Taş yuvası | Taşı yuvasına sürükle, tırnakları tek tek kapat | 5 | Rün |
| Çekiç | Göçüğün kenarlarına doğru güçte vur (güç çubuğu, Sabitle'deki gibi) | 4 | Metal |
| Işık topla | Etrafta uçuşan ışık kırıntılarını kaba topla | 3 | Cam |
| Dişli | Dişlileri doğru yuvaya tak, kolu çevir, dönüyor mu bak | 3 | Metal |
| Halka hizala | İç halkayı sürükleyip çevirerek işaretleri hizala (küre döndürmeye benzer) | 3 | Rün / Metal |
| Bile | Ağzı taşta doğru açıyla gezdir | 3 | Metal |
| Yapıştır | Kopuk sayfa parçalarını yerine oturt (küçük yapboz) | 3 | Kâğıt |
| Ses ayarı | Vur, sesi dinle, hedef sese getir | 2 | Metal |
| Birleştir | Kristal parçalarını doğru yere döndürerek oturt | 1 | Cam |
| Ger, Mürekkep, Kuluçka | Tek eşyalık mekanikler; Kuluçka, Onar'daki ısı çubuğunu yeniden kullanır | 1'er | — |

## Önerilen sıra (Claude'un önerisi)

1. **İksir şişesi** (cam): gövdesi yuvarlak, kürenin aletleri (İncele, Onar) neredeyse aynen çalışır; tek yeni mekanik **Doldur**, 6 eşyanın yolunu açar.
2. **Büyülü ayna** (cam): ❌ ilk sıradan çıktı. Aletler küreye göre yazılmış, düz eşyada çalışmıyor; önce aletlerin düz eşyayı (ön/arka yüz) da tanıması gerekiyor.
3. **Kâğıt ve kumaş köşesini açmak** için **Büyü parşömeni** ya da **Büyülü pelerin**: **Dikiş** 8 eşyayı tek başına açar.
4. **Metal ve mekanik köşesini açmak** için **Büyülü kalkan**: **Çekiç**, Sabitle'deki güç çubuğuna yakın, öğrenmesi kolay.

## Açık sorular

- Klasör adındaki "storage" ve görsellerdeki sandık, anahtar, para: dükkânda bir yerde (raf, depo, kasa) görünecekler mi, yoksa yalnızca çizim tarzı için mi?
- Köşe dağılımı ve müşteri sözleri taslak; beğenmediğini numarasıyla söylemen yeterli ("41 cam değil rün olsun" gibi).
