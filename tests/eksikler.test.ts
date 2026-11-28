// Sahibi: Mert Can (B: Ekranlar) — onay ekranında eksik alanların cevaplarını ağaca işleme
import { describe, expect, it } from "vitest";
import { bilinmeyenAlanlar, eksikleriUygula, sorulacakAlanlar, tumuCevaplandiMi } from "../lib/eksikler";
import { KAYA_CEVAPLAR } from "../lib/ornekler";

describe("sorulacakAlanlar", () => {
  it("bilinen alanları sırayla döndürür, bilinmeyenleri atlar", () => {
    expect(sorulacakAlanlar(["borclar", "xyz", "vefatTarihi", "es"])).toEqual(["vefatTarihi", "es", "borclar"]);
  });
});

describe("bilinmeyenAlanlar", () => {
  it("yapay zekânın hiç döndürmediği eş, anne, baba bilinmeyen sayılır", () => {
    expect(bilinmeyenAlanlar({ cocuklar: [], kardesler: [] }, [])).toEqual(expect.arrayContaining(["es", "anne", "baba"]));
  });

  it("döndürülen alanlar bilinmeyen sayılmaz", () => {
    const b = bilinmeyenAlanlar({ es: { var: true, hayatta: true }, anne: { hayatta: true }, baba: { hayatta: false }, cocuklar: [], kardesler: [{ id: "k1", hayatta: true, cocuklar: [] }] }, []);
    expect(b).toEqual([]);
  });

  it("hayatta çocuk varken boş kardeş listesi bilgi sayılmaz", () => {
    const b = bilinmeyenAlanlar({ es: { var: true, hayatta: true }, anne: { hayatta: true }, baba: { hayatta: true }, cocuklar: [{ id: "c1", hayatta: true, cocuklar: [] }], kardesler: [] }, []);
    expect(b).toEqual(["kardesler"]);
  });

  it("zaten sorulacak (eksik) alanları tekrar döndürmez", () => {
    expect(bilinmeyenAlanlar({ cocuklar: [], kardesler: [] }, ["es"])).not.toContain("es");
  });
});

describe("tumuCevaplandiMi", () => {
  it("her sorulan alan cevaplanınca true", () => {
    expect(tumuCevaplandiMi(["es", "borclar"], { es: "yok" })).toBe(false);
    expect(tumuCevaplandiMi(["es", "borclar"], { es: "yok", borc: "yok" })).toBe(true);
  });

  it("varlıklar için ev ve araç ikisi de cevaplanmalı", () => {
    expect(tumuCevaplandiMi(["varliklar"], { ev: true })).toBe(false);
    expect(tumuCevaplandiMi(["varliklar"], { ev: true, arac: false })).toBe(true);
  });
});

