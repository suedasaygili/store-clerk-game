// Listeden kalan eşyalar (2026-12-08): dört grupta, her grup kendi dosyasında (çakışma olmasın diye).
// Hikâyeye (dalgalara) dağıtılana kadar yalnız kısayolla (?ekran=…) açılır; MUSTERILER sırasına girmez.
import { ESYALAR as DIKIS } from './yeniEsyalar/dikis.js';
import { ESYALAR as METAL } from './yeniEsyalar/metal.js';
import { ESYALAR as RUN } from './yeniEsyalar/run.js';
import { ESYALAR as CAM } from './yeniEsyalar/cam.js';

export const YENI_ESYALAR = [...DIKIS, ...METAL, ...RUN, ...CAM];

/** { 'adres-anahtari': { esya, sahne } }: her eşyanın kendi kısayolları (düğme listesine girmez, yalnız adres). */
export const YENI_KISAYOLLAR = Object.fromEntries(
  YENI_ESYALAR.flatMap((esya) => Object.entries(esya.kisayollar ?? {}).map(([anahtar, sahne]) => [anahtar, { esya, sahne }])),
);
