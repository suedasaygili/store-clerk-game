// Müşteriyi parçalardan kurar: gövde → (meslek arkası) → baş (tür) → saç → yüz ifadesi → başlık/aksesuar → dış çizgi.
// Phaser kullanmaz: pikseller dizi olarak döner (Vitest), musteriyiBoya bunları bir tuvale boyar.
import { tipBul, meslekBul, VARSAYILAN_MUSTERI } from '../veri/musteriTipleri.js';
import { kutu, elips, TUR_RENK, KONTUR, MESLEK_PARCA, KULAK_USTTE, govde, bas, sac, sakal, yuz, balon, kediKulaklari } from './parcalar.js';

export { IFADELER } from './parcalar.js';
export const MUSTERI_BOYUT = { w: 40, h: 46 };

function yeniTuval() {
  const { w, h } = MUSTERI_BOYUT;
  const p = Array.from({ length: h }, () => Array(w).fill(null));
  return {
    w, h, p,
    set(x, y, c) { if (x >= 0 && x < w && y >= 0 && y < h) p[y][x] = c; },
    get(x, y) { return x >= 0 && x < w && y >= 0 && y < h ? p[y][x] : null; },
  };
}

/** Dolu piksellerin çevresindeki boş piksellere 1 px koyu dış çizgi. */
function disCizgi(t) {
  const eski = t.p.map((s) => s.slice());
  for (let y = 0; y < t.h; y++) {
    for (let x = 0; x < t.w; x++) {
      if (eski[y][x]) continue;
      const komsu = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
        const c = eski[y + dy]?.[x + dx];
        return c && c !== KONTUR;
      });
      if (komsu) t.p[y][x] = KONTUR;
    }
  }
}

// Özel müşterilerin aksesuarları (Claude'un önerisi): tipin üstüne küçük, tanıtıcı bir parça
const OZEL_PARCA = {
  'yasli-orin': (t) => { elips(t, '#8fd0f0', 36, 12, 2.5); kutu(t, '#ffffff', 35, 11); }, // asasında parlayan küre
  grimsa: (t) => { kutu(t, '#f0c040', 19, 24, 2, 1); kutu(t, '#f0c040', 19, 27, 2, 1); }, // sakal örgüsünde altın halkalar
  lirael: (t) => { for (let i = 0; i < 5; i++) kutu(t, i === 4 ? '#ffffff' : '#c8d4e0', 11 + i, 12 - i); }, // saçında gümüş tüy
  pip: (t) => { // omzunda hurda dişli
    kutu(t, '#9098a0', 26, 31, 3, 3); kutu(t, '#9098a0', 27, 30); kutu(t, '#9098a0', 27, 34); kutu(t, '#9098a0', 25, 32); kutu(t, '#9098a0', 29, 32);
    kutu(t, '#3a3a44', 27, 32);
  },
  'morla-teyze': (t) => { // sol omzunda kara kedi Mırmır (sağ omuz sabırsız balonunun altında kalıyordu)
    kutu(t, '#24242c', 7, 25, 4, 3); kutu(t, '#24242c', 7, 24); kutu(t, '#24242c', 10, 24); // baş, kulaklar
    kutu(t, '#24242c', 6, 28, 6, 3); kutu(t, '#24242c', 5, 26, 1, 3); // gövde, kuyruk
    kutu(t, '#8fe060', 7, 26); kutu(t, '#8fe060', 9, 26); // yeşil gözler
  },
  'ser-tuylu': (t) => { // miğferinde kocaman beyaz tüy
    kutu(t, '#f4f4f4', 19, 2, 6, 3); kutu(t, '#f4f4f4', 21, 0, 6, 2); kutu(t, '#f4f4f4', 26, 1, 2, 2); kutu(t, '#c8c8d0', 19, 4, 4, 1);
  },
  'soluk-hanim': (t) => { for (let x = 14; x <= 25; x += 2) kutu(t, '#f4f0e8', x, Math.abs(x - 19.5) < 4 ? 33 : 32); }, // inci kolye
  mirnav: (t) => { kutu(t, '#f4f0e0', 7, 34, 6, 4); kutu(t, '#c8c0a8', 7, 34, 6, 1); kutu(t, '#c03030', 9, 35, 2, 1); }, // çantasından mektup
  'bay-tak': (t) => { // göğsünde kale arması
    kutu(t, '#a83030', 16, 33, 6, 5); kutu(t, '#a83030', 17, 38, 4, 1); kutu(t, '#a83030', 18, 39, 2, 1);
    kutu(t, '#f0c040', 18, 34, 2, 4); kutu(t, '#f0c040', 17, 35, 4, 1);
  },
  yabanci: (t) => { kutu(t, '#20202a', 24, 34, 4, 7); kutu(t, '#7ad8f0', 25, 35, 2, 4); }, // elinde parlayan telefon
};

/** musteri: { tip, varyant } → 46 satır × 40 sütun; hücre '#rrggbb' ya da null (saydam). */
export function musteriPikselleri(musteri, ifade = 'normal') {
  const tip = tipBul(musteri?.tip) ?? tipBul(VARSAYILAN_MUSTERI.tip);
  const varyant = [0, 1, 2].includes(musteri?.varyant) && tipBul(musteri?.tip) ? musteri.varyant : 0;
  const v = meslekBul(tip.meslek).varyantlar[varyant];
  const parca = MESLEK_PARCA[tip.meslek];
  const t = yeniTuval();
  govde(t, v);
  parca.arka?.(t, v, tip.tur, varyant);
  bas(t, tip.tur);
  if (TUR_RENK[tip.tur].sac && parca.sac) sac(t, v.sac, parca.sac === 'uzun');
  yuz(t, tip.tur, ifade);
  if (tip.tur === 'cuce') sakal(t, v.sac, 12);
  parca.on(t, v, tip.tur, varyant);
  OZEL_PARCA[musteri?.ozel]?.(t); // özel müşterinin kendine özgü aksesuarı
  if (tip.tur === 'kedi' && KULAK_USTTE.has(tip.meslek)) kediKulaklari(t, 3);
  disCizgi(t);
  if (ifade === 'sabirsiz') balon(t);
  return t.p;
}

/** ctx: 2B tuval bağlamı. Müşteriyi (ox, oy)'den başlayarak, her pikseli olcek × olcek kare olarak boyar. */
export function musteriyiBoya(ctx, musteri, ifade = 'normal', olcek = 1, ox = 0, oy = 0) {
  const p = musteriPikselleri(musteri, ifade);
  for (let y = 0; y < p.length; y++) {
    for (let x = 0; x < p[y].length; x++) {
      if (!p[y][x]) continue;
      ctx.fillStyle = p[y][x];
      ctx.fillRect(ox + x * olcek, oy + y * olcek, olcek, olcek);
    }
  }
}
