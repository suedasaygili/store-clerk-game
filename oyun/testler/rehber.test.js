// İlk gün rehberi (Sueda 2026-12-11): Orin ilk gün yanında durur, ilk tamiri birlikte yaptırır.
// Tasarım: docs/superpowers/specs/2026-12-11-ilk-gun-rehberi-design.md
import { test, expect } from 'vitest';
import { rehberAcikMi, rehberAdimi, rehberSahneSozu, rehberiKapat, REHBER_ESYASI, REHBER_SAHNE_SOZLERI } from '../src/rehber/rehberKurallari.js';
import { baslangicDurumu, yeniDukkan, yeniHikaye, penceredenAl, raftanSec, teslimEt, hazirla } from '../src/tezgah/dukkan.js';
import { gelenGuncelle } from '../src/durum/oyunDurumu.js';
import { hazirDurum, ekranEsyasi, EKRANLAR } from '../src/durum/hazirDurumlar.js';

const sabit = () => 0.3;
const yeni = () => baslangicDurumu(); // gerçek yeni oyun
const bak = (d, bakis) => ({ ...d, bakis });

test('yeni oyun rehberle başlar; ilk müşteri Orin ve kristal küre', () => {
  const d = yeni();
  expect(rehberAcikMi(d)).toBe(true);
  expect(d.dukkan.pencere[0]).toBe(REHBER_ESYASI);
  expect(d.dukkan.musteriler[REHBER_ESYASI].ozel).toBe('yasli-orin');
});

test('rehbersiz durumlar: elle kurulan dükkân, kısayol, dalga 3', () => {
  expect(rehberAcikMi(baslangicDurumu(yeniDukkan(sabit, 0, yeniHikaye())))).toBe(false);
  expect(rehberAcikMi(hazirDurum('incele', ekranEsyasi('incele')))).toBe(false);
  expect(rehberAdimi(baslangicDurumu(yeniDukkan(sabit, 0, yeniHikaye())))).toBe(null);
});

test('küre pencerede: pencerede küreyi, tezgâhta bakış düğmesini gösterir', () => {
  const d = yeni();
  expect(rehberAdimi(bak(d, 'pencere')).hedef).toBe('pencereEsya');
  expect(rehberAdimi(bak(d, 'tezgah')).hedef).toBe('bakisDugmesi');
});

test('küre rafta: raftaki küreyi gösterir', () => {
  const d = penceredenAl(yeni());
  expect(rehberAdimi(bak(d, 'pencere')).hedef).toBe(`raf:${REHBER_ESYASI}`);
  expect(rehberAdimi(bak(d, 'tezgah')).hedef).toBe('bakisDugmesi');
});

test('küre tepside: tezgâhta İncele aletini, pencerede bakış düğmesini gösterir', () => {
  const d = raftanSec(penceredenAl(yeni()), REHBER_ESYASI).durum;
  expect(rehberAdimi(bak(d, 'tezgah')).hedef).toBe('alet:Incele');
  expect(rehberAdimi(bak(d, 'pencere')).hedef).toBe('bakisDugmesi');
});

test('yarıda bırakılan iş: kaldığı aleti gösterir', () => {
  const d = gelenGuncelle(raftanSec(penceredenAl(yeni()), REHBER_ESYASI).durum, { basladi: true, sonSahne: 'Onar', enIleri: 'Onar' });
  const a = rehberAdimi(bak(d, 'tezgah'));
  expect(a.hedef).toBe('alet:Onar');
  expect(a.soz).not.toBe(rehberAdimi(bak(raftanSec(penceredenAl(yeni()), REHBER_ESYASI).durum, 'tezgah')).soz);
});

