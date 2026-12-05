# Tasarım: Onar (büyülü alev) ekranı

Tarih: 2026-12-05 · Aşama: KURAL 8 → 1. tasarım · Durum: 🧪 karar verildi (A), belge onayı bekleniyor
Görsel kaynak: https://claude.ai/artifact/BW9zNV2dksVHWhUqzrk2Sk#artboard-YakinOnar

## Amaç ve neden
Sabitle'de kıskaca güvenle oturtulan kürenin çatlakları burada **büyülü alevle eritilip kapatılır**.
Oyuncu **el kontrolü ve sabır** öğrenir: alevi çatlağın üstünde gezdirirken ısıyı turuncu "erime" alanında tutmalı.
İncele/Sabitle altyapısı (AletEkrani, piksel küre, döndürme, `buyumusKusurlar`) yeniden kullanılır.

## Akış (taslaktan, ayrıntıları Claude'un önerisi)
1. **Ekran açılır:** küre Sabitle'deki açıyla, kıskaçta (çeneler, pedler, sıkılı) görünür. Sabitle'deki kalıcı hasar taşınır:
   fazla sıkma yüzünden büyümüş büyük çatlak burada da büyük çizilir (`buyumusKusurlar`) ve **kapanması daha uzun sürer** (daha çok parça).
