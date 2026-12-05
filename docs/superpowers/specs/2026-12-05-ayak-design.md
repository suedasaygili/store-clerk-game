# Ayak (tutkal kalemi) ekranı — tasarım

Tarih: 2026-12-05 · Durum: Sueda'nın kararlarıyla (1B, 2A) yazıldı; gece özerk çalışma, sabah gözden geçirilecek.

## Neden
İncele'de bulunan 4. kusur, ayaktaki kılcal çatlak, hiçbir ekranda onarılmıyordu. Sueda: ayrı, kısa bir ekran (1B);
tutkal kalemiyle çatlağın üstünden geçilir (2A); **taşınca iz kalmasın, ince işçilik gibi olmasın, aşırı zorlamasın**.

## Kararlar
- Sueda: Parlat ile Teslim arasında ayrı "Ayak" ekranı. Adım çubuğu: Gelen › İncele › Sabitle › Onar › Parlat › **Ayak** › Hazır.
- Sueda: tutkal kalemi, basılı tutup çatlağın üstünden geçmek. Dışarı taşmak hiçbir şey yapmaz (iz yok, ceza yok).
- *Claude'un kararı:* Ayak **3 kat büyütülmüş** görünür (çatlak İncele'de 25 px; burada kol boyu 60 px), böylece izlemek kolay.
- *Claude'un kararı:* Kalem ucu cömert: 24 px yarıçap. Çatlak 10 px aralıklı parçalara bölünür; kalemin yolu bir parçaya 24 px yaklaşınca o parça dolar (kalıcı). Sıra, hız, ısı yok.
- Kalem masada durur (sağ üst). Tıkla → ele al; keçeye tıkla → tıklanan yere bırak (Parlat'taki Sueda kuralı). Kalem yalnızca fare **basılıyken** tutkal sürer (Onar dersi; ❌ fareyi takip edip kendiliğinden işleyen alet).
- Eli boşken ayağa basmak: ileti "Önce tutkal kalemini al" (yönlendirme).
- Bitti: bütün parçalar dolu → "Teslim et ›" açılır. Panel: TUTKAL başlığı, yüzde çubuğu (sayılar Press Start 2P), ileti.
- Ekran her açılışta durumdan çizilir: `durum.ayak = { dolanlar: [] }` (parça sıraları).
- Kısayollar: "Ayak" kısayolu, önceki adımlar bitmiş (Parlat tam) hâlde açar.

## Hedef değil
Kuruma süresi, leke/iz, para/kalite, ses.

## Yaklaşımlar
- A (seçildi): Parçalara bölünmüş çatlak, cömert yarıçap, Onar'daki parça mantığının basit hâli (ısı yok). Bilinen ve test edilmiş kalıp.
- B: Çatlak boyunca "doluluk" sürekli hesaplanır (yüzde yol). Daha karmaşık, oyuncuya fark yaratmaz.
