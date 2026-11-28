// Sahibi: Mert Can (B: Ekranlar)
import { describe, expect, it } from "vitest";
import { whatsappLinki, whatsappMetni } from "../lib/paylas";
import { SAHTE_KAYA_SONUCU } from "../lib/ornekler";
import { METINLER } from "../lib/metinler";

describe("whatsappMetni", () => {
  const metin = whatsappMetni(SAHTE_KAYA_SONUCU, METINLER, {
    baslik: "Kaya’nın işlemleri",
    tamamlananlar: new Set(["MIRASCILIK"]),
  });

  it("başlık ve mirasçılarla başlar", () => {
    expect(metin.startsWith("📋 Kaya’nın işlemleri")).toBe(true);
    expect(metin).toContain("Mirasçılar: Fatma 1/2, Ayten 1/2");
  });

  it("kritik adımı yıldızla, süreli adımı kalan günle gösterir", () => {
    expect(metin).toContain("⭐ Vekaletname alın");
    expect(metin).toContain("⚠️ Reddi miras gerekiyor mu, karar verin – 83 gün kaldı");
  });

  it("tamamlanan adımı işaretler", () => {
    expect(metin).toContain("✅ Mirasçılık belgesi alın");
  });

  it("mirasçılar karmaşıksa noteri söyler", () => {
    const m = whatsappMetni(
      { ...SAHTE_KAYA_SONUCU, mirasciSonucu: { durum: "karmasik", neden: "x" } },
      METINLER,
      { baslik: "B", tamamlananlar: new Set() },
    );
    expect(m).toContain("Mirasçılar: noterde netleşecek");
  });
});

describe("whatsappLinki", () => {
  it("metni wa.me linkine kodlar", () => {
    expect(whatsappLinki("a b")).toBe("https://wa.me/?text=a%20b");
  });
});
