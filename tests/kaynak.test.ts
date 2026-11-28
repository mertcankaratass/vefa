// Sahibi: Mert Can (B: Ekranlar)
import { describe, expect, it } from "vitest";
import { kaynakCoz, kurumAdi } from "../lib/kaynak";

describe("kaynak", () => {
  it("bilinen kaynağı kabul eder", () => {
    expect(kaynakCoz("belediye")).toBe("belediye");
    expect(kaynakCoz("banka")).toBe("banka");
  });

  it("bilinmeyen ya da boş kaynağı reddeder", () => {
    expect(kaynakCoz("xyz")).toBeNull();
    expect(kaynakCoz(null)).toBeNull();
    expect(kaynakCoz("")).toBeNull();
  });

  it("kurum adını verir, gerçek kurum adı kullanmaz", () => {
    expect(kurumAdi("belediye")).toBe("Örnek Belediye");
    expect(kurumAdi(null)).toBeNull();
  });
});
