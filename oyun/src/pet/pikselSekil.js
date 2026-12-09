// Küçük piksel çizim yardımcısı (evcil hayvan ve eşyaları): şekilleri (elips, kutu) sırayla boyar, sonra
// boş komşusu olan her pikseli koyu dış çizgiye çevirir (1 px koyu dış çizgi kuralı). Phaser içe aktarmaz.

export const KENAR = 0x1b1020;

/**
 * w×h ızgara; sekiller sırayla boyanır (sonraki öncekinin üstüne). Şekil:
 *   { elips: [cx, cy, rx, ry], renk } · { kutu: [x, y, w, h], renk } · { nokta: [x, y], renk } (çizgiden sonra boyanır)
 * kenar: false ise dış çizgi eklenmez. -> ızgara (satır dizisi; boş = null)
 */
export function izgara(w, h, sekiller, { kenar = true } = {}) {
  // Katman: '|' ayırıcısıyla bölünmüş şekiller ayrı ayrı çizgilenip üst üste konur (baş gövdeden çizgiyle ayrılsın)
  if (sekiller.includes('|')) {
    const parcalar = [[]];
    for (const s of sekiller) { if (s === '|') parcalar.push([]); else parcalar[parcalar.length - 1].push(s); }
    const g = Array.from({ length: h }, () => Array(w).fill(null));
    for (const p of parcalar) {
      const k = izgara(w, h, p, { kenar });
      for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) if (k[y][x] !== null) g[y][x] = k[y][x];
    }
    return g;
  }
  const g = Array.from({ length: h }, () => Array(w).fill(null));
  const sonra = [];
  for (const s of sekiller) {
    if (s.nokta) { sonra.push(s); continue; }
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        if (s.elips) {
          const [cx, cy, rx, ry] = s.elips;
          const dx = (x + 0.5 - cx) / rx; const dy = (y + 0.5 - cy) / ry;
          if (dx * dx + dy * dy <= 1) g[y][x] = s.renk;
        } else if (s.kutu) {
          const [kx, ky, kw, kh] = s.kutu;
          if (x >= kx && x < kx + kw && y >= ky && y < ky + kh) g[y][x] = s.renk;
        }
      }
    }
  }
  if (kenar) {
    const bos = (x, y) => x < 0 || y < 0 || x >= w || y >= h || g[y][x] === null;
    const cizgi = [];
    for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
      if (g[y][x] !== null && (bos(x - 1, y) || bos(x + 1, y) || bos(x, y - 1) || bos(x, y + 1))) cizgi.push([x, y]);
    }
    for (const [x, y] of cizgi) g[y][x] = KENAR;
  }
  for (const s of sonra) { const [x, y] = s.nokta; if (y >= 0 && y < h && x >= 0 && x < w) g[y][x] = s.renk; }
  return g;
}

/** Izgarayı yatay sıralar hâlinde px(renk, x, y, w, 1) ile boyar. */
export function izgaraCiz(g, px) {
  for (let y = 0; y < g.length; y += 1) {
    let x = 0;
    while (x < g[y].length) {
      const r = g[y][x];
      let n = 1;
      while (x + n < g[y].length && g[y][x + n] === r) n += 1;
      if (r !== null) px(r, x, y, n, 1);
      x += n;
    }
  }
}

/** Süs sözleşmesindeki çizim nesnesi { w, h, test, ciz(px) }. */
export function sekilCizimi(w, h, sekiller, test) {
  const g = izgara(w, h, sekiller);
  return { w, h, test, ciz: (px) => izgaraCiz(g, px) };
}
