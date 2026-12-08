// Denetim: node docs/dekorasyon/A-bitkiler-denetim.mjs
import { SUSLER_A, SUS_CIZIM_A } from './A-bitkiler-susler.js';
const kutular = [];
for (const s of SUSLER_A) {
  if (!Array.isArray(s.yer)) throw Error(s.id + ' yer dizi değil');
  const k = SUS_CIZIM_A[s.id]; const dolu = new Set();
  k.ciz((r, x, y, w, h) => { for (let i = 0; i < w; i++) { if (x + i >= k.w || y >= k.h) throw Error(s.id + ' taşıyor'); dolu.add(`${x + i},${y}`); } });
  if (!dolu.has(k.test.join(','))) throw Error(s.id + ' test pikseli boş');
  if (k.x % 4 || k.x < 66 || k.x + k.w > 264) throw Error(s.id + ' x uygun değil');
  for (const b of kutular) if (k.x < b.x + b.w && b.x < k.x + k.w && k.y < b.y + b.h && b.y < k.y + k.h) throw Error(s.id + ' üst üste: ' + b.id);
  kutular.push({ ...k, id: s.id });
}
console.log(SUSLER_A.length, 'süs: yer dizi, çizim kutuda, test pikseli dolu, varsayılan yerler çakışmıyor');
