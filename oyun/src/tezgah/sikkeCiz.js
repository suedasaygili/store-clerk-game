// Altın sikke resmi (Sueda, 2026-12-07): kodla piksel piksel çizilir. Phaser içe aktarmaz (Vitest'te sınanır).

export const SIKKE_RENKLERI = { kenar: '#7a4a12', koyu: '#c98a1e', altin: '#f2c143', parilti: '#fff1a8' };

// K kenar, D koyu (alt-sağ gölge ve ortadaki çizgi), A altın, P parıltı, . boş
const DESEN = [
  '...KKKKK...',
  '..KAAAAAK..',
  '.KAPPAAAAK.',
  'KAPAAAAAADK',
  'KAPAADAAADK',
  'KAAAADAAADK',
  'KAAAADAAADK',
  'KAAAAAAAADK',
  '.KAAAAAADK.',
  '..KDDDDDK..',
  '...KKKKK...',
];
const HARF = { K: 'kenar', D: 'koyu', A: 'altin', P: 'parilti' };

export const SIKKE = { boy: DESEN.length, olcek: 3, testPikseli: { x: 3, y: 5 } };

/** boy × boy ızgara: her hücre renk (hex) ya da null. */
export const sikkePikselleri = () => DESEN.map((s) => [...s].map((h) => (HARF[h] ? SIKKE_RENKLERI[HARF[h]] : null)));

/** Sahneye bir kez sikke dokusu ekler (yoksa) ve anahtarını döner. */
export function sikkeDokusu(scene, anahtar = 'altin-sikke') {
  if (scene.textures.exists(anahtar)) return anahtar;
  const t = scene.textures.createCanvas(anahtar, SIKKE.boy, SIKKE.boy);
  sikkePikselleri().forEach((satir, y) => satir.forEach((r, x) => {
    if (!r) return;
    t.context.fillStyle = r;
    t.context.fillRect(x, y, 1, 1);
  }));
  t.refresh();
  return anahtar;
}

/** (x, y) sol üst köşeye sikke resmi koyar; resim ve test pikselinin ekrandaki yeri döner. */
export function sikkeKoy(scene, x, y, derinlik = 6) {
  const resim = scene.add.image(x, y, sikkeDokusu(scene)).setOrigin(0).setScale(SIKKE.olcek).setDepth(derinlik);
  const nokta = { x: x + (SIKKE.testPikseli.x + 0.5) * SIKKE.olcek, y: y + (SIKKE.testPikseli.y + 0.5) * SIKKE.olcek };
  return { resim, nokta, boy: SIKKE.boy * SIKKE.olcek };
}
