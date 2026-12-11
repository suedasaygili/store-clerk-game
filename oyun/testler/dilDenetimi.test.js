// Dil denetimi (Sueda 2026-12-11: "çok AI hissettiriyor"): müşteri konuşmalarında yapay kalıplar olmasın.
// Rehber: docs/yazim-rehberi.md
import { test, expect } from 'vitest';
import { TONLAR, tonSozleri, titizlikSozu } from '../src/veri/musteriTipleri.js';
import { OZEL_MUSTERILER } from '../src/veri/ozelMusteriler.js';
import * as esyalar from '../src/veri/esyalar.js';
import { YENI_ESYALAR } from '../src/veri/yeniEsyalar.js';

const YASAK = [
  /kader/i, /yıldızlar/i, /gölgeler/i, /kehanet doğru/i, /takdire şayan/i, /tatmin edici/i,
  /beklentimin altında/i, /hissediyorum/i, /hizmetinizde/i, /hep aydınlık/i, /uğur getirsin/i, /oleey/i,
];

const tumEsyalar = () => [...Object.values(esyalar), ...YENI_ESYALAR]
  .flatMap((d) => (Array.isArray(d) ? d : [d]))
  .filter((e) => e && typeof e === 'object' && typeof e.musteriSozu === 'string');

function tumSozler() {
  const s = [];
  for (const t of TONLAR) for (const v of [0, 1, 2]) s.push(...Object.values(tonSozleri(t, v)));
  s.push(titizlikSozu('titiz'), titizlikSozu('rahat'));
  for (const o of OZEL_MUSTERILER) s.push(...o.fisSozleri, ...o.teslimSozleri.filter(Boolean), o.hatiraSozu);
  for (const e of tumEsyalar()) s.push(e.musteriSozu, e.mutluSoz);
  return s;
}

test('eşya listesi bulundu', () => expect(tumEsyalar().length).toBeGreaterThan(20));

test('yapay/şatafatlı kalıplar yok', () => {
  for (const s of tumSozler()) for (const y of YASAK) expect(s, s).not.toMatch(y);
});

test('üç nokta seyrek: bir sözde en çok bir "…"', () => {
  for (const s of tumSozler()) expect((s.match(/…/g) ?? []).length, s).toBeLessThanOrEqual(1);
});

test('her ton 3 varyant; varyantların fiş başları farklı', () => {
  for (const t of TONLAR) {
    const basla = [0, 1, 2].map((v) => tonSozleri(t, v).fisBasi);
    expect(new Set(basla).size, t).toBe(3);
  }
});

test('özel müşterilerin ziyaretleri aynı kelimeyle başlamaz ("Yine ben" kalıbı yok)', () => {
  for (const o of OZEL_MUSTERILER) for (const s of o.fisSozleri) expect(s, s).not.toMatch(/^"Yine/);
});

test('geri gelen müşterinin hatırlama sözleri aynı kelimeyle başlamaz', async () => {
  const { hatirlamaSozu } = await import('../src/musteri/hatirlama.js');
  const sozler = ['mutlu', 'memnun', 'uzgun', 'yok'].map((ruh) => hatirlamaSozu({ esya: 'iksir-sisesi', ruh, iz: 0, paket: false }));
  sozler.push(hatirlamaSozu({ esya: 'iksir-sisesi', ruh: 'mutlu', iz: 0, paket: true }));
  const ilkKelimeler = sozler.map((s) => s.split(/[\s,!.?]/)[0]);
  expect(new Set(ilkKelimeler).size, sozler.join(' | ')).toBe(sozler.length);
  for (const s of sozler) for (const y of YASAK) expect(s).not.toMatch(y);
});

// 2. adım: alet ipuçları. Kaynak metni taranır (ipuçları sahnelerde, Phaser'sız yüklenemez).
test('alet ve eşya ipuçlarında "(al)", "X: Y · Z: W" zinciri ve ": hazır tepsisine koy" yok', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const dosyalar = [
    ...fs.readdirSync('src/aletler', { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => path.join('src/aletler', f)),
    ...fs.readdirSync('src/veri/yeniEsyalar').map((f) => path.join('src/veri/yeniEsyalar', f)),
    'src/veri/esyalar.js',
  ];
  expect(dosyalar.length).toBeGreaterThan(20);
  for (const f of dosyalar) {
    const metin = fs.readFileSync(f, 'utf8');
    const yazilar = metin.match(/'[^'\n]*'|`[^`\n]*`/g) ?? [];
    for (const y of yazilar) {
      expect(y, `${f}: ${y}`).not.toMatch(/\(al\)/);
      expect(y, `${f}: ${y}`).not.toMatch(/[a-zçğıöşü] · [A-ZÇĞİÖŞÜa-zçğıöşü]/);
      expect(y, `${f}: ${y}`).not.toMatch(/: hazır tepsisine koy/);
    }
  }
});

// 3. adım: mini oyunlar, dükkân, dekor, evcil hayvan, yükseltme yazıları
test('mini oyun ve dükkân yazılarında fal kurabiyesi ve ": " zinciri yok', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const klasor = (k) => fs.readdirSync(k, { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => path.join(k, f));
  const dosyalar = [...klasor('src/miniOyun'), ...klasor('src/tezgah'), ...klasor('src/dekor'), ...klasor('src/pet'), 'src/veri/yukseltmeler.js'];
  const KURABIYE = [/gülümsüyor/, /seni seviyor/, /bugün dargın/, /bugün huysuz/, /usta simyacı/i, /bulutlar falı/i];
  for (const f of dosyalar) {
    const yazilar = fs.readFileSync(f, 'utf8').match(/'[^'\n]*'|`[^`\n]*`/g) ?? [];
    for (const y of yazilar) {
      for (const k of KURABIYE) expect(y, `${f}: ${y}`).not.toMatch(k);
      // "Açıldı: zemine…", "Berabere: bir…" gibi cümle içi iki nokta zinciri (etiketler "Kalan hak:" serbest)
      expect(y, `${f}: ${y}`).not.toMatch(/^['`][A-ZÇĞİÖŞÜ][^'`:]{3,}: [a-zçğıöşü][^'`]{6,}['`]$/);
    }
  }
});

test('gün sonu kartının sözleri: yasak kalıp yok, en çok bir ünlem, ceza dili yok', async () => {
  const { gunSonuSozu, donenYazisi } = await import('../src/tezgah/gunSonu.js');
  const sozler = [...[0, 1, 2, 3, 5, 6, 20].map(gunSonuSozu), donenYazisi([])];
  for (const s of sozler) {
    for (const y of YASAK) expect(s).not.toMatch(y);
    expect((s.match(/!/g) ?? []).length).toBeLessThanOrEqual(1);
    expect(s).not.toMatch(/…/);
  }
});
