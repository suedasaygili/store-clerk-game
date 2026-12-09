// Cam grubunun Işık ekranındaki kapları (fener yerine): eşyanın kendi kavanozu/küresi, içi toplanan ışıkla aydınlanır.
// Kanca: isikCiz.feneriCiz → ISIK_KAPLARI[esya.cizim](ctx, dolu) (dolu: 0–5 ateşböceği). Phaser yok; doğrudan test edilir.
// Ölçüler isikCiz'deki FENER_YERI (84, 36, 32×64) içinde; ışık pikseli (95, 75) camın içinde kalır.
import { M, KONTUR, nokta } from './camGovde.js';

const ISIK_NOKTASI = { x: 95, y: 75 }; // isikCiz.ISIK_NOKTASI ile aynı (döngüsel içe aktarma olmasın)
/** 0 (sönük) → 5 (tam) arası iki renk arasında doğrusal karışım, #rrggbb. */
function karisim(a, b, t) {
  const h = (s, i) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
  return `#${[0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * t).toString(16).padStart(2, '0')).join('')}`;
}

/** Peri kavanozu: ahşap kapak, düz cam kavanoz; içi pembe ışıkla dolar, kanatlar dolunca renklenir. */
function periKavanozu(c, dolu) {
  const t = Math.min(5, dolu) / 5;
  const x0 = 85; const x1 = 115; const y0 = 46; const y1 = 99;
  // Kapak
  nokta(c, KONTUR, x0 + 1, 37, x1 - x0 - 2, 9);
  nokta(c, M.ahsap[1], x0 + 2, 38, x1 - x0 - 4, 7);
  nokta(c, M.ahsap[0], x0 + 2, 38, x1 - x0 - 4, 1);
  nokta(c, M.ahsap[2], x0 + 2, 44, x1 - x0 - 4, 1);
  // Cam
  nokta(c, KONTUR, x0, y0, x1 - x0, y1 - y0 + 1);
  nokta(c, karisim('#2a2838', '#f0b8d0', t), x0 + 1, y0, x1 - x0 - 2, y1 - y0);
  nokta(c, karisim('#3a3850', '#ffe4ee', t), x0 + 2, y0 + 2, 1, y1 - y0 - 6); // cam ışığı (sol kenar)
  nokta(c, karisim('#1e1c2a', '#c87aa0', t), x1 - 3, y0, 2, y1 - y0);
  // Kanatlar: üstte iki pembe, altta iki mor (ışık noktasının üstünde kalır)
  const pembe = t > 0 ? karisim('#8a7a84', M.pembe[1], t) : '#6a5a64';
  const mor = t > 0 ? karisim('#6a6478', M.camMor[1], t) : '#4a4458';
  const kanat = (renk, [ax, ay], [bx, by], [cx, cy]) => {
    for (let y = Math.min(ay, by, cy); y <= Math.max(ay, by, cy); y++) {
      for (let x = Math.min(ax, bx, cx); x <= Math.max(ax, bx, cx); x++) {
        const s = (p, q, r) => (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1]);
        const n = [x + 0.5, y + 0.5];
        const d1 = s(n, [ax, ay], [bx, by]); const d2 = s(n, [bx, by], [cx, cy]); const d3 = s(n, [cx, cy], [ax, ay]);
        if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) nokta(c, renk, x, y);
      }
    }
  };
  kanat(pembe, [100, 64], [89, 51], [91, 64]);
  kanat(pembe, [100, 64], [111, 51], [109, 64]);
  kanat(mor, [100, 65], [93, 72], [97, 73]);
  kanat(mor, [100, 65], [107, 72], [103, 73]);
  nokta(c, KONTUR, 100, 58, 1, 9); // gövdecik
  if (t > 0) for (const [x, y] of [[92, 84], [104, 90], [108, 80], [89, 93]].slice(0, dolu)) nokta(c, '#fff4fa', x, y);
}

export const ISIK_KAPLARI = { 'peri-kavanoz': periKavanozu };
export { ISIK_NOKTASI };
