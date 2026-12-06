import { describe, test, expect } from 'vitest';
import { musteriPikselleri, MUSTERI_BOYUT, IFADELER } from '../src/musteri/musteriCiz.js';
import { MUSTERI_TIPLERI } from '../src/veri/musteriTipleri.js';

const imza = (p) => p.map((s) => s.map((h) => h ?? '-').join(',')).join('|');
const renkVar = (p, renk) => p.some((s) => s.includes(renk));

describe('müşteri çizimi', () => {
  test('İnsan · Cadı: 40 × 46, köşe saydam, şapka bandı ve dış çizgi var', () => {
    const p = musteriPikselleri({ tip: 'insan-cadi', varyant: 0 });
    expect(MUSTERI_BOYUT).toEqual({ w: 40, h: 46 });
    expect(p).toHaveLength(46);
    for (const s of p) expect(s).toHaveLength(40);
    expect(p[0][0]).toBe(null);
    expect(renkVar(p, '#c03048')).toBe(true);
    expect(renkVar(p, '#1a1424')).toBe(true);
  });

  test('130 tip hatasız çizilir ve hepsi birbirinden farklı', () => {
    const imzalar = MUSTERI_TIPLERI.map((t) => imza(musteriPikselleri({ tip: t.id, varyant: 0 })));
    expect(new Set(imzalar).size).toBe(130);
  });

  test('aynı tipin 3 varyantı birbirinden farklı', () => {
    for (const t of MUSTERI_TIPLERI) {
      const v = [0, 1, 2].map((varyant) => imza(musteriPikselleri({ tip: t.id, varyant })));
      expect(new Set(v).size, t.id).toBe(3);
    }
  });

  test('ifadeler normalden farklı; sabırsızda üç noktalı balon', () => {
    expect(IFADELER).toEqual(['normal', 'mutlu', 'memnun', 'uzgun', 'sabirsiz']);
    for (const t of MUSTERI_TIPLERI) {
      const n = imza(musteriPikselleri({ tip: t.id, varyant: 0 }, 'normal'));
      for (const ifade of ['mutlu', 'memnun', 'uzgun', 'sabirsiz']) {
        expect(imza(musteriPikselleri({ tip: t.id, varyant: 0 }, ifade)), `${t.id} ${ifade}`).not.toBe(n);
      }
      expect(renkVar(musteriPikselleri({ tip: t.id, varyant: 0 }, 'sabirsiz'), '#f4f0e8'), t.id).toBe(true);
    }
  });

  test('mutlu ile üzgün birbirinden farklı', () => {
    for (const t of MUSTERI_TIPLERI) {
      expect(imza(musteriPikselleri({ tip: t.id, varyant: 0 }, 'mutlu'))).not.toBe(imza(musteriPikselleri({ tip: t.id, varyant: 0 }, 'uzgun')));
    }
  });

  test('kapüşon türü örtmez: iskelet kapüşonlunun yüzü kemik rengi', () => {
    expect(renkVar(musteriPikselleri({ tip: 'iskelet-kapusonlu', varyant: 0 }), '#ece6cf')).toBe(true);
    expect(renkVar(musteriPikselleri({ tip: 'iskelet-veba', varyant: 0 }), '#ece6cf')).toBe(true);
  });

  test('bilinmeyen tip varsayılan müşteriyle çizilir', () => {
    expect(imza(musteriPikselleri({ tip: 'yok-boyle', varyant: 0 }))).toBe(imza(musteriPikselleri({ tip: 'insan-gezgin', varyant: 0 })));
  });
});

test('kedi kulakları kapüşonun ve şapkanın üstünde görünür (iç kulak pembesi)', () => {
  for (const m of ['golge', 'kapusonlu', 'gezgin', 'muhafiz', 'postaci', 'okcu']) {
    const p = musteriPikselleri({ tip: `kedi-${m}`, varyant: 0 });
    const pembe = p.flat().filter((h) => h === '#f0b0a0').length;
    expect(pembe, `kedi-${m}`).toBeGreaterThanOrEqual(8);
  }
});
