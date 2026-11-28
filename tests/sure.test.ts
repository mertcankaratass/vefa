// Sahibi: Mert Can (B: Ekranlar) — kalan gün metni
import { describe, expect, it } from "vitest";
import { kalanGunMetni } from "../lib/sure";

describe("kalanGunMetni", () => {
  it("ileri tarih: kaç gün kaldığını söyler", () => {
    expect(kalanGunMetni(83)).toBe("83 gün kaldı");
    expect(kalanGunMetni(1)).toBe("1 gün kaldı");
  });

  it("bugün son gün", () => {
    expect(kalanGunMetni(0)).toBe("Son gün bugün");
  });

  it("süre geçmişse eksi gün yazmaz, avukata yönlendirir", () => {
    expect(kalanGunMetni(-5)).toBe("Süre geçti, bir avukata danışın");
  });
});
