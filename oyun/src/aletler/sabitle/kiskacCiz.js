// Sabitle ekranının kıskacı, piksel sanat. İncele'deki gibi 4 kat küçük tuvale çizilir, 4× büyütülür.
// Gövde (taban, direkler, vida) bir kez çizilir; çeneler + uyarı işaretleri ve kol durum değiştikçe yeniden çizilir.
import { PIKSEL } from '../incele/kureCiz.js';
import { bayer, pikselCizgisi } from '../incele/pikselSanat.js';

const R_ = {
  cerceve: '#1c1f26', metalKoyu: '#3a3f4a', metal: '#5b6270', metalAcik: '#8a93a3',
  ahsapKoyu: '#4a2e1a', ahsap: '#7a4e2c', ahsapAcik: '#9a6a3c',
  kece: '#a04848', keceKoyu: '#6e2e2e', golge: '#1f3a27',
  kirmizi: '#e04a4a', yesil: '#5ad07a', etiket: '#120f1c', topuz: '#b05a3a', topuzAcik: '#d88a5a',
};

const KOL_UZUNLUGU = 24; // sanat pikseli
const KOL_ACISI = { ust: -35, alt: 35 }; // derece; güç 0 → yukarıda, güç 1 → aşağıda

function tuval(sahne, anahtar, w, h) {
  if (sahne.textures.exists(anahtar)) sahne.textures.remove(anahtar);
  return sahne.textures.createCanvas(anahtar, w, h);
}
const nokta = (ctx, renk, x, y, w = 1, h = 1) => { ctx.fillStyle = renk; ctx.fillRect(x, y, w, h); };

/** Kenarlı dikdörtgen: dış çizgi koyu, üst sıra açık (ışık üstten gelir). */
function blok(ctx, x, y, w, h, { koyu, orta, acik }) {
  nokta(ctx, R_.cerceve, x - 1, y - 1, w + 2, h + 2);
  nokta(ctx, orta, x, y, w, h);
  nokta(ctx, acik, x, y, w, 1);
  nokta(ctx, koyu, x, y + h - 1, w, 1);
}
const METAL = { koyu: R_.metalKoyu, orta: R_.metal, acik: R_.metalAcik };
const AHSAP = { koyu: R_.ahsapKoyu, orta: R_.ahsap, acik: R_.ahsapAcik };

// 7×7 işaretler. (3,4) pikseli ikisinde de dolu: testler rengi oradan okur.
const TIK = [[0, 3], [1, 4], [2, 5], [3, 4], [4, 3], [5, 2], [6, 1]].flatMap(([x, y]) => [[x, y], [x, y + 1]]);
const UNLEM = [0, 1, 2, 3, 4, 6].flatMap((y) => [[3, y], [4, y]]);

/**
 * @returns {{ pedleriGoster(bool), ceneUyarisi('guvenli'|'tehlike'), kol:{kutu, ciz(guc)}, pedKutusu, isaretler }}
 * Kutular ve işaretler oyun koordinatında (testler ve fare için).
 */
