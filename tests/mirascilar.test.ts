// Sahibi: Mahmut (A: Beyin) — mirasçı ve pay kuralları
import { describe, expect, it } from "vitest";
import { carp, ebob, k, mirascilariBul, sadelestir, topla, zumreDagit } from "../lib/mirascilar";
import { EMEKLI, ESNAF, KAYA, KAYA_AYTEN_VEFAT, KAYA_CEVAPLAR, SENARYOLAR, UZAKTAKI } from "../lib/ornekler";
import type { Cevaplar, Kesir, Kisi, Mirasci, MirasciSonucu } from "../lib/tipler";

const kisi = (id: string, hayatta = true, cocuklar: Kisi[] = [], ad?: string): Kisi => ({ id, ad, hayatta, cocuklar });

function mirascilar(s: MirasciSonucu): Mirasci[] {
  if (s.durum !== "tamam") throw new Error(`Beklenen "tamam", gelen "${s.durum}"`);
  return s.mirascilar;
}

function toplam(liste: Mirasci[]): Kesir {
  return liste.reduce((t, m) => topla(t, m.pay), k(0, 1));
}

// Kaya Dayı'yı temel alıp 2. sıra senaryoları kurmak için
const ikinciSira = (ek: Partial<Cevaplar>): Cevaplar => ({ ...KAYA_CEVAPLAR, ...ek });

describe("kesir aritmetiği", () => {
  it("ebob", () => {
    expect(ebob(6, 16)).toBe(2);
    expect(ebob(16, 6)).toBe(2);
    expect(ebob(7, 13)).toBe(1);
    expect(ebob(0, 5)).toBe(5);
  });

  it("sadeleştirir: 6/16 → 3/8, 2/4 → 1/2, 4/4 → 1/1", () => {
    expect(sadelestir({ pay: 6, payda: 16 })).toEqual({ pay: 3, payda: 8 });
    expect(sadelestir({ pay: 2, payda: 4 })).toEqual({ pay: 1, payda: 2 });
    expect(sadelestir({ pay: 4, payda: 4 })).toEqual({ pay: 1, payda: 1 });
  });

  it("toplar ve sadeleştirir", () => {
    expect(topla(k(1, 4), k(1, 4))).toEqual({ pay: 1, payda: 2 });
    expect(topla(k(1, 4), k(3, 8))).toEqual({ pay: 5, payda: 8 });
    expect(topla(k(1, 2), k(1, 2))).toEqual({ pay: 1, payda: 1 });
  });

  it("çarpar ve sadeleştirir", () => {
    expect(carp(k(3, 4), k(1, 2))).toEqual({ pay: 3, payda: 8 });
    expect(carp(k(2, 3), k(3, 4))).toEqual({ pay: 1, payda: 2 });
  });
});

describe("zumreDagit", () => {
  it("hayatta olanlara eşit pay verir", () => {
    expect(zumreDagit([kisi("a"), kisi("b"), kisi("c")]).map((m) => m.pay)).toEqual([k(1, 3), k(1, 3), k(1, 3)]);
  });

  it("vefat edenin payını çocuklarına böler", () => {
    const sonuc = zumreDagit([kisi("a"), kisi("b", false, [kisi("b-1"), kisi("b-2")])]);
    expect(sonuc).toEqual([
      { kisiId: "a", ad: "Mirasçı", pay: k(1, 2) },
      { kisiId: "b-1", ad: "Mirasçı", pay: k(1, 4) },
      { kisiId: "b-2", ad: "Mirasçı", pay: k(1, 4) },
    ]);
  });

  it("ölü dalı (vefat etmiş, hayatta altsoyu yok) bölmeden önce eler", () => {
    const sonuc = zumreDagit([kisi("a"), kisi("b", false), kisi("c", false, [kisi("c-1", false)])]);
    expect(sonuc).toEqual([{ kisiId: "a", ad: "Mirasçı", pay: k(1, 1) }]);
  });

  it("herkes vefat etmiş ve altsoy yoksa boş döner", () => {
    expect(zumreDagit([kisi("a", false), kisi("b", false, [kisi("b-1", false)])])).toEqual([]);
  });

  it("adı olmayana kuşağa göre yedek ad verir", () => {
    const sonuc = zumreDagit([kisi("c1", true, [], "Ayşe"), kisi("c2", false, [kisi("c2-t1")])], k(1, 1), ["Çocuk", "Torun"]);
    expect(sonuc.map((m) => m.ad)).toEqual(["Ayşe", "Torun"]);
  });
});

