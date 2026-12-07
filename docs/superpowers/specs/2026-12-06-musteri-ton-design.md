# Müşteri konuşma tonu (3. mekanik) — kısa tasarım

**Neden:** Sueda "müşteriler oyunda da farklı olsun" dedi. Titizlikten sonra ikinci fark, müşterinin **nasıl konuştuğu**.

**Hedef:** Her müşteri tipinin bir tonu olur; fiş sözü ve Teslim cümleleri bu tonla söylenir. Oyuncu tonu okuyarak müşteriyi tanır.
**Hedef değil:** Tonun oyun kuralına etkisi (sabır, para vb. ayrı mekanikler). Yeni ekran ya da yeni çizim.
**Anti-hedef:** Her yeni eşya için 6 ton × 3 cümle yazma zorunluluğu.

## Yaklaşımlar
1. **Tona göre ek söz** (Sueda seçti ✅): eşyanın kendi cümlesi kalır; başına tona özgü kısa söz eklenir. Teslim'deki "memnun" ve "üzgün" ana cümleleri tona göre seçilir; "mutlu"da eşyanın mutlu sözünün başına ton sözü gelir. Eşya sayısı artınca ek yazı gerekmez.
2. Her eşyaya tona göre tam cümle: en doğal, ama eşya başına 18 cümle.
3. Yalnız yazım biçimi (noktalama): en az iş, fark zayıf.

## Tonlar (6) ve kime düşer (Claude'un önerisi; Sueda düzeltir)
Meslekten gelir; iki tür kendi tonunu her mesleğe taşır: **Hayalet → gizemli**, **Ork → huysuz**.

| Ton | Meslekler | Fiş başı | Memnun | Mutlu başı | Üzgün |
|---|---|---|---|---|---|
| neşeli | bahçıvan, tüccar, gezgin | "Merhaba merhaba!" | "Fena değil, sağ ol! Ama…" | "Oleey!" | "Eh… Olsun, yine de sağ ol." |
| resmî | soylu, şövalye, muhafız | "İyi günler, usta." | "Tatmin edici. Yalnız…" | "Takdire şayan." | "Beklentimin altında, açıkçası." |
| huysuz | demirci, veba doktoru | "Hıh." | "İdare eder. Ama…" | "Hıh, iyi iş." | "Bu mu yani? Hiç beğenmedim." |
| gizemli | gölge, kapüşonlu, büyücü, cadı | "Kader beni buraya getirdi…" | "Yıldızlar razı… ama…" | "Kehanet doğru çıktı…" | "Gölgeler bundan hoşlanmadı." |
| utangaç | okçu, yabancı | "Şey… rahatsız etmiyorum umarım…" | "T-teşekkürler… ama şey…" | "Ah… çok güzel olmuş…" | "Ş-şey… sorun değil… galiba." |
| telaşlı | postacı, simyacı | "Çabuk, çabuk, vaktim yok!" | "Tamam tamam, olur! Ama…" | "Harika, hemen gidiyorum!" | "Off, olmamış ama koşmam lazım!" |

Mutlu tepki: mutlu başı + eşyanın `mutluSoz`'u. Fiş: fiş başı + eşyanın sözü + (varsa) titizlik sözü. Gözlem cümleleri (çatlak büyümüş vb.) tondan bağımsız kalır. Bilinmeyen tip → varsayılan tipin tonu (gezgin → neşeli).

## Nerede değişir
- `veri/musteriTipleri.js`: `TONLAR`, `ton(tipId)`, `tonSozleri` (başlık, mutluBasi, memnun, uzgun).
- `tezgah/dukkan.js` `fisSozu`: ton başı + eşya sözü + titizlik sözü.
- `aletler/teslim/teslimKurallari.js` `musteriTepkisi(hasarlar, esya, titizlik, ton)`.
- Galeri kartında tonu görmek gerekmez (söz okunarak anlaşılır, titizlikteki gibi).

## Builder'a kalanlar
Metinlerin ince ayarı; testler önce yazılır (Vitest kurallar, Playwright fiş + Teslim balonu).
