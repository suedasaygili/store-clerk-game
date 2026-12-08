// node f-susler.test.mjs — JS kaydı Python çizimiyle aynı kutuya sığıyor mu, test pikseli boyanıyor mu
import { SUSLER_F, CIZIM_F } from './f-susler.js';
const BOY = { kucuk: [12, 12], orta: [16, 24], buyuk: [24, 32], mobilya: [40, 48] };
const YER = ['duvar', 'tavan', 'yuzey', 'zemin'];
let hata = 0;
const bildir = (m) => { hata++; console.log(' -', m); };
for (const s of SUSLER_F) {
  const c = CIZIM_F[s.id];
  if (!c) { bildir(`${s.id}: çizim kaydı yok`); continue; }
  const [bw, bh] = BOY[s.boy];
  if (c.w > bw || c.h > bh) bildir(`${s.id}: ${c.w}x${c.h} > ${s.boy}`);
  if (!s.yer.length || s.yer.some((y) => !YER.includes(y))) bildir(`${s.id}: yer ${s.yer}`);
  if (!Array.isArray(s.yer)) bildir(`${s.id}: yer dizi değil`);
  if (!Number.isInteger(c.x) || !Number.isInteger(c.y)) bildir(`${s.id}: varsayılan x, y yok`);
  if (s.yer.includes('yuzey') && c.y + c.h !== 118) bildir(`${s.id}: yüzey süsü tezgâha oturmuyor`);
  const dolu = new Set();
  c.ciz((renk, x, y, w, h) => {
    if (x < 0 || y < 0 || x + w > c.w || y + h > c.h) bildir(`${s.id}: kutu dışı ${x},${y}`);
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) dolu.add(`${x + i},${y + j}`);
  });
  if (!dolu.has(c.test.join(','))) bildir(`${s.id}: test pikseli boş`);
}
if (Object.keys(CIZIM_F).length !== SUSLER_F.length) bildir('kayıt sayısı uyuşmuyor');
console.log(`${SUSLER_F.length} süs, ${hata} hata`);
process.exit(hata ? 1 : 0);