2. **Alevi gezdir:** fare çalışma alanında, kürenin üstündeyken alev ucu farenin olduğu yerdedir (üfleç sağ altta, alev ona doğru uzanır).
   - Isı, alev cam üstündeyken yükselir (≈ saniyede %35), alev camdan çekilince düşer (≈ saniyede %25).
   - Her çatlak, çizgisi boyunca küçük **parçalara** bölünür. Alev bir parçanın üstündeyken ve ısı **turuncu** alandaysa o parça erir (turuncu parlar, sonra cam rengine döner). Tüm parçaları eriyen çatlak "kapandı" olur.
   - Isı **soğukta** iken (mavi) erime olmaz, iletide "Biraz daha ısıt" yazar.
   - Isı **kırmızıya** (aşırı ısı) varırsa: alevin olduğu yerde yeni küçük bir çatlak açılır (kalıcı hasar `asiri-isi`), ısı soğuğa iner. Bu bir **beceri hatası** → tasarım ilkesinin istisnası gereği sonucu kalıcı (Sabitle'deki "kalıcı büyüme kalsın" kararıyla aynı mantık).
3. **Eksik parça (dal çatlak):** dal çatlakta küçük bir cam parçası eksik. Önce maşayla parça takılır, sonra alevle kaynatılır.
   - Hazırlık eksikse ceza yok: parça takılmadan alev dal çatlağı eritmez, iletide "Önce eksik parçayı maşayla tak" yazar (yönlendirme ilkesi).
4. Büyük çatlak ve dal çatlak kapanınca "Parlat ›" açılır. Büyü sızıntısı burada yapılmaz (panelde "○ Parlat adımında" yazar).

## Karar (Sueda, 2026-12-05): arkadaki çatlağa nasıl ulaşılır? → **A. Gevşet, çevir, yeniden sık** ✅
Küre kıskaçta sıkılı ve Sabitle'de "sıkılınca dönmez" kuralı var. Hesap: çenelerden uzak bir açıda büyük çatlak (−5°) ile dal çatlak (160°)
**aynı anda önde olamaz** (aralarında 165° var, önde görünen pencere en çok ~156°). Yani bir çatlak mutlaka arkada kalır.
- **A. Gevşet, çevir, yeniden sık** ✅ (Sueda seçti): panelde "Kıskacı gevşet" düğmesi; küre serbest kalır, çevrilir, kol yeniden yeşil alanda bırakılır (pedler takılı kalır). Sabitle'nin test edilmiş kuralları aynen kullanılır; fazla sıkma yine kalıcı hasar verir.
- B. Döner tabla (seçilmedi): kıskaç bir döner tablanın üstünde; küre kıskaçla birlikte çevrilir, gevşetmeye gerek yok. Daha sakin, ama çenelerin öne/arkaya dönerken çizilmesi yeni ve pahalı bir çizim işi.

## Ekran (AletEkrani kalıbı, adım 4)
- Sol çalışma alanı: kıskaçtaki piksel küre (Sabitle çizimi), sağ altta üfleç ve alev, solda maşa ve cam parçası tepsisi. Alt köşede ipucu: "Fare: alevi gezdir · Tepsiye tıkla, sonra boşluğa: parça tak".
- Sağ panel: müşteri fişi → **İlerleme** (✓ / … / ○ satırları: büyük çatlak, dal çatlak, büyü sızıntısı "Parlat adımında") → **Isı** çubuğu (soğuk %0–40 mavi / erime %40–70 turuncu / aşırı ısı %70–100 kırmızı, işaretçi) → ileti satırı → Geri "‹ Sabitle" / İleri "Parlat ›".
- Taslaktaki "‹ Tezgâha dön" yerine kalıptaki gibi bir önceki adım: "‹ Sabitle" (Claude'un kararı, diğer ekranlarla aynı).
- Sayılar Press Start 2P. Piksel sanat, 4× büyütme. Alev düz renkli şekillerle (yarı saydam gradyan yok: test dersine göre).

## Durum (oyunDurumu)
`sabitle.sikildi` gevşetince false olur (açı ve pedler korunur); yeniden sıkma Sabitle kurallarıyla (`sikmaSonucu`, `kolCekilebilirMi`).
`onar: { parcalar: { 'buyuk-catlak': [true,false,...], 'dal-catlak': [...] }, parcaTakili: false }` ve `hasarlar`a `asiri-isi` eklenebilir.
Isı durumda saklanmaz (ekrandan çıkınca soğur). Geri dönünce eriyen parçalar ve takılan parça korunur.

## Hedefler / hedef olmayanlar / anti-hedef
- Hedef: tek ekran, tek mekanik (alevle eritme) + küçük bir parça takma; Sabitle hasarları görünür ve işi zorlaştırır.
- Hedef değil: büyü sızıntısı (Parlat), ayaktaki kılcal çatlak (ayak kıskaçta görünmüyor; ileride Parlat ya da Teslim'de ele alınacak), kalite yıldızı hesabı, ses.
- Anti-hedef: oyuncunun neden erimediğini anlamaması. Her durumda ileti nedenini yazar (soğuk / parça yok / küre arkada).

## Yaklaşımlar (eritme mekaniği)
| Yaklaşım | Artı | Eksi |
|---|---|---|
| **Çatlak boyunca gezdir + ısıyı turuncuda tut** ✅ (taslaktaki, Claude'un seçimi) | İki şeyi aynı anda dengelemek: el + zamanlama; büyük çatlak gerçekten daha uzun sürer | Biraz alışmak ister; ileti yönlendirir |
| Çatlağa tıkla, basılı tut, ısı dolunca bırak | Kolay | Sabitle'nin kol mekaniğine çok benzer, tekrar hissi |
| Sadece gezdir, ısı yok | En sakin | Beceri yok, taslaktaki ısı çubuğu boşa çıkar |

## Claude'un kararları (Sueda düzeltebilir)
- Parça takma: taslaktaki "sağ tık" yerine **tepsiye tıkla, sonra boşluğa tıkla** (dokunmatikte de çalışır; Sabitle'deki ped tepsisiyle aynı his).
- Aşırı ısıyla açılan yeni çatlak kapatılmak zorunda değil; iz olarak kalır, ileride kaliteyi düşürür (sonsuz döngü olmasın diye).
- Isı hızları (%35/s, %25/s) ve renk sınırları taslaktan; Sueda'nın denemesinden sonra ayarlanacak.

## Uygulayıcıya kalanlar
Üfleç, alev, maşa ve parça tepsisinin piksel çizimi; parça sayısı (çatlak boyuna göre); erime parıltısının ayrıntısı.