describe("1. sıra: altsoy", () => {
  it("Emekli baba: eş 1/4, iki çocuk 3/8'er", () => {
    expect(mirascilar(mirascilariBul(EMEKLI.cevaplar))).toEqual(EMEKLI.beklenen.mirascilar);
    expect(mirascilar(mirascilariBul(EMEKLI.cevaplar))).toEqual([
      { kisiId: "es", ad: "Gülsüm", pay: { pay: 1, payda: 4 } },
      { kisiId: "c1", ad: "Ayşe", pay: { pay: 3, payda: 8 } },
      { kisiId: "c2", ad: "Murat", pay: { pay: 3, payda: 8 } },
    ]);
  });

  it("Esnaf baba: eş 1/4, oğul 3/4", () => {
    expect(mirascilar(mirascilariBul(ESNAF.cevaplar))).toEqual([
      { kisiId: "es", ad: "Selma", pay: { pay: 1, payda: 4 } },
      { kisiId: "c1", ad: "Emre", pay: { pay: 3, payda: 4 } },
    ]);
  });

  it("Uzaktaki kardeş: mirasçılar emekli babayla aynı", () => {
    expect(mirascilar(mirascilariBul(UZAKTAKI.cevaplar))).toEqual(UZAKTAKI.beklenen.mirascilar);
  });

  it("eş yoksa altsoy hepsini alır", () => {
    const c: Cevaplar = { ...EMEKLI.cevaplar, es: { var: false, hayatta: false } };
    expect(mirascilar(mirascilariBul(c)).map((m) => [m.kisiId, m.pay])).toEqual([
      ["c1", k(1, 2)],
      ["c2", k(1, 2)],
    ]);
  });

  it("eş vefat etmişse (var: true, hayatta: false) pay almaz", () => {
    const c: Cevaplar = { ...EMEKLI.cevaplar, es: { var: true, hayatta: false } };
    expect(mirascilar(mirascilariBul(c)).some((m) => m.kisiId === "es")).toBe(false);
  });

  it("vefat etmiş çocuğun payı torunlara geçer", () => {
    const c: Cevaplar = {
      ...EMEKLI.cevaplar,
      cocuklar: [kisi("c1", true, [], "Ayşe"), kisi("c2", false, [kisi("c2-t1"), kisi("c2-t2")], "Murat")],
    };
    expect(mirascilar(mirascilariBul(c))).toEqual([
      { kisiId: "es", ad: "Gülsüm", pay: k(1, 4) },
      { kisiId: "c1", ad: "Ayşe", pay: k(3, 8) },
      { kisiId: "c2-t1", ad: "Torun", pay: k(3, 16) },
      { kisiId: "c2-t2", ad: "Torun", pay: k(3, 16) },
    ]);
  });

  it("ölü dal (vefat etmiş, çocuğu olmayan çocuk) diğer çocuğun payını eksiltmez", () => {
    const c: Cevaplar = { ...EMEKLI.cevaplar, cocuklar: [kisi("c1", true, [], "Ayşe"), kisi("c2", false)] };
    expect(mirascilar(mirascilariBul(c))).toEqual([
      { kisiId: "es", ad: "Gülsüm", pay: k(1, 4) },
      { kisiId: "c1", ad: "Ayşe", pay: k(3, 4) },
    ]);
  });

  it("tüm çocuklar ölü dalsa 2. sıraya geçilir", () => {
    const c: Cevaplar = { ...KAYA_CEVAPLAR, cocuklar: [kisi("c1", false)] };
    expect(mirascilar(mirascilariBul(c))).toEqual(KAYA.beklenen.mirascilar);
  });
});