export function kiskacCiz(sahne, alan, kure) {
  const w = alan.w / PIKSEL;
  const h = alan.h / PIKSEL;
  const cx = Math.round(kure.x / PIKSEL);
  const cy = Math.round(kure.y / PIKSEL);
  const R = Math.round(kure.r / PIKSEL);
  const oyun = (x, y) => ({ x: alan.x + x * PIKSEL, y: alan.y + y * PIKSEL });

  const solCene = { x: cx - R - 8, w: 8 };
  const sagCene = { x: cx + R, w: 8 };
  const ceneY = cy - 9;
  const ceneH = 19;
  const tepsi = { x: 10, y: 98, w: 24, h: 12 };
  const mil = { x: cx + R + 22, y: cy }; // kolun döndüğü nokta

  // --- Gövde: bir kez ---
  const g = tuval(sahne, 'sabitle-govde', w, h);
  const gc = g.context;
  for (let y = 115; y < 120; y++) {
    for (let x = cx - 64; x < cx + 64; x++) if (bayer(x, y) < 0.7) nokta(gc, R_.golge, x, y);
  }
  blok(gc, cx - 58, 114, 10, 4, METAL); // ayaklar
  blok(gc, cx + 48, 114, 10, 4, METAL);
  blok(gc, cx - 60, 106, 120, 8, METAL); // taban
  blok(gc, cx - R - 14, cy - 4, 6, 106 - (cy - 4), METAL); // sol direk
  blok(gc, cx + R + 8, cy - 4, 6, 106 - (cy - 4), METAL); // sağ direk
  blok(gc, cx + R + 14, cy - 1, 8, 3, METAL); // vida mili
  for (let x = cx + R + 15; x < cx + R + 22; x += 2) nokta(gc, R_.metalKoyu, x, cy - 1, 1, 3); // vida dişleri
  blok(gc, tepsi.x, tepsi.y, tepsi.w, tepsi.h, AHSAP); // ped tepsisi
  nokta(gc, R_.ahsapKoyu, tepsi.x + 2, tepsi.y + 2, tepsi.w - 4, tepsi.h - 4);
  g.refresh();
  sahne.add.image(alan.x, alan.y, 'sabitle-govde').setOrigin(0).setScale(PIKSEL);

  // --- Çeneler, pedler, uyarı işaretleri: durum değişince ---
  const u = tuval(sahne, 'sabitle-ust', w, h);
  const uc = u.context;
  const ustResim = sahne.add.image(alan.x, alan.y, 'sabitle-ust').setOrigin(0).setScale(PIKSEL).setDepth(2);
  const isaretKoseleri = [solCene, sagCene].map((c) => ({ x: c.x + c.w / 2 - 4, y: ceneY - 12 }));
  let pedler = false;
  let uyari = 'tehlike';

  function ustuCiz() {
    uc.clearRect(0, 0, w, h);
    blok(uc, solCene.x, ceneY, solCene.w, ceneH, AHSAP);
    blok(uc, sagCene.x, ceneY, sagCene.w, ceneH, AHSAP);
    if (pedler) {
      nokta(uc, R_.keceKoyu, solCene.x + solCene.w - 1, ceneY, 2, ceneH);
      nokta(uc, R_.kece, solCene.x + solCene.w, ceneY + 1, 1, ceneH - 2);
      nokta(uc, R_.keceKoyu, sagCene.x - 1, ceneY, 2, ceneH);
      nokta(uc, R_.kece, sagCene.x - 1, ceneY + 1, 1, ceneH - 2);
    } else {
      // Pedler tepside bekliyor
      for (const px of [tepsi.x + 4, tepsi.x + 13]) {
        nokta(uc, R_.keceKoyu, px, tepsi.y + 3, 7, 6);
        nokta(uc, R_.kece, px, tepsi.y + 3, 7, 5);
      }
    }
    const renk = uyari === 'guvenli' ? R_.yesil : R_.kirmizi;
    const sekil = uyari === 'guvenli' ? TIK : UNLEM;
    for (const k of isaretKoseleri) {
      nokta(uc, R_.cerceve, k.x - 2, k.y - 2, 12, 12);
      nokta(uc, R_.etiket, k.x - 1, k.y - 1, 10, 10);
      for (const [x, y] of sekil) nokta(uc, renk, k.x + 1 + x, k.y + y);
    }
    u.refresh();
  }
  ustuCiz();

  // --- Kol: güç değiştikçe ---
  const kt = tuval(sahne, 'sabitle-kol', w, h);
  const kc = kt.context;
  sahne.add.image(alan.x, alan.y, 'sabitle-kol').setOrigin(0).setScale(PIKSEL).setDepth(2);
  const topuzYeri = (guc) => {
    const a = ((KOL_ACISI.ust + (KOL_ACISI.alt - KOL_ACISI.ust) * guc) * Math.PI) / 180;
    return { x: Math.round(mil.x + KOL_UZUNLUGU * Math.cos(a)), y: Math.round(mil.y + KOL_UZUNLUGU * Math.sin(a)) };
  };
  function kolCiz(guc) {
    kc.clearRect(0, 0, w, h);
    const t = topuzYeri(guc);
    const cizgi = pikselCizgisi(mil, t);
    for (const p of cizgi) nokta(kc, R_.cerceve, p.x - 1, p.y - 1, 3, 3);
    for (const p of cizgi) nokta(kc, R_.metal, p.x, p.y, 1, 2);
    for (const p of cizgi) nokta(kc, R_.metalAcik, p.x, p.y);
    blok(kc, mil.x - 2, mil.y - 2, 4, 4, METAL); // mil başı
    nokta(kc, R_.cerceve, t.x - 3, t.y - 3, 7, 7); // topuz
    nokta(kc, R_.topuz, t.x - 2, t.y - 2, 5, 5);
    nokta(kc, R_.topuzAcik, t.x - 2, t.y - 2, 2, 2);
    kt.refresh();
  }
  kolCiz(0);

  const bas = oyun(topuzYeri(0).x, topuzYeri(0).y);
  return {
    pedKutusu: { ...oyun(tepsi.x - 1, tepsi.y - 1), w: (tepsi.w + 2) * PIKSEL, h: (tepsi.h + 2) * PIKSEL },
    isaretler: isaretKoseleri.map((k) => {
      const p = oyun(k.x + 1 + 3, k.y + 4); // işaretin (3,4) pikselinin ortası
      return { x: p.x + PIKSEL / 2, y: p.y + PIKSEL / 2 };
    }),
    kol: { kutu: { x: bas.x - 28, y: bas.y - 28, w: 56, h: 56 }, ciz: kolCiz },
    pedleriGoster(var_) { pedler = var_; ustuCiz(); },
    ceneUyarisi(d) { uyari = d; ustuCiz(); },
    ustResim,
  };
}
