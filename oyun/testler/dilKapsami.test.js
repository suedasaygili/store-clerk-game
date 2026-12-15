// İngilizce kapsamı: oyunun veri dosyalarındaki (eşyalar, müşteriler, süsler, sözler…) bütün görünen yazılar
// sözlükte olmalı. Ekranlar e2e'de (dil.spec.js) taranır; burada bir ekranda hemen görünmeyen sözler de denetlenir.
import { describe, it, expect } from 'vitest';
import { cevirmenKur } from '../src/dil/dil.js';
import { SOZLUK, KALIPLAR } from '../src/dil/en/index.js';

const MODULLER = import.meta.glob(['../src/veri/**/*.js', '../src/musteri/hatirlama.js', '../src/pet/petKurallari.js',
  '../src/sandik/sandikKurallari.js', '../src/miniOyun/ziyaretciKurallari.js', '../src/rehber/rehberKurallari.js',
  '../src/tezgah/tezgahKurallari.js', '../src/miniOyun/**/*Kurallari.js'], { eager: true });

// Görünmeyen değerler: kimlikler, renkler, piksel satırları, sahne adları, çizim anahtarları
const ATLA_ANAHTAR = new Set(['id', 'tip', 'tur', 'meslek', 'kose', 'sahne', 'renk', 'malzeme', 'yon', 'ifade', 'kategori',
  'giysi', 'koyu', 'sac', 'baslik', 'bant', 'desen', 'sekil', 'ozel', 'esya', 'ton', 'alan', 'tasarim', 'cizim', 'doku', 'zemin']);
const gorunurMu = (s) => /\p{L}/u.test(s) && !/^#[0-9a-f]+$/i.test(s) && !/^[a-z0-9_-]+$/.test(s)
  && !(/^[\w.|]+$/.test(s) && s.includes('.')) && !/^[A-Z][a-zA-Z0-9]*$/.test(s) && !/^[a-z]+[A-Z]/.test(s);

function topla(deger, anahtar, out, gorulen) {
  if (typeof deger === 'string') { if (!ATLA_ANAHTAR.has(anahtar) && gorunurMu(deger)) out.add(deger.replaceAll('"', '')); return; }
  if (!deger || typeof deger !== 'object' || gorulen.has(deger)) return;
  gorulen.add(deger);
  for (const [k, v] of Object.entries(deger)) topla(v, Array.isArray(deger) ? anahtar : k, out, gorulen);
}

describe('İngilizce kapsamı (veri dosyaları)', () => {
  it('veri dosyalarındaki her görünen yazının çevirisi var', () => {
    const yazilar = new Set();
    const gorulen = new Set();
    for (const m of Object.values(MODULLER)) for (const [ad, v] of Object.entries(m)) if (typeof v !== 'function') topla(v, ad, yazilar, gorulen);
    expect(yazilar.size).toBeGreaterThan(800); // tarama gerçekten çalışıyor
    const c = cevirmenKur({ sozluk: SOZLUK, kaliplar: KALIPLAR });
    for (const y of yazilar) c.cevir(y);
    expect(c.eksikler()).toEqual([]);
  });
});