describe("eksikleriUygula", () => {
  it("orijinali değiştirmez", () => {
    const once = JSON.stringify(KAYA_CEVAPLAR);
    eksikleriUygula(KAYA_CEVAPLAR, { es: "hayatta", cocukSayisi: 2 });
    expect(JSON.stringify(KAYA_CEVAPLAR)).toBe(once);
  });

  it("kullanıcı çocuksa sayı kendisi dahil: ağaçtaki iki çocuk 'iki' denince aynı kalır", () => {
    const c0 = {
      ...KAYA_CEVAPLAR,
      kardesler: [],
      cocuklar: [
        { id: "c1", hayatta: true, cocuklar: [] },
        { id: "c2", hayatta: true, cocuklar: [] },
      ],
      takipEden: { kisiId: "c1", yakinlik: "cocuk" as const },
    };
    expect(eksikleriUygula(c0, { cocukSayisi: 2 }).cocuklar.map((k) => k.id)).toEqual(["c1", "c2"]);
    expect(eksikleriUygula(c0, { cocukSayisi: 3 }).cocuklar.map((k) => k.id)).toEqual(["c1", "c2", "c3"]);
    expect(eksikleriUygula(c0, { cocukSayisi: 1 }).cocuklar.map((k) => k.id)).toEqual(["c1"]);
  });

  it("torunsa kullanıcının ebeveyni korunur, sayı onun dışındakiler", () => {
    const c0 = {
      ...KAYA_CEVAPLAR,
      kardesler: [],
      cocuklar: [{ id: "c1", hayatta: false, cocuklar: [{ id: "c1-c1", hayatta: true, cocuklar: [] }] }],
      takipEden: { kisiId: "c1-c1", yakinlik: "torun" as const },
    };
    const c = eksikleriUygula(c0, { cocukSayisi: 1 });
    expect(c.cocuklar.map((k) => k.id)).toEqual(["c1", "c2"]);
    expect(c.cocuklar[0].hayatta).toBe(false);
  });

  it("eş: yok / hayatta / vefat", () => {
    expect(eksikleriUygula(KAYA_CEVAPLAR, { es: "yok" }).es).toEqual({ var: false, hayatta: false });
    expect(eksikleriUygula(KAYA_CEVAPLAR, { es: "hayatta" }).es).toEqual({ var: true, hayatta: true });
    expect(eksikleriUygula(KAYA_CEVAPLAR, { es: "vefat" }).es).toEqual({ var: true, hayatta: false });
  });

  it("anne ve baba", () => {
    const c = eksikleriUygula(KAYA_CEVAPLAR, { anne: false, baba: true });
    expect(c.anne.hayatta).toBe(false);
    expect(c.baba.hayatta).toBe(true);
  });

  it("çocuklar: kullanıcı ağaçta değilse sayı kadar hayatta çocuk olur", () => {
    const c = eksikleriUygula(KAYA_CEVAPLAR, { cocukSayisi: 2 });
    expect(c.cocuklar.map((k) => k.id)).toEqual(["c1", "c2"]);
    expect(c.cocuklar.every((k) => k.hayatta)).toBe(true);
  });

  it("kardeşler (yeğen): kullanıcının dalı korunur, sayı onun dışındakiler", () => {
    const c = eksikleriUygula(KAYA_CEVAPLAR, { kardesSayisi: 1 });
    expect(c.kardesler.map((k) => k.id)).toEqual(["k1", "k2"]);
    expect(c.kardesler[0].cocuklar[0].id).toBe("k1-c1");
    expect(c.takipEden.kisiId).toBe("k1-c1");
  });

  it("sıfır: korunan dal dışında kimse kalmaz", () => {
    const c = eksikleriUygula(KAYA_CEVAPLAR, { cocukSayisi: 0, kardesSayisi: 0 });
    expect(c.cocuklar).toHaveLength(0);
    expect(c.kardesler.map((k) => k.id)).toEqual(["k1"]);
  });

  it("borç: yok / var / bilinmiyor", () => {
    expect(eksikleriUygula(KAYA_CEVAPLAR, { borc: "yok" }).borclar).toEqual({
      konutKredisi: false, ihtiyacKredisi: false, krediKarti: false, bilinmiyor: false,
    });
    expect(eksikleriUygula(KAYA_CEVAPLAR, { borc: "var" }).borclar.ihtiyacKredisi).toBe(true);
    expect(eksikleriUygula(KAYA_CEVAPLAR, { borc: "bilinmiyor" }).borclar.bilinmiyor).toBe(true);
  });

  it("diğer alanlar doğrudan işlenir", () => {
    const c = eksikleriUygula(KAYA_CEVAPLAR, {
      vefatTarihi: "2026-11-21",
      calismaDurumu: "memur",
      vefatSekli: "trafik_kazasi",
      ev: false,
      arac: true,
      hisse: "hayir",
      bes: "evet",
      evdeKalanVar: false,
      gelemeyenMirasci: "yurt_disi",
      yetimAyligiCocuk: true,
    });
    expect(c.vefatTarihi).toBe("2026-11-21");
    expect(c.calismaDurumu).toBe("memur");
    expect(c.vefatSekli).toBe("trafik_kazasi");
    expect(c.varliklar).toEqual({ ev: false, arac: true, hisse: "hayir", bes: "evet" });
    expect(c.evdeKalanVar).toBe(false);
    expect(c.gelemeyenMirasci).toBe("yurt_disi");
    expect(c.yetimAyligiCocuk).toBe(true);
  });

  it("cevaplanmayan alanlara dokunmaz", () => {
    expect(eksikleriUygula(KAYA_CEVAPLAR, {})).toEqual(KAYA_CEVAPLAR);
  });
});
