// D · Mobilya süsleri: veri ortak kurallara uyuyor mu (dekorasyon/ortak-kurallar.md)
import { describe, it, expect } from 'vitest';
import { MOBILYA, BOY_SINIRI, YERLER } from '../src/veri/dekorasyon/mobilya.js';
import { MOBILYA_CIZIM } from '../src/veri/dekorasyon/mobilyaCiz.js';

/** Çizimi boyar, piksel → renk haritası döner (px kutunun dışına taşarsa hata). */
function boya(kayit) {
  const harita = new Map();
  kayit.ciz((renk, x, y, w, h) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      if (i < 0 || j < 0 || i >= kayit.w || j >= kayit.h) throw new Error(`taşma ${i},${j}`);
      harita.set(`${i},${j}`, renk);
    }
  });
  return harita;
}

describe('mobilya süsleri verisi', () => {
  it('her süsün kimliği tek ve kategorisi D', () => {
    const idler = MOBILYA.map((s) => s.id);
    expect(new Set(idler).size).toBe(idler.length);
    for (const s of MOBILYA) expect(s.kategori).toBe('D');
  });

  it('boy sınıfı ve ölçü ortak sınırı aşmıyor', () => {
    for (const s of MOBILYA) {
      const sinir = BOY_SINIRI[s.boy];
      expect(sinir, s.id).toBeTruthy();
      const [kisa, uzun] = [Math.min(s.w, s.h), Math.max(s.w, s.h)];
      expect(kisa, s.id).toBeLessThanOrEqual(Math.min(sinir.w, sinir.h));
      expect(uzun, s.id).toBeLessThanOrEqual(Math.max(sinir.w, sinir.h));
    }
  });

  it('yer dizi (sözleşme: sus.yer.includes(alan)); mobilya boyu yalnız zemine konur', () => {
    for (const s of MOBILYA) {
      expect(Array.isArray(s.yer), s.id).toBe(true);
      expect(s.yer.length, s.id).toBeGreaterThan(0);
      for (const y of s.yer) expect(YERLER, s.id).toContain(y);
      if (s.boy === 'mobilya') expect(s.yer, s.id).toEqual(['zemin']);
    }
  });

  it('varsayılan yer: zemin süsünde yok (zemin henüz görünmüyor), duvar süsünde duvar alanının içinde', () => {
    for (const s of MOBILYA) {
      const k = MOBILYA_CIZIM[s.id];
      if (s.yer.includes('duvar')) {
        const solda = k.x >= 70 && k.x + k.w <= 118;
        const sagda = k.x >= 212 && k.x + k.w <= 260;
        expect(solda || sagda, s.id).toBe(true);
        expect(k.y >= 10 && k.y + k.h <= 110, s.id).toBe(true);
      } else {
        expect([k.x, k.y], s.id).toEqual([null, null]);
      }
    }
  });

  it('sözleşme alanları: id, ad, fiyat (birleşime dek null), yer', () => {
    for (const s of MOBILYA) {
      expect(Object.keys(s)).toEqual(expect.arrayContaining(['id', 'ad', 'fiyat', 'yer']));
      expect(s.fiyat).toBeNull();
    }
  });

  it('her süsün çizim kaydı var; ölçüsü veriyle aynı, kutudan taşmıyor, test pikseli boyalı', () => {
    for (const s of MOBILYA) {
      const k = MOBILYA_CIZIM[s.id];
      expect(k, s.id).toBeTruthy();
      expect([k.w, k.h], s.id).toEqual([s.w, s.h]);
      const harita = boya(k);
      expect(harita.has(`${k.test[0]},${k.test[1]}`), s.id).toBe(true);
    }
    expect(Object.keys(MOBILYA_CIZIM).sort()).toEqual(MOBILYA.map((s) => s.id).sort());
  });

  it('dükkân duvarının renkleri kullanılmaz (süs duvarda kaybolmasın)', () => {
    const duvar = [0x2a2440, 0x1c1730, 0x332b4a];
    for (const s of MOBILYA) {
      const renkler = new Set(boya(MOBILYA_CIZIM[s.id]).values());
      for (const d of duvar) expect(renkler.has(d), s.id).toBe(false);
    }
  });

  it('yeni yüzey açan süs (duvar rafı) yüzeyini kendi genişliği içinde verir', () => {
    const acanlar = MOBILYA.filter((s) => s.yuzeyAcar);
    expect(acanlar.map((s) => s.id)).toContain('duvar-rafi');
    for (const s of acanlar) {
      expect(s.yuzeyAcar.x).toBeGreaterThanOrEqual(0);
      expect(s.yuzeyAcar.x + s.yuzeyAcar.w).toBeLessThanOrEqual(s.w);
    }
  });

  it('tema yalnız etiket: varsa bilinen mevsimlerden', () => {
    for (const s of MOBILYA) if (s.tema) expect(['cadilar', 'kis']).toContain(s.tema);
  });
});
