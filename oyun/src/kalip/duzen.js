// Sağ panelin iç ölçüleri ve Geri/İleri düğmelerinin yerleri.
import { PANEL } from '../ayarlar.js';

const BOSLUK = 20;
const DUGME_YUKSEKLIK = 48; // dokunmatik için en az 44 px
const DUGME_ARASI = 10;

export const PANEL_IC = {
  x: PANEL.x + BOSLUK,
  y: PANEL.y + BOSLUK,
  w: PANEL.w - 2 * BOSLUK,
  h: PANEL.h - 2 * BOSLUK,
};

export function dugmeKutulari() {
  const w = (PANEL_IC.w - DUGME_ARASI) / 2;
  const y = PANEL_IC.y + PANEL_IC.h - DUGME_YUKSEKLIK;
  return {
    geri: { x: PANEL_IC.x, y, w, h: DUGME_YUKSEKLIK },
    ileri: { x: PANEL_IC.x + w + DUGME_ARASI, y, w, h: DUGME_YUKSEKLIK },
  };
}
