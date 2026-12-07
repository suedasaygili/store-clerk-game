// Dükkân süsleri (sikke harcama, 2. adım; Sueda 2026-12-07): sikkeyle alınır, dükkânda sabit yerinde görünür.
export const SUSLER = [
  { id: 'saksi', ad: 'Saksı bitkisi', fiyat: 20 },
  { id: 'samdan', ad: 'Mum şamdanı', fiyat: 40 },
  { id: 'flama', ad: 'Yıldız bayrakları', fiyat: 60 },
];

export const susBul = (id) => SUSLER.find((s) => s.id === id);
