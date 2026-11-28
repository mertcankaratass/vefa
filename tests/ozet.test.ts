// Sahibi: Mert Can (B: Ekranlar) — onay ekranındaki "Anladığım kadarıyla" satırları
import { describe, expect, it } from "vitest";
import { ozetSatirlari } from "../lib/ozet";
import { ESNAF, KAYA_CEVAPLAR } from "../lib/ornekler";

describe("ozetSatirlari", () => {
  it("Kaya Dayı", () => {
    const s = ozetSatirlari(KAYA_CEVAPLAR);
    expect(s).toContain("Eşi yok");
    expect(s).toContain("Çocuğu yok");
    expect(s).toContain("Annesi hayatta");
    expect(s).toContain("Babası vefat etmiş");
    expect(s).toContain("1 kardeşi var");
    expect(s).toContain("İşçi olarak çalışıyordu");
    expect(s).toContain("Varlıklar: ev, araç, hisse senedi");
    expect(s).toContain("Evde yaşamaya devam eden biri var");
  });

  it("eksik (henüz cevaplanmamış) alanların satırlarını göstermez", () => {
    const s = ozetSatirlari(KAYA_CEVAPLAR, new Set(["es", "anne", "calismaDurumu", "borclar"]));
    expect(s.some((x) => x.startsWith("Eş"))).toBe(false);
    expect(s.some((x) => x.startsWith("Annesi"))).toBe(false);
    expect(s).not.toContain("İşçi olarak çalışıyordu");
    expect(s.some((x) => x.includes("borç") || x.startsWith("Borçlar"))).toBe(false);
    expect(s).toContain("Babası vefat etmiş");
  });

  it("Esnaf baba: eşi hayatta, borç bilgisi", () => {
    const s = ozetSatirlari(ESNAF.cevaplar);
    expect(s).toContain("Eşi hayatta");
    expect(s).toContain("1 çocuğu var");
    expect(s).toContain("Borçlar: ihtiyaç/işletme kredisi, kredi kartı, bilinmeyen borç olabilir");
  });
});
