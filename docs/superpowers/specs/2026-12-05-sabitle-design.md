# Tasarım: Sabitle (kıskaç) ekranı

Tarih: 2026-12-05 · Aşama: KURAL 8 → 1. tasarım · Durum: ✅ tamamlandı, Sueda onayladı ("gayet iyi devam et")
Görsel kaynak: https://claude.ai/artifact/BW9zNV2dksVHWhUqzrk2Sk#artboard-YakinSabitle

## Amaç ve neden
Onar (büyülü alev) adımından önce küre kıskaca güvenle oturtulur. Oyuncu burada **dikkat** ve **ince ayar** öğrenir:
yanlış tutarsa eşya kayar ya da çatlak büyür. İncele'deki altyapı (AletEkrani, döndürme, piksel küre) yeniden kullanılır.

## Akış (tasarımdaki taslaktan)
1. **Döndür:** küreyi (İncele'deki gibi, küreden tutup çekerek) çevirip **hiçbir kusurun çenelerin altında kalmadığı** bir açı bulursun (Sueda'nın seçimi).
   - Çeneler kürenin sağını ve solunu tutar: bir kusurun boylamı + açı, 90° ya da 270°'ye 20°'den yakınsa o kusur çenenin altındadır.
   - Kürenin kendi kusurları sayılır (çatlaklar ve büyü sızıntısı); ayaktaki kılcal çatlak sayılmaz (ayak kıskaca girmez).
   - Ekran, bir çatlak çenenin altında olacak bir açıyla açılır (ör. 95°), yoksa adım kendiliğinden tamam olurdu.
   - Çenenin altındaki kusur kırmızı uyarıyla gösterilir; güvenli açıda çenelerin üstünde yeşil işaret yanar.
2. **Yumuşak çeneler:** kıskacın metal çenelerine keçe pedleri takarsın (tıklama). Takmazsan cam çizilir.
3. **Sık:** kolu tutup aşağı çekerek sıkarsın. Sağ paneldeki **sıkma gücü** çubuğunda yeşil alanda bırakmalısın.
   - Gevşek (yeşilin altı) bırakırsan: küre kayar, sıkma sıfırlanır, yeniden denersin.
   - Fazla (yeşilin üstü): çatlak bir parça büyür (kalıcı; ileride Teslim'deki kalite yıldızını düşürür), kol geri yaylanır.
4. Üç madde tamamsa "Onar ›" açılır.

## Ekran (AletEkrani kalıbı)
- Sol çalışma alanı: piksel küre iki ahşap çeneli metal kıskacın arasında (yanlarda), sağda sıkma kolu.
- Sağ panel: müşteri fişi → **Hazırlık** listesi (✓/? satırlar: "Çatlak güvenli yerde", "Yumuşak çeneler takılı", "Sıkıldı") → **Sıkma gücü** çubuğu (gevşek / doğru / fazla) → Geri "‹ İncele" / İleri "Onar ›".
- Sayılar Press Start 2P (KURAL: Pixelify'da rakam yok). Piksel sanat, 4× büyütme (İncele ile aynı).

## Hedefler / hedef olmayanlar / anti-hedef
- Hedef: tek ekran, tek mekanik (sabitleme); İncele'den gelen bulunanlar korunur.
- Hedef değil: Onar ekranı, kalite yıldızı hesabı (yalnızca "çatlak büyüdü" bilgisi durumda saklanır), ses.
- Anti-hedef: oyuncunun neden başarısız olduğunu anlamaması. Her başarısızlık ekranda yazıyla ve görüntüyle gösterilir.

## Yaklaşımlar (sıkma)
| Yaklaşım | Artı | Eksi |
|---|---|---|
| **Kolu tutup aşağı çekmek** ✅ (Claude'un kararı) | Tasarımdaki "kolu çevirerek sık"a en yakın; döndürmeyle aynı "tut-çek" hissi; geri gevşetilebilir | Zamanlama gerilimi az (bunu "fazla = kalıcı hasar" dengeler) |
| Basılı tut, güç kendiliğinden artsın, doğru anda bırak | Gerilimli, oyunsu | Gevşetme yok; tamir dükkânı sakinliğine uymayabilir |
| Fare tekerleği | Hassas | Dokunmatikte yok, keşfedilmesi zor |

## Karar (Sueda, 2026-12-05)
Dönme hedefi: **A. Çeneler çatlağa basmasın** ✅. (B. "En büyük çatlak öne baksın" seçilmedi.)
Neden bu soru çıktı: taslaktaki "çatlağı yukarı getir", yalnızca sağa-sola dönen kürede yapılamıyordu.

## Uygulayıcıya kalanlar
Kıskacın piksel çizimi, yeşil alanın genişliği (taslakta %38–64), kayma ve çatlak büyüme animasyonlarının ayrıntısı.
