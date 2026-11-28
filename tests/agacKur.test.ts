// Sahibi: Mert Can (B: Ekranlar) — soru akışının cevaplarından aile ağacı kurma
import { describe, expect, it } from "vitest";
import { BOS_FORM, formdanCevaplar, isimleriUygula, kisiListesi, oncedenVefatEtti, type FormCevaplari } from "../lib/agacKur";
import { mirascilariBul } from "../lib/mirascilar";
import { KAYA_AYTEN_VEFAT, KAYA_CEVAPLAR } from "../lib/ornekler";

const kayaFormu: FormCevaplari = {
  ...BOS_FORM,
  vefatTarihi: "2026-11-20",
  yakinlik: "yegen",
  es: "yok",
  cocukSayisi: 0,
  anneHayatta: true,
  babaHayatta: false,
  kardesSayisi: 0,
  ebeveynHayatta: true,
  calismaDurumu: "isci",
  varliklar: { ev: true, arac: true, hisse: "evet", bes: "bilinmiyor" },
  evdeKalanVar: true,
};

describe("formdanCevaplar", () => {
  it("yeğen: kullanıcı, hayattaki ebeveyninin (vefat edenin kardeşi) çocuğu olarak yerleşir", () => {
    const c = formdanCevaplar(kayaFormu);
    expect(c.kardesler).toHaveLength(1);
    expect(c.kardesler[0].hayatta).toBe(true);
    expect(c.kardesler[0].cocuklar.map((k) => k.id)).toContain(c.takipEden.kisiId);
    expect(c.takipEden.yakinlik).toBe("yegen");
  });

  it("yeğen: ebeveyn vefat etmişse o kardeş hayatta değil ama kullanıcı yine onun çocuğu", () => {
    const c = formdanCevaplar({ ...kayaFormu, ebeveynHayatta: false });
    const ebeveyn = c.kardesler.find((k) => k.cocuklar.some((x) => x.id === c.takipEden.kisiId));
    expect(ebeveyn?.hayatta).toBe(false);
  });

  it("yeğen: diğer kardeşler de eklenir", () => {
    const c = formdanCevaplar({ ...kayaFormu, kardesSayisi: 2 });
    expect(c.kardesler).toHaveLength(3);
  });

  it("çocuk: kullanıcı çocuklardan biridir ve çocuk sayısı korunur", () => {
    const c = formdanCevaplar({ ...kayaFormu, yakinlik: "cocuk", cocukSayisi: 2 });
    expect(c.cocuklar).toHaveLength(2);
    expect(c.cocuklar.map((k) => k.id)).toContain(c.takipEden.kisiId);
  });

  it("torun: kullanıcı, vefat edenin bir çocuğunun çocuğudur", () => {
    const c = formdanCevaplar({ ...kayaFormu, yakinlik: "torun", cocukSayisi: 1, ebeveynHayatta: false });
    expect(c.cocuklar).toHaveLength(2);
    const ebeveyn = c.cocuklar.find((k) => k.cocuklar.some((x) => x.id === c.takipEden.kisiId));
    expect(ebeveyn?.hayatta).toBe(false);
  });

  it("kardeş: kullanıcı kardeşlerden biridir", () => {
    const c = formdanCevaplar({ ...kayaFormu, yakinlik: "kardes", kardesSayisi: 2 });
    expect(c.kardesler).toHaveLength(2);
    expect(c.kardesler.map((k) => k.id)).toContain(c.takipEden.kisiId);
  });

  it("eş: takip eden 'es' olur ve eş hayattadır", () => {
    const c = formdanCevaplar({ ...kayaFormu, yakinlik: "es", es: "hayatta" });
    expect(c.takipEden.kisiId).toBe("es");
    expect(c.es).toEqual({ var: true, hayatta: true });
  });

  it("diğer: kullanıcı ağaçta değildir", () => {
    const c = formdanCevaplar({ ...kayaFormu, yakinlik: "diger" });
    expect(c.takipEden.kisiId).toBeNull();
  });

  it("eşi vefat etmişse: var ama hayatta değil", () => {
    const c = formdanCevaplar({ ...kayaFormu, es: "vefat" });
    expect(c.es).toEqual({ var: true, hayatta: false });
  });

  it("diğer alanlar olduğu gibi aktarılır", () => {
    const c = formdanCevaplar(kayaFormu);
    expect(c.vefatTarihi).toBe("2026-11-20");
    expect(c.calismaDurumu).toBe("isci");
    expect(c.anne.hayatta).toBe(true);
    expect(c.baba.hayatta).toBe(false);
  });
});

describe("kisiListesi ve isimleriUygula", () => {
  it("Kaya Dayı: vefat eden, annesi, kardeşi ve kullanıcı için isim sorulur; vefat etmiş baba için sorulmaz", () => {
    const c = formdanCevaplar(kayaFormu);
    const etiketler = kisiListesi(c).map((k) => k.etiket);
    expect(etiketler).toContain("Vefat eden");
    expect(etiketler).toContain("Annesi");
    expect(etiketler).toContain("Kardeşi");
    expect(etiketler).toContain("Kardeşinin çocuğu (siz)");
    expect(etiketler).not.toContain("Babası");
  });

  it("girilen isimler ağaca ve takip edene işlenir", () => {
    const c = formdanCevaplar(kayaFormu);
    const liste = kisiListesi(c);
    const id = (etiket: string) => liste.find((k) => k.etiket === etiket)!.kisiId;
    const sonuc = isimleriUygula(c, {
      [id("Vefat eden")]: "Kaya",
      [id("Annesi")]: "Fatma",
      [id("Kardeşi")]: "Ayten",
      [id("Kardeşinin çocuğu (siz)")]: "Cem",
    });
    expect(sonuc.vefatEdenAdi).toBe("Kaya");
    expect(sonuc.anne.ad).toBe("Fatma");
    expect(sonuc.kardesler[0].ad).toBe("Ayten");
    expect(sonuc.kardesler[0].cocuklar[0].ad).toBe("Cem");
    expect(sonuc.takipEden.ad).toBe("Cem");
  });

  it("boş bırakılan isim dokunulmaz", () => {
    const c = formdanCevaplar(kayaFormu);
    const sonuc = isimleriUygula(c, { anne: "  " });
    expect(sonuc.anne.ad).toBeUndefined();
  });
});

describe("oncedenVefatEtti", () => {
  it("Kaya: Ayten işaretlenince sonuç Ayten'in önceden vefat ettiği senaryoyla aynı (Cem 1/2)", () => {
    const yeni = oncedenVefatEtti(KAYA_CEVAPLAR, "k1");
    expect(mirascilariBul(yeni)).toEqual(mirascilariBul(KAYA_AYTEN_VEFAT.cevaplar));
    expect(KAYA_CEVAPLAR.kardesler[0].hayatta).toBe(true); // orijinal değişmez
  });

  it("anne, baba ve eş de işaretlenebilir", () => {
    expect(oncedenVefatEtti(KAYA_CEVAPLAR, "anne").anne.hayatta).toBe(false);
    const esli = { ...KAYA_CEVAPLAR, es: { var: true, hayatta: true } };
    expect(oncedenVefatEtti(esli, "es").es).toEqual({ var: true, hayatta: false });
  });

  it("bilinmeyen kişi için cevaplar aynen kalır", () => {
    expect(oncedenVefatEtti(KAYA_CEVAPLAR, "yok")).toEqual(KAYA_CEVAPLAR);
  });
});
