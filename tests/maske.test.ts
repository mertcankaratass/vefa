// Sahibi: Akif (C: Yapay zekâ + içerik)
import { describe, expect, it } from "vitest";
import { geriCevir, geriCevirDerin, maskele } from "../lib/maske";

describe("maskele", () => {
  it("'Ad Hanım' ve 'Ad Bey' kalıbını [KİŞİ_n] yapar", () => {
    const { yeni, harita } = maskele("Ayten Hanım evde, Mehmet Bey dükkânda.");
    expect(yeni).toBe("[KİŞİ_1] evde, [KİŞİ_2] dükkânda.");
    expect(harita.get("[KİŞİ_1]")).toBe("Ayten Hanım");
    expect(harita.get("[KİŞİ_2]")).toBe("Mehmet Bey");
  });

  it.each(["Çiğdem Hanım", "Ömer Bey", "Şükrü Bey", "İsmail Bey", "Ümit Bey"])(
    "Türkçe harfle başlayan ismi maskeler: %s",
    (isim) => {
      const { yeni, harita } = maskele(`Dün ${isim} aradı.`);
      expect(yeni).toBe("Dün [KİŞİ_1] aradı.");
      expect(harita.get("[KİŞİ_1]")).toBe(isim);
    },
  );

  it.each([
    "Dayım 20 Kasım'da vefat etti.",
    "Kardeşi Almanya'da yaşıyor.",
    "Babam Bağ-Kur'luydu.",
    "Annem SGK emeklisi.",
    "Annem, Dayım ve Anneannem evdeydi.",
    "Dayım Beyoğlu'nda otururdu.",
    "Komşumuz Ali Beyaz'la konuştuk.",
  ])("isim olmayan ifadeyi değiştirmez: %s", (metin) => {
    const { yeni, harita } = maskele(metin);
    expect(yeni).toBe(metin);
    expect(harita.size).toBe(0);
  });

  it("aynı isim her geçtiğinde aynı yer tutucuyu alır", () => {
    const { yeni, harita } = maskele("Ayten Hanım geldi. Ayten Hanım'ın oğlu Cem. Fatma Hanım da burada.");
    expect(yeni).toBe("[KİŞİ_1] geldi. [KİŞİ_1]'ın oğlu Cem. [KİŞİ_2] da burada.");
    expect(harita.size).toBe(2);
  });

  it("kesme işaretsiz ekleri de yakalar, eki korur", () => {
    expect(maskele("Mehmet Beyin borcu vardı.").yeni).toBe("[KİŞİ_1]in borcu vardı.");
    expect(maskele("Ayten Hanıma söyledim.").yeni).toBe("[KİŞİ_1]a söyledim.");
    expect(maskele("Kaya Beyden kalan daire.").yeni).toBe("[KİŞİ_1]den kalan daire.");
  });

  it("unvansız ismi maskelemez (bilinen sınır)", () => {
    expect(maskele("Ayten'le konuştum.").yeni).toBe("Ayten'le konuştum.");
  });

  it("Kaya Dayı hikâyesinde akrabalık ve tarih bilgisini korur", () => {
    const hikaye =
      "Dayım geçen hafta kalp krizinden vefat etti. Anneannem Fatma Hanım ile kendi dairesinde " +
      "yaşıyordu. Belediyede işçiydi. Arabası ve hisseleri vardı. Dedem yıllar önce vefat etti. " +
      "Annem onun tek kardeşi.";
    const { yeni, harita } = maskele(hikaye);
    expect(yeni).toContain("Anneannem [KİŞİ_1] ile");
    expect(yeni).toContain("Dayım geçen hafta");
    expect(yeni).toContain("Annem onun tek kardeşi.");
    expect([...harita.values()]).toEqual(["Fatma Hanım"]);
  });

  it("mevcut haritayla numaralandırmaya devam eder, bilinen ismi yeniden kullanır", () => {
    const harita = new Map([["[KİŞİ_1]", "Fatma Hanım"]]);
    const { yeni } = maskele("Fatma Hanım ile Ayten Hanım konuştu.", harita);
    expect(yeni).toBe("[KİŞİ_1] ile [KİŞİ_2] konuştu.");
    expect(harita.get("[KİŞİ_2]")).toBe("Ayten Hanım");
  });

  it("isim yoksa boş harita döner ve metin aynı kalır", () => {
    expect(maskele("")).toEqual({ yeni: "", harita: new Map() });
  });
});

describe("geriCevir", () => {
  it("maskelenmiş metni aslına döndürür", () => {
    const asil = "Ayten Hanım ve Ömer Bey notere gidecek. Ayten Hanım'ın kimliği lazım.";
    const { yeni, harita } = maskele(asil);
    expect(geriCevir(yeni, harita)).toBe(asil);
  });

  it("modelin cevabındaki yer tutucuları çevirir, bilinmeyeni olduğu gibi bırakır", () => {
    const { harita } = maskele("Fatma Hanım evde.");
    expect(geriCevir("Listenizde [KİŞİ_1] 1/2 görünüyor. [KİŞİ_9] yok.", harita)).toBe(
      "Listenizde Fatma Hanım 1/2 görünüyor. [KİŞİ_9] yok.",
    );
  });

  it("geriCevirDerin JSON içindeki bütün metinleri çevirir, asıl nesneyi değiştirmez", () => {
    const { harita } = maskele("Ayten Hanım, Fatma Hanım");
    const json = {
      anne: { hayatta: true, ad: "[KİŞİ_2]" },
      kardesler: [{ id: "k1", ad: "[KİŞİ_1]", hayatta: true, cocuklar: [] }],
      not: null,
    };
    const sonuc = geriCevirDerin(json, harita);
    expect(sonuc.anne.ad).toBe("Fatma Hanım");
    expect(sonuc.kardesler[0].ad).toBe("Ayten Hanım");
    expect(sonuc.kardesler[0].hayatta).toBe(true);
    expect(sonuc.not).toBeNull();
    expect(json.anne.ad).toBe("[KİŞİ_2]");
  });
});
