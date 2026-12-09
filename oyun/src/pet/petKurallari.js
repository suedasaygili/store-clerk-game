// Evcil hayvan kuralları (Sueda 2026-12-09): saf JS, Phaser içe aktarmaz (Vitest).
// Tasarım: docs/superpowers/specs/2026-12-09-evcil-hayvan-design.md · Plan: docs/superpowers/plans/2026-12-09-evcil-hayvan.md

/** Sahiplenilebilecek türler ve renkleri (tasarım, Claude'un önerisi). */
export const TURLER = {
  kedi: ['tekir', 'sarman', 'kara', 'beyaz', 'ucrenkli', 'smokin'],
  kopek: ['sari', 'kahvebeyaz', 'benekli', 'gri'],
  kurbaga: ['yesil', 'mavi', 'kristal', 'ates'],
};

/** Dükkânın kalıcı hayvan kaydı (anlık konum ve hâl sahnede tutulur). */
export const yeniPet = (tur = 'kedi', renk = 'tekir') => ({ tur, renk, oyalama: 0, teslimSayaci: 0, buluntu: 0 });

/** Yeni dalgaya taşınırken: oyalama hakkı yenilenir, buluntu ve teslim sayacı korunur. */
export const yeniDalgaPeti = (pet) => (pet ? { ...pet, oyalama: 0 } : undefined);
