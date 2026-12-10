// Mini oyun 5: Büyülü zar — saf kurallar (2026-12-09). 5 zar, en çok 3 atış, zar tutma; ziyaretçiye karşı el.
export const ZAR = { adet: 5, atis: 3 };
/** Düşükten yükseğe el sırası. */
export const EL_SIRASI = ['bos', 'cift', 'ikiCift', 'uclu', 'seri', 'full', 'dortlu', 'besli'];
export const EL_ADI = { bos: 'Boş', cift: 'Çift', ikiCift: 'İki çift', uclu: 'Üçlü', seri: 'Seri', full: 'Full', dortlu: 'Dörtlü', besli: 'Beşli' };

const zarAt = (rastgele) => Math.min(6, 1 + Math.floor(rastgele() * 6));

function sayilar(zarlar) {
  const s = {};
  for (const z of zarlar) s[z] = (s[z] ?? 0) + 1;
  return s;
}

export function elBul(zarlar) {
  const say = Object.values(sayilar(zarlar)).sort((a, b) => b - a);
  if (say[0] === 5) return 'besli';
  if (say[0] === 4) return 'dortlu';
  if (say[0] === 3 && say[1] === 2) return 'full';
  const d = [...zarlar].sort().join('');
  if (d === '12345' || d === '23456') return 'seri';
  if (say[0] === 3) return 'uclu';
  if (say[0] === 2 && say[1] === 2) return 'ikiCift';
  if (say[0] === 2) return 'cift';
  return 'bos';
}

export function yeniTur(rastgele = Math.random) {
  return { zarlar: Array.from({ length: ZAR.adet }, () => zarAt(rastgele)), tutulan: Array(ZAR.adet).fill(false), atis: 1, hal: 'oyuncu', ziyaretci: null };
}

export function tut(t, i) {
  if (t.hal !== 'oyuncu') return t;
  const tutulan = [...t.tutulan]; tutulan[i] = !tutulan[i];
  return { ...t, tutulan };
}

/** Ziyaretçinin eli: 3 atış, her seferinde en çok çıkan değeri (eşitse büyüğü) tutar. */
export function ziyaretciOyna(rastgele = Math.random) {
  let zarlar = Array.from({ length: ZAR.adet }, () => zarAt(rastgele));
  for (let a = 1; a < ZAR.atis; a++) {
    const say = sayilar(zarlar);
    const hedef = Number(Object.keys(say).sort((x, y) => say[y] - say[x] || y - x)[0]);
    zarlar = zarlar.map((z) => (z === hedef ? z : zarAt(rastgele)));
  }
  return zarlar;
}

export function dur(t, rastgele = Math.random) {
  if (t.hal !== 'oyuncu') return t;
  return { ...t, hal: 'bitti', ziyaretci: ziyaretciOyna(rastgele) };
}

/** Tutulmayanları yeniden atar; 3. atıştan sonra tur biter. */
export function at(t, rastgele = Math.random) {
  if (t.hal !== 'oyuncu' || t.atis >= ZAR.atis) return t;
  const yeni = { ...t, zarlar: t.zarlar.map((z, i) => (t.tutulan[i] ? z : zarAt(rastgele))), atis: t.atis + 1 };
  return yeni.atis >= ZAR.atis ? dur(yeni, rastgele) : yeni;
}

export function turSonucu(t) {
  if (t.hal !== 'bitti') return null;
  const fark = EL_SIRASI.indexOf(elBul(t.zarlar)) - EL_SIRASI.indexOf(elBul(t.ziyaretci));
  return fark > 0 ? 'kazandi' : fark === 0 ? 'berabere' : 'kaybetti';
}
