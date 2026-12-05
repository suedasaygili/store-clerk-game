# Tasarım: Parlat (kristal tozu + bez) ekranı

Tarih: 2026-12-05 · Aşama: KURAL 8 → 1. tasarım · Durum: 🧪 karar verildi (A), belge onayı bekleniyor
Görsel kaynak: https://claude.ai/artifact/BW9zNV2dksVHWhUqzrk2Sk#artboard-YakinParlat

## Amaç ve neden
Onar'da çatlakları kapanan küre burada **toz ve bezle** son haline gelir: mor büyü sızıntısı mühürlenir,
bulanık cam berraklaşır. Oyuncu **sabır ve dağıtma** öğrenir: tek yeri hırsla ovmak yerine bütün yüzeyi eşit ovmalı.
Ekran, iş akışının son elle yapılan adımı (5/6); sonrası Teslim.

## Yeniden kullanılanlar
- `AletEkrani` kalıbı (adım 5), piksel küre (`kureyiBoya`), `kusurKonumu` / `ekrandanKureye` / `kureUstundeMi`, durum (`oyunDurumu`).
- Önceki ekranlardan gelenler **olduğu gibi görünür**: amber dikişler (onarılan çatlaklar), büyümüş büyük çatlak (dikiş olarak, uzun),
  Onar'daki aşırı ısı izleri (`asiri-isi`, küçük çatlak). Parlatma bunları **silmez**: kalıcı hasar kalıcıdır (beceri hatası istisnası).

