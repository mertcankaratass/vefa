// Sahibi: Mert Can (B: Ekranlar)
// Onay ekranındaki "Anladığım kadarıyla" satırları.

import type { Cevaplar } from "./tipler";

const CALISMA: Record<Cevaplar["calismaDurumu"], string> = {
  isci: "İşçi olarak çalışıyordu",
  memur: "Memur olarak çalışıyordu",
  esnaf: "Kendi işi vardı (esnaf)",
  emekli: "Emekliydi",
  calismiyor: "Çalışmıyordu",
};

export function ozetSatirlari(c: Cevaplar): string[] {
  const s: string[] = [];

  s.push(!c.es.var ? "Eşi yok" : c.es.hayatta ? "Eşi hayatta" : "Eşi vefat etmiş");
  s.push(c.cocuklar.length === 0 ? "Çocuğu yok" : `${c.cocuklar.length} çocuğu var`);
  s.push(c.anne.hayatta ? "Annesi hayatta" : "Annesi vefat etmiş");
  s.push(c.baba.hayatta ? "Babası hayatta" : "Babası vefat etmiş");
  s.push(c.kardesler.length === 0 ? "Kardeşi yok" : `${c.kardesler.length} kardeşi var`);
  s.push(CALISMA[c.calismaDurumu]);

  if (c.vefatSekli === "is_kazasi") s.push("Vefat iş kazası sonucu oldu");
  if (c.vefatSekli === "trafik_kazasi") s.push("Vefat trafik kazası sonucu oldu");

  const varlik = [
    c.varliklar.ev && "ev",
    c.varliklar.arac && "araç",
    c.varliklar.hisse === "evet" && "hisse senedi",
    c.varliklar.bes === "evet" && "BES",
  ].filter(Boolean);
  s.push(varlik.length ? `Varlıklar: ${varlik.join(", ")}` : "Bilinen ev, araç ya da yatırım yok");

  const borc = [
    c.borclar.konutKredisi && "konut kredisi",
    c.borclar.ihtiyacKredisi && "ihtiyaç/işletme kredisi",
    c.borclar.krediKarti && "kredi kartı",
    c.borclar.bilinmiyor && "bilinmeyen borç olabilir",
  ].filter(Boolean);
  s.push(borc.length ? `Borçlar: ${borc.join(", ")}` : "Bilinen borç yok");

  s.push(c.evdeKalanVar ? "Evde yaşamaya devam eden biri var" : "Evde kalan kimse yok");
  if (c.gelemeyenMirasci === "yurt_disi") s.push("Mirasçılardan biri yurt dışında");
  if (c.gelemeyenMirasci === "yurt_ici") s.push("Mirasçılardan biri işlemlere gelemeyebilir");
  return s;
}
