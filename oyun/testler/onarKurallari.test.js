import { describe, test, expect } from 'vitest';
import { catlakParcalari, PARCA_ARALIGI, ONARILACAKLAR } from '../src/aletler/onar/onarKurallari.js';
import { catlakCizgileri } from '../src/aletler/incele/catlakSekli.js';
import { buyumusKusurlar } from '../src/aletler/sabitle/sabitleKurallari.js';
import { kusurKonumu } from '../src/mekanik/dondurme.js';
import { KRISTAL_KURE } from '../src/veri/esyalar.js';

const KURE = KRISTAL_KURE.kure;
const kusur = (id) => KRISTAL_KURE.kusurlar.find((k) => k.id === id);
const BUYUK = kusur('buyuk-catlak');
const uzaklik = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

describe('catlakParcalari', () => {
  test('onarılacaklar büyük çatlak ve dal çatlak', () => {
    expect(ONARILACAKLAR).toEqual(['buyuk-catlak', 'dal-catlak']);
  });

  test('büyük çatlak en az 7 parçaya bölünür, ilki kusurun kendi yeri', () => {
    const p = catlakParcalari(BUYUK, KURE);
    expect(p.length).toBeGreaterThanOrEqual(7);
    expect(p[0]).toEqual({ boylam: BUYUK.boylam, enlem: BUYUK.enlem });
  });

  test('her parça, kendinden önceki bir parçaya en çok PARCA_ARALIGI + 1 px uzakta (tam öndeyken)', () => {
    const aci = -BUYUK.boylam;
    const ekran = catlakParcalari(BUYUK, KURE).map((p) => kusurKonumu(p, aci, KURE));
    for (let i = 1; i < ekran.length; i++) {
      const enYakin = Math.min(...ekran.slice(0, i).map((q) => uzaklik(q, ekran[i])));
      expect(enYakin).toBeLessThanOrEqual(PARCA_ARALIGI + 1);
    }
  });

  test('çatlağın her kolunun ucu bir parçadır', () => {
    const aci = 30;
    const ekran = catlakParcalari(BUYUK, KURE).map((p) => kusurKonumu(p, aci, KURE));
    for (const [, uc] of catlakCizgileri(BUYUK, aci, KURE)) {
      expect(Math.min(...ekran.map((q) => uzaklik(q, uc)))).toBeLessThan(0.5);
    }
  });

  test('büyümüş çatlak daha çok parça verir', () => {
    const buyumus = buyumusKusurlar(KRISTAL_KURE.kusurlar, ['catlak-buyudu', 'catlak-buyudu']).find((k) => k.id === 'buyuk-catlak');
    expect(catlakParcalari(buyumus, KURE).length).toBeGreaterThan(catlakParcalari(BUYUK, KURE).length);
  });

  test('ayaktaki (boylamsız) kusurun parçası yok', () => {
    expect(catlakParcalari(kusur('kilcal-catlak'), KURE)).toEqual([]);
  });
});
