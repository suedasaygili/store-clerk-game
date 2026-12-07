import { G_SUSLER, G_SUS_CIZIMLERI } from './G-susler.js';
const SINIR = { kucuk: [12, 12], orta: [16, 24] };
let hata = 0;
for (const s of G_SUSLER) {
  const c = G_SUS_CIZIMLERI[s.id]; const dolu = new Set();
  c.ciz((renk, x, y, w = 1, h = 1) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) {
    if (x + i < 0 || y + j < 0 || x + i >= c.w || y + j >= c.h) { console.log('TAŞMA', s.id); hata++; }
    dolu.add(`${x + i},${y + j}`); } });
  if (!Number.isInteger(c.x) || !Number.isInteger(c.y) || c.x % 4 || c.y < 0) { console.log('VARSAYILAN YER', s.id); hata++; }
  if (!((c.x >= 70 && c.x + c.w <= 118) || (c.x >= 212 && c.x + c.w <= 260))) { console.log('TAMİR RAFINA TAŞIYOR', s.id); hata++; }
  if (!Array.isArray(s.yer)) { console.log('YER DİZİ DEĞİL', s.id); hata++; }
  if (!dolu.has(c.test.join(','))) { console.log('TEST PİKSELİ BOŞ', s.id); hata++; }
  if (c.w > SINIR[s.boy][0] || c.h > SINIR[s.boy][1]) { console.log('BOY', s.id); hata++; }
  if (!s.yer.every((y) => ['duvar', 'tavan', 'yuzey', 'zemin'].includes(y))) { console.log('YER', s.id); hata++; }
}
console.log(G_SUSLER.length, 'süs,', hata, 'hata');
process.exit(hata ? 1 : 0);
