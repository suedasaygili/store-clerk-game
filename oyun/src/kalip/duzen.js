// Sağ panelin iç ölçüleri, Geri/İleri düğmelerinin ve sağ üstteki Tezgâh düğmesinin yerleri.
import { PANEL } from '../ayarlar.js';

const BOSLUK = 20;
const DUGME_YUKSEKLIK = 48; // dokunmatik için en az 44 px
const DUGME_ARASI = 10;
const TEZGAH_GENISLIK = 124; // Oturum 34: 150 → 124, solunda ses düğmesine yer açıldı (Orin kutusu daralmasın)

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
    // Adım çubuğunun sağında: her istasyondan tek tıkla tezgâha dönüş (Sueda)
    tezgah: { x: PANEL_IC.x + PANEL_IC.w - TEZGAH_GENISLIK, y: 10, w: TEZGAH_GENISLIK, h: 44 },
  };
}

// Ses düğmesi (Oturum 34): her ekranda üst çubukta, ⌂ Tezgâh'ın solunda (Tezgâh'ta Arka oda'nın sağında).
export const SES_DUGMESI = { x: PANEL_IC.x + PANEL_IC.w - TEZGAH_GENISLIK - 8 - 44, y: 10, w: 44, h: 44 };
