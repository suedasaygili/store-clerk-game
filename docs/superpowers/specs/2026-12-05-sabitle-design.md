# Tasarım: Sabitle (kıskaç) ekranı

Tarih: 2026-12-05 · Aşama: KURAL 8 → 1. tasarım · Durum: Sueda'nın bir kararı bekleniyor (aşağıda "Açık soru")
Görsel kaynak: https://claude.ai/artifact/BW9zNV2dksVHWhUqzrk2Sk#artboard-YakinSabitle

## Amaç ve neden
Onar (büyülü alev) adımından önce küre kıskaca güvenle oturtulur. Oyuncu burada **dikkat** ve **ince ayar** öğrenir:
yanlış tutarsa eşya kayar ya da çatlak büyür. İncele'deki altyapı (AletEkrani, döndürme, piksel küre) yeniden kullanılır.

## Akış (tasarımdaki taslaktan)
1. **Döndür:** küreyi (İncele'deki gibi, küreden tutup çekerek) çevirip doğru konuma getirirsin.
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

## Açık soru (Sueda)
**Döndürmenin hedefi ne olsun?** Tasarımdaki taslak "çatlağı yukarı getir" diyor. Ama küre yalnızca sağa-sola dönüyor (çatlağı yukarı taşıyamaz) ve kürede birden fazla çatlak var. İki seçenek:
- **A. Çeneler çatlağa basmasın** (Claude'un önerisi): çeneler kürenin sağını ve solunu tutar. Çatlaklardan hiçbiri çenelerin altında kalmayacak şekilde bir açı bulursun. Küçük bir bulmaca; bütün çatlakları hesaba katar.
- **B. En büyük çatlak tam öne baksın:** "Büyük çatlak" ortadaki işaretin içine gelene kadar çevirirsin. Daha basit, tasarımdaki oka daha yakın.

## Uygulayıcıya kalanlar
Kıskacın piksel çizimi, yeşil alanın genişliği (taslakta %38–64), kayma ve çatlak büyüme animasyonlarının ayrıntısı.
