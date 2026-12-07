# Müşteri sabrı (6. mekanik) — kısa tasarım

> Sueda gece yokken projeyi Claude'a bıraktı ("tüm kararlarda senin önerdiğini kullanabilirsin"). Bu belgedeki her karar **Claude'un önerisi**; sabah Sueda bakar (MEMORY.md "Sabah bakılacak").

**Neden önce sabır (5. bırakıp dönme değil):** Bırakıp dönme, müşterilerin sürekli gelmesini ve aynı eşyadan iki tane olabilmesini ister (bugün dükkânda yalnız 2 eşya var ve her şey eşya kimliğiyle tutuluyor). Bu ayrı ve büyük bir yeniden düzenleme; eşya tasarımı konusu yeni eşyalar ekleyince yapmak daha doğru. Sabır bugünkü akışa tek başına oturuyor.

**Hedef:** Uzun bekleyen müşteri sabırsızlanır: penceredeyken yüzü "sabırsız" olur ("…" balonu), Teslim'de ilk cümlesi "Nihayet…" ile başlar.
**Hedef değil / anti-hedef:** Ceza. Tepki (mutlu/memnun/üzgün) **değişmez**, müşteri gitmez, süre sayacı gösterilmez (Sueda: eksik hazırlığa ceza yok, sakin oyun).

## Kurallar
- Sabır: kısa / orta / uzun. Meslekten taban: **kısa** postacı, simyacı, soylu, tüccar; **uzun** bahçıvan, gezgin, büyücü, okçu; diğerleri orta. Tür bir basamak kaydırır: elf, iskelet, hayalet daha sabırlı; goblin, ork daha sabırsız (sınırda kalır).
- Süreler: kısa 2 dk, orta 4 dk, uzun 6 dk. Bekleyiş müşterinin pencereye **geldiği an** başlar (`dukkan.gelis[esyaId]`), teslimde biter.
- Kaydı olmayan (kısayol, eski durum) müşteri hiç sabırsızlanmaz.
- Pencerede görünen müşteri sabırsızlanınca yüzü canlı değişir (sahne saniyede bir bakar).
- Teslim: sabırsızsa ilk cümle "Nihayet… " + tonun cümlesi. Gözlemler aynı.

## Nerede
- `veri/musteriTipleri.js`: `SABIRLAR`, `sabir(tipId)`, `SABIR_SURESI` (ms).
- `tezgah/dukkan.js`: `yeniDukkan(rastgele, simdi)` → `gelis`; `sabirsizMi(durum, esyaId, simdi)`.
- `tezgahCiz` müşteri ifadesini alır; `TezgahSahnesi.musteriIfadesi` (test için), saniyede bir kontrol.
- `musteriTepkisi(..., ton, sabirsiz)`; `TeslimSahnesi.musteriSabirsiz`.
