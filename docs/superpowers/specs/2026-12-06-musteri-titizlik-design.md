# Müşteri tipleri · 2. adım: titizlik — kısa tasarım

Tarih: 2026-12-06 · Üst tasarım: `2026-12-06-musteri-tipleri-design.md` (Özellikler tablosu, "Titizlik" satırı).

## Amaç
Müşteriler oyunda da farklı olsun (Sueda). İlk oyun özelliği: aynı onarıma her müşteri aynı tepkiyi vermez; titiz müşteri en küçük ize üzülür, rahat müşteri birkaç izi dert etmez.

## Kararlar
- **Üç düzey ve Teslim eşikleri** (kalıcı iz sayısına göre):
  - rahat: 0-2 iz → mutlu, 3-4 → memnun, 5+ → üzgün
  - normal: 0 → mutlu, 1-2 → memnun, 3+ → üzgün (bugünkü kural, değişmez)
  - titiz: 0 → mutlu, 1 → memnun, 2+ → üzgün
- **Kimin ne olduğu** *(Claude'un önerisi)*: meslekten taban, tür bir basamak kaydırır.
  - Titiz meslekler: soylu, simyacı, büyücü, demirci. Rahat meslekler: gezgin, bahçıvan, okçu, yabancı. Diğerleri normal.
  - Ork ve goblin bir basamak rahata, cüce ve elf bir basamak titize kayar (sınırda kalır).
- **Oyuncunun bilmesi:** Sueda kartta **sözünden anlaşılsın**ı seçti (fişte açıkça yazması ve gizli kalması seçilmedi). Fişteki söze bir cümle eklenir: titiz "İz istemem, lütfen dikkatli ol!", rahat "Ufak bir iz dert değil."; normal müşteri bir şey eklemez.
- Rahat müşteri izli ama mutluysa gözlem söylemez (mutlu sözü yeter).
- Ceza yok ilkesi değişmez: titizlik yalnız sözü ve yüzü etkiler.

## Bu adımda değil (ileride olabilir)
Para sistemi ve bahşiş (Sueda: ileride hedef olabilir; titizlik o zaman bahşişe de bağlanabilir), yıldız; konuşma tonu (3. adım); titizliği sonradan değiştirmek.

## Builder'a kalanlar
Söz cümlelerinin son biçimi; fişte cümlenin satır kırılması.
