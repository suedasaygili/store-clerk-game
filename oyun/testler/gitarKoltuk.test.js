// Gitar ve Cadılar Bayramı koltukları (Sueda 2026-12-09, yeni referanslar). Tasarım: docs/superpowers/specs/2026-12-09-gitar-koltuk-design.md
import { test, expect } from 'vitest';
import { SUSLER, susBul, SUS_CIZIMLERI } from '../src/veri/susler.js';
import { donerMi, susGorunumu } from '../src/tezgah/susCiz.js';
import { DONUS_CIZIM } from '../src/veri/dekorasyon/donusCiz.js';

const GITARLAR = ['gitar-simsek', 'gitar-akustik', 'gitar-buz', 'gitar-altin-ok', 'gitar-gunbatimi', 'gitar-yildiz'];
const KOLTUKLAR = ['seytan-koltuk', 'hayalet-koltuk', 'frankenstein-koltuk', 'goz-koltuk'];
const DUVAR_RENKLERI = [0x2a2440, 0x1c1730, 0x332b4a];

function boya(k) {
  const h = new Map();
  k.ciz((r, x, y, w = 1, hh = 1) => {
    for (let j = y; j < y + hh; j++) for (let i = x; i < x + w; i++) {
      if (i < 0 || j < 0 || i >= k.w || j >= k.h) throw new Error(`taşma ${i},${j}`);
      h.set(`${i},${j}`, r);
    }
  });
  return h;
}

test('6 gitar Katalog\'da: Duvar sekmesi, duvara asılır, büyük boy 64 sikke', () => {
  for (const id of GITARLAR) {
    const s = susBul(id);
    expect(s, id).toBeTruthy();
    expect(s.ad, id).toMatch(/gitar/i);
    expect([s.kategori, s.yer, s.boy, s.fiyat], id).toEqual(['C', ['duvar'], 'buyuk', 64]);
    expect(s.w <= 24 && s.h <= 32, `${id} ${s.w}x${s.h}`).toBe(true);
    expect(donerMi(id), id).toBe(false); // duvar süsü dönmez
  }
});

test('4 yeni Cadılar Bayramı koltuğu: Mobilya, zemin, 128 sikke, 4 yönlü', () => {
  for (const id of KOLTUKLAR) {
    const s = susBul(id);
    expect(s, id).toBeTruthy();
    expect([s.kategori, s.yer, s.boy, s.fiyat, s.tema], id).toEqual(['D', ['zemin'], 'mobilya', 128, 'cadilar']);
    expect(donerMi(id), id).toBe(true);
    for (const yon of [1, 2]) {
      const g = susGorunumu(id, yon);
      expect(g, `${id} ${yon}`).not.toBe(SUS_CIZIMLERI[id]);
      expect(g.h, id).toBe(SUS_CIZIMLERI[id].h); // döndürünce boy aynı (oturuş yüksekliği)
      expect(boya(g).has(`${g.test[0]},${g.test[1]}`), id).toBe(true);
    }
    expect(DONUS_CIZIM[id], id).toBeTruthy();
  }
});

test('referanstaki balkabağı ve kara kedi koltuk tekrar eklenmedi (zaten var)', () => {
  const koltuklar = SUSLER.filter((s) => s.id.includes('koltuk')).map((s) => s.id);
  expect(koltuklar.sort()).toEqual(['frankenstein-koltuk', 'goz-koltuk', 'hayalet-koltuk', 'hediye-koltuk', 'kabak-koltuk', 'kedi-koltuk', 'seytan-koltuk'].sort());
});

test('çizimler kutudan taşmıyor, test pikseli boyalı, dükkân duvarının renkleri yok', () => {
  for (const id of [...GITARLAR, ...KOLTUKLAR]) {
    const k = SUS_CIZIMLERI[id];
    const h = boya(k);
    expect(h.has(`${k.test[0]},${k.test[1]}`), id).toBe(true);
    const renkler = new Set(h.values());
    for (const d of DUVAR_RENKLERI) expect(renkler.has(d), id).toBe(false);
  }
});

test('gitarlar birbirinden farklı (aynı çizim iki kez yok)', () => {
  const izler = GITARLAR.map((id) => JSON.stringify([...boya(SUS_CIZIMLERI[id])].sort()));
  expect(new Set(izler).size).toBe(GITARLAR.length);
});

import { hazirDurum } from '../src/durum/hazirDurumlar.js';

test('?ekran=gitar-koltuk: oda açık, 4 yeni koltuk odada, 2 gitar duvarda, kalan gitarları alacak sikke, bakış odada', () => {
  const d = hazirDurum('gitar-koltuk');
  expect(d.bakis).toBe('oda');
  expect(d.dukkan.genisleme).toBe(1);
  for (const id of [...KOLTUKLAR, 'gitar-simsek', 'gitar-akustik']) {
    expect(d.dukkan.susler, id).toContain(id);
    expect(d.dukkan.yerlesim[id], id).toBeTruthy(); // kutuda değil, yerinde
  }
  expect(d.dukkan.sikke).toBeGreaterThanOrEqual(4 * 64);
});
