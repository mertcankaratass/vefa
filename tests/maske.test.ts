// Sahibi: Akif (C: Yapay zekâ + içerik)
import { describe, expect, it } from "vitest";
import { geriCevir, geriCevirDerin, maskele, metniTemizle } from "../lib/maske";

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

describe("kişisel numaralar", () => {
  it.each([
    ["TC kimlik numarası 12345678901.", "TC kimlik numarası [TC_NO]."],
    ["IBAN: TR12 3456 7890 1234 5678 9012 34", "IBAN: [IBAN]"],
    ["IBAN TR123456789012345678901234 olan hesap", "IBAN [IBAN] olan hesap"],
    ["Telefonu 0532 123 45 67, ara.", "Telefonu [TELEFON], ara."],
    ["+90 532 123 45 67", "[TELEFON]"],
    ["05321234567", "[TELEFON]"],
    ["Mail: ayse.kaya@ornek.com yazdı.", "Mail: [E_POSTA] yazdı."],
  ])("%s", (girdi, beklenen) => {
    const { yeni, harita } = maskele(girdi);
    expect(yeni).toBe(beklenen);
    expect(harita.size).toBe(0); // geri çevrilmez
  });

  it.each(["20.11.2026'da vefat etti.", "22 yıldır çalışıyordu.", "Daire 2.500.000 TL değerinde.", "Saat 14:30'da."])(
    "tarih, yıl ve tutarlara dokunmaz: %s",
    (metin) => {
      expect(maskele(metin).yeni).toBe(metin);
    },
  );
});

describe("metniTemizle", () => {
  it("bozuk Türkçe karakterleri düzeltir (komut satırından gelen istek)", () => {
    expect(metniTemizle("Belediyede iÅŸÃ§iydi, dÃ¼kkanÄ± yoktu.")).toBe("Belediyede işçiydi, dükkanı yoktu.");
  });

  it("ayrışık Unicode'u (NFD) birleştirir ve görünmez karakterleri siler", () => {
    const nfd = "işçi​"; // "işçi" iki parçalı + sıfır genişlikli boşluk
    expect(metniTemizle(nfd)).toBe("işçi");
  });

  it("temiz metne dokunmaz", () => {
    expect(metniTemizle("Annem Almanya'da.")).toBe("Annem Almanya'da.");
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

  it.each([
    "Listenizde KİŞİ_1 ve KİŞİ_2 1/2'şer görünüyor.", // canlı testte görülen
    "Listenizde [KİŞİ_1] ve [KİŞİ_2] 1/2'şer görünüyor.",
    "Listenizde KISI_1 ve Kişi_2 1/2'şer görünüyor.",
    "Listenizde [KİŞİ 1] ve [ KİŞİ_2 ] 1/2'şer görünüyor.",
  ])("model yer tutucuyu farklı yazsa da geri çevrilir: %s", (cevap) => {
    const harita = new Map([["[KİŞİ_1]", "Fatma"], ["[KİŞİ_2]", "Ayten"]]);
    expect(geriCevir(cevap, harita)).toBe("Listenizde Fatma ve Ayten 1/2'şer görünüyor.");
  });

  it("'kişi' kelimesi ve bilinmeyen numara bozulmaz", () => {
    const harita = new Map([["[KİŞİ_1]", "Fatma"]]);
    expect(geriCevir("Bu kişi KİŞİ_7 değil, kişiye özel.", harita)).toBe("Bu kişi KİŞİ_7 değil, kişiye özel.");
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