test('küre hazır: hazır tepsisi; elde: pencere', () => {
  const d = bak(hazirla(raftanSec(penceredenAl(yeni()), REHBER_ESYASI).durum), 'tezgah');
  expect(rehberAdimi(d).hedef).toBe('hazir');
  expect(rehberAdimi(bak(d, 'pencere')).hedef).toBe('bakisDugmesi');
  expect(rehberAdimi(d, { eldeki: true }).hedef).toBe('bakisDugmesi');
  expect(rehberAdimi(bak(d, 'pencere'), { eldeki: true }).hedef).toBe('pencere');
});

test('ceza yok: başka eşya tepsideyse çerçeve yok, Orin yalnız hatırlatır', () => {
  let d = penceredenAl(penceredenAl(yeni()));
  const baska = d.dukkan.raf.find((id) => id !== REHBER_ESYASI);
  d = raftanSec(d, baska).durum;
  const a = rehberAdimi(bak(d, 'tezgah'));
  expect(a.hedef).toBe(null);
  expect(a.soz).toMatch(/kür/i);
});

test('Orin\'in küresi teslim edilince rehber kapanır; başka eşyanın teslimi kapatmaz', () => {
  let d = penceredenAl(penceredenAl(yeni()));
  const baska = d.dukkan.raf.find((id) => id !== REHBER_ESYASI);
  const b = teslimEt(hazirla(raftanSec(d, baska).durum), sabit, 0);
  expect(rehberAcikMi(b)).toBe(true);
  const k = teslimEt(hazirla(raftanSec(b, REHBER_ESYASI).durum), sabit, 0);
  expect(rehberAcikMi(k)).toBe(false);
});

test('Rehberi geç: kapatır, başka hiçbir şeyi değiştirmez', () => {
  const d = penceredenAl(yeni());
  const k = rehberiKapat(d);
  expect(rehberAcikMi(k)).toBe(false);
  expect(k.dukkan.raf).toEqual(d.dukkan.raf);
  expect('rehber' in k.dukkan).toBe(false);
});

test('alet ekranı sözü: küre akışındaki her alette var, rehber kapalıyken ve başka eşyada yok', () => {
  const d = gelenGuncelle(raftanSec(penceredenAl(yeni()), REHBER_ESYASI).durum, { basladi: true });
  for (const s of ['Incele', 'Sabitle', 'Onar', 'Parlat', 'Ayak']) expect(rehberSahneSozu(d, s), s).toBeTruthy();
  expect(rehberSahneSozu(rehberiKapat(d), 'Incele')).toBe(null);
  let b = penceredenAl(penceredenAl(yeni()));
  b = raftanSec(b, b.dukkan.raf.find((id) => id !== REHBER_ESYASI)).durum;
  expect(rehberSahneSozu(b, 'Incele')).toBe(null);
});

test('sözler yazım rehberine uyar: kısa, en çok bir ünlem, üç nokta yok, "(al)" yok', () => {
  const d = yeni();
  const sozler = [...Object.values(REHBER_SAHNE_SOZLERI)];
  for (const bakis of ['pencere', 'tezgah']) sozler.push(rehberAdimi(bak(d, bakis)).soz);
  for (const s of sozler) {
    expect(s.length, s).toBeLessThanOrEqual(80);
    expect((s.match(/!/g) ?? []).length, s).toBeLessThanOrEqual(1);
    expect(s, s).not.toMatch(/…|\(al\)|kader|yıldızlar/i);
  }
});

test('kısayol ?ekran=rehber: Tezgâh, rehber açık; ?ekran=rehber-hazir: küre hazır tepsisinde', () => {
  expect(EKRANLAR.rehber).toBe('Tezgah');
  expect(EKRANLAR['rehber-hazir']).toBe('Tezgah');
  const d = hazirDurum('rehber', ekranEsyasi('rehber'));
  expect(rehberAcikMi(d)).toBe(true);
  expect(d.esya).toBe(null);
  const h = hazirDurum('rehber-hazir', ekranEsyasi('rehber-hazir'));
  expect(rehberAcikMi(h)).toBe(true);
  expect(h.gelen.hazir).toBe(true);
  expect(h.esya.id).toBe(REHBER_ESYASI);
});