describe("2. sıra: anne-baba tarafı", () => {
  it("Kaya Dayı: anne Fatma 1/2, kardeş Ayten 1/2, Cem mirasçı değil", () => {
    const liste = mirascilar(mirascilariBul(KAYA.cevaplar));
    expect(liste).toEqual(KAYA.beklenen.mirascilar);
    expect(liste.some((m) => m.kisiId === "k1-c1")).toBe(false);
  });

  it("Kaya Dayı, Ayten vefat etmiş: Fatma 1/2, Cem 1/2", () => {
    expect(mirascilar(mirascilariBul(KAYA_AYTEN_VEFAT.cevaplar))).toEqual([
      { kisiId: "anne", ad: "Fatma", pay: { pay: 1, payda: 2 } },
      { kisiId: "k1-c1", ad: "Cem", pay: { pay: 1, payda: 2 } },
    ]);
  });

  it("anne ve baba hayatta: 1/2'şer, kardeşler pay almaz", () => {
    const c = ikinciSira({ anne: { hayatta: true }, baba: { hayatta: true } });
    expect(mirascilar(mirascilariBul(c))).toEqual([
      { kisiId: "anne", ad: "Anne", pay: k(1, 2) },
      { kisiId: "baba", ad: "Baba", pay: k(1, 2) },
    ]);
  });

  it("anne ve baba vefat etmiş: iki taraftan gelen kardeş payları birleşir", () => {
    const c = ikinciSira({
      anne: { hayatta: false },
      baba: { hayatta: false },
      kardesler: [kisi("k1", true, [], "Ayten"), kisi("k2", false, [kisi("k2-c1"), kisi("k2-c2")])],
    });
    expect(mirascilar(mirascilariBul(c))).toEqual([
      { kisiId: "k1", ad: "Ayten", pay: k(1, 2) },
      { kisiId: "k2-c1", ad: "Yeğen", pay: k(1, 4) },
      { kisiId: "k2-c2", ad: "Yeğen", pay: k(1, 4) },
    ]);
  });

  it("bir tarafta kimse yoksa tamamı diğer tarafa geçer", () => {
    const c = ikinciSira({ anne: { hayatta: true, ad: "Fatma" }, baba: { hayatta: false }, kardesler: [] });
    expect(mirascilar(mirascilariBul(c))).toEqual([{ kisiId: "anne", ad: "Fatma", pay: k(1, 1) }]);
  });

  it("ölü dal kardeş diğer kardeşin payını eksiltmez", () => {
    const c = ikinciSira({ kardesler: [kisi("k1", true, [], "Ayten"), kisi("k2", false, [kisi("k2-c1", false)])] });
    expect(mirascilar(mirascilariBul(c))).toEqual(KAYA.beklenen.mirascilar);
  });

  it("eş hayattaysa eş 1/2, anne-baba tarafı 1/2", () => {
    const c = ikinciSira({ es: { var: true, hayatta: true, ad: "Zeynep" } });
    expect(mirascilar(mirascilariBul(c))).toEqual([
      { kisiId: "es", ad: "Zeynep", pay: k(1, 2) },
      { kisiId: "anne", ad: "Fatma", pay: k(1, 4) },
      { kisiId: "k1", ad: "Ayten", pay: k(1, 4) },
    ]);
  });

  it("altsoy ve anne-baba tarafı boşsa karmaşık", () => {
    const c = ikinciSira({ anne: { hayatta: false }, baba: { hayatta: false }, kardesler: [kisi("k1", false)] });
    expect(mirascilariBul(c)).toEqual({ durum: "karmasik", neden: "Noter netleştirecek" });
  });

  it("eş hayatta olsa da 2. sıra boşsa karmaşık (3. zümre kapsam dışı)", () => {
    const c = ikinciSira({
      es: { var: true, hayatta: true },
      anne: { hayatta: false },
      baba: { hayatta: false },
      kardesler: [],
    });
    expect(mirascilariBul(c).durum).toBe("karmasik");
  });
});

describe("pay toplamı her zaman 1/1", () => {
  it.each(SENARYOLAR.map((s) => [s.ad, s] as const))("%s", (_, s) => {
    const sonuc = mirascilariBul(s.cevaplar);
    if (sonuc.durum === "tamam") expect(toplam(sonuc.mirascilar)).toEqual(k(1, 1));
  });

  // Tohumlu sözde rastgele ağaçlar: her "tamam" sonucunda toplam 1/1, kisiId'ler tekil.
  it("rastgele 500 aile ağacında", () => {
    let tohum = 42;
    const rastgele = () => ((tohum = (tohum * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
    const agac = (onEk: string, derinlik: number): Kisi[] =>
      Array.from({ length: Math.floor(rastgele() * 4) }, (_, i) => {
        const id = `${onEk}${i + 1}`;
        return kisi(id, rastgele() < 0.6, derinlik > 0 ? agac(`${id}-`, derinlik - 1) : []);
      });

    let tamam = 0;
    for (let i = 0; i < 500; i++) {
      const c: Cevaplar = {
        ...KAYA_CEVAPLAR,
        es: { var: true, hayatta: rastgele() < 0.5 },
        anne: { hayatta: rastgele() < 0.4 },
        baba: { hayatta: rastgele() < 0.4 },
        cocuklar: rastgele() < 0.5 ? agac("c", 2) : [],
        kardesler: agac("k", 2),
      };
      const sonuc = mirascilariBul(c);
      if (sonuc.durum !== "tamam") continue;
      tamam++;
      expect(toplam(sonuc.mirascilar)).toEqual(k(1, 1));
      expect(new Set(sonuc.mirascilar.map((m) => m.kisiId)).size).toBe(sonuc.mirascilar.length);
      expect(sonuc.mirascilar.every((m) => m.pay.pay > 0)).toBe(true);
    }
    expect(tamam).toBeGreaterThan(300);
  });
});
