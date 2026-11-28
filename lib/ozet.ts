// Sahibi: Mert Can (B: Ekranlar)
// Onay ekranındaki "Anladığım kadarıyla" satırları.
// gizle: henüz cevaplanmamış eksik alanlar (lib/eksikler.ts). Onların varsayılan değeri
// gerçekmiş gibi gösterilmez; ekranda ayrıca sorulur.

import type { Cevaplar } from "./tipler";

const CALISMA: Record<Cevaplar["calismaDurumu"], string> = {
  isci: "İşçi olarak çalışıyordu",
  memur: "Memur olarak çalışıyordu",
  esnaf: "Kendi işi vardı (esnaf)",
  emekli: "Emekliydi",
  calismiyor: "Çalışmıyordu",
};

export function ozetSatirlari(c: Cevaplar, gizle: ReadonlySet<string> = new Set()): string[] {
  const s: string[] = [];
  const goster = (alan: string, satir: string) => {
    if (!gizle.has(alan)) s.push(satir);
  };

  goster("es", !c.es.var ? "Eşi yok" : c.es.hayatta ? "Eşi hayatta" : "Eşi vefat etmiş");
  goster("cocuklar", c.cocuklar.length === 0 ? "Çocuğu yok" : `${c.cocuklar.length} çocuğu var`);
  goster("anne", c.anne.hayatta ? "Annesi hayatta" : "Annesi vefat etmiş");
  goster("baba", c.baba.hayatta ? "Babası hayatta" : "Babası vefat etmiş");
  goster("kardesler", c.kardesler.length === 0 ? "Kardeşi yok" : `${c.kardesler.length} kardeşi var`);
  goster("calismaDurumu", CALISMA[c.calismaDurumu]);

  if (!gizle.has("vefatSekli")) {
    if (c.vefatSekli === "is_kazasi") s.push("Vefat iş kazası sonucu oldu");
    if (c.vefatSekli === "trafik_kazasi") s.push("Vefat trafik kazası sonucu oldu");
  }

  const varlik = [
    c.varliklar.ev && "ev",
    c.varliklar.arac && "araç",
    c.varliklar.hisse === "evet" && "hisse senedi",
    c.varliklar.bes === "evet" && "BES",
  ].filter(Boolean);
  goster("varliklar", varlik.length ? `Varlıklar: ${varlik.join(", ")}` : "Bilinen ev, araç ya da yatırım yok");

  const borc = [
    c.borclar.konutKredisi && "konut kredisi",
    c.borclar.ihtiyacKredisi && "ihtiyaç/işletme kredisi",
    c.borclar.krediKarti && "kredi kartı",
    c.borclar.bilinmiyor && "bilinmeyen borç olabilir",
  ].filter(Boolean);
  goster("borclar", borc.length ? `Borçlar: ${borc.join(", ")}` : "Bilinen borç yok");

  goster("evdeKalanVar", c.evdeKalanVar ? "Evde yaşamaya devam eden biri var" : "Evde kalan kimse yok");
  if (!gizle.has("gelemeyenMirasci")) {
    if (c.gelemeyenMirasci === "yurt_disi") s.push("Mirasçılardan biri yurt dışında");
    if (c.gelemeyenMirasci === "yurt_ici") s.push("Mirasçılardan biri işlemlere gelemeyebilir");
  }
  return s;
}