## Akış
1. **Ekran açılır:** küre kıskaçtan çıkmış, kendi oymalı ayağında durur (tasarım görseli böyle; çeneler yüzeyi kapatmasın diye — Claude'un kararı).
   Cam baştan **bulanık** görünür (sise benzer gri-mor perde, Bayer titremeyle), berraklık ≈ %20.
2. **Toz serp:** kavanoza tıkla → kavanoz elde; küreye tıklayınca o noktaya bir avuç turkuaz toz düşer (küre yüzeyinde, küreyle döner).
   Toz sınırsız (malzeme ekonomisi bu adımda yok).
3. **Bezle ov:** beze tıkla → bez elde. **Fareye basılı tutup sürüklerken** bez ovar; bırakınca bez sadece elde durur, hiçbir şey olmaz
   (Onar dersi: alet fareyi kendiliğinden işletmez ❌ "üzerine gelince çalışan alet" KULLANILMAYACAK).
   - Küre yüzeyi küçük **bölgelere** ayrılır (boylam/enlem ızgarası). Bezin önceki→şimdiki yolunun değdiği, **önde** ve **tozlu** bölgelerin berraklığı artar; toz o ovmayla azalır.
   - Tozsuz yeri ovmak hiçbir şey yapmaz, iletide "Önce bu yere toz serp" yazar (yönlendirme, ceza yok).
   - Daire çizmek **zorunlu değil**: ovma, bezin aldığı yol uzunluğuyla sayılır (Claude'un kararı: daire tanıma hem titiz hem sinir bozucu olur; ipucu "daire çizerek ov" havayı verir).
4. **Büyü sızıntısı:** sızıntının bölgeleri tozla ovulunca mor renk adım adım söner ve sızıntı **mühürlendi** olur (panelde ✓).
   Sızıntı mühürlenmeden berraklık hedefe varsa bile iş bitmez; ileti "Mor sızıntı hâlâ açık" der.
5. **Fazla ovma = çizik (beceri hatası):** her bölgenin bir "sürtünme" değeri var; ovuldukça yükselir, ovulmayınca zamanla düşer.
   Sürtünme yükselirken bölge önce **sıcak sarı parlar** (uyarı), sınırı aşarsa o yerde kalıcı ince bir **çizik** kalır
   (`hasarlar`a `{ tur: 'cizik', boylam, enlem }`), sürtünme sıfırlanır. Çizik Teslim'de kalite yıldızını düşürecek. Onar'daki ısı çubuğuyla aynı mantık:
   uyarı görünür, hata oyuncunun elinde.
6. Sızıntı mühürlü **ve** berraklık ≥ %90 → "Teslim et ›" açılır.

## Ekran (AletEkrani kalıbı, adım 5)
- Sol çalışma alanı: ayağındaki piksel küre ortada; sağ üstte toz kavanozu, sol altta katlanmış mor bez (ikisi masada, tıklayınca ele alınır,
  tekrar tıklayınca/masaya tıklayınca bırakılır). Elde olan alet fareyle gelir. Alt köşede ipucu:
  "Kavanoz: tıkla, serp · Bez: basılı tut, ov".
- Sağ panel: müşteri fişi → **Son kontrol** (✓ Çatlaklar kapandı (Onar) · … Büyü sızıntısı · ○ Berraklık `%90` olunca biter) →
  **Berraklık** çubuğu (turkuaz dolgu, `%90` hedef çizgisi) → ileti satırı → Geri "‹ Onar" / İleri "Teslim et ›".
- Taslaktaki "‹ Tezgâha dön" yerine kalıptaki gibi önceki adım "‹ Onar" (diğer ekranlarla aynı).
- Rakamlar Press Start 2P (`%90`, berraklık yüzdesi). Piksel sanat 4×; toz ve parıltılar düz renkli piksel (yarı saydam gradyan yok — test dersi);
  ince renkli işaretler piksellemeden sonra çizilir.
- Teslim (adım 6) şimdilik yer tutucu sahne olur.

## Durum (oyunDurumu)
`parlat: { berraklik: { [bolgeId]: 0..1 }, toz: { [bolgeId]: 0..1 }, muhurlendi: false }`, `parlatGuncelle(durum, degisiklik)` yeni nesne döner.
Sürtünme durumda tutulmaz (Onar'daki ısı gibi, ekran açılınca 0). Çizik `hasarEkle` ile. Geri dönüp gelince ilerleme korunur.

## Testler (plan aşamasında ayrıntılanacak)
- Vitest (saf kurallar): bölgelere ayırma; ovma yolu → değen önde+tozlu bölgeler; tozsuz ovma etkisiz; sızıntı mühürleme; sürtünme yükselme/düşme, sınırda çizik; bitti mi.
- Playwright: basılı değilken bez ovmaz; tozsuz ovma ileti verir; ovunca berraklık çubuğu artar (piksel rengi + durum); hızlı geçiş; alandan çıkınca ovma biter;
  aynı yeri uzun ovunca çizik kalır ve geri dönünce de görünür; amber dikişler parlatmadan sonra da görünür; 90 + mühür → Teslim et açılır.
- Her kuralda "bilerek boz" denemesi.

## Kapsam dışı
Toz miktarı/para, müşteri tepkisi (Teslim'de), ayaktaki kılcal çatlak (bkz. not), ses.

## Not: ayaktaki kılcal çatlak
İncele'de bulunan 4. kusur (ayakta) hâlâ hiçbir ekranda onarılmıyor (Sabitle/Onar'da ayak yok). Bu ekranda ayak görünecek;
şimdilik dokunulmaz, panelde gösterilmez. Sueda'nın kararı (2026-12-05): Parlat ekranı bittikten sonra ayrı iş olarak ele alınacak.

## Karar (Sueda, 2026-12-05): küreyi çevirmek gerekecek mi? → **A. Bütün küre** ✅
Ayağındaki küreyi İncele'deki gibi küre üstünden sürükleyerek çeviriyoruz; ama burada bez de küre üstünde sürüklenerek ovuyor. İki yol:
- **A. Bütün küre parlatılır** ✅ (Sueda seçti): elde bez varken sürüklemek ovar; bezi masaya bırakınca (eli boşken) sürüklemek küreyi çevirir.
  Berraklık bütün yüzeyin ortalaması, yani arka yüzü de ovmak için çevirmek gerekir. Onar'daki maşa/alev mantığıyla aynı, ekran daha uzun ve "her yeri eşit ov" dersi gerçek olur.
- B. Sadece ön yüz (seçilmedi): küre dönmez; berraklık yalnızca görünen yarıdan hesaplanır. Daha kısa ve basit, ama arkadaki dal çatlağın dikişi hiç görünmez ve çevirme bu ekranda yok.
