// Sahibi: Mahmut (A: Beyin) — adım filtreleri, son tarihler ve sıralama
import { describe, expect, it } from "vitest";
import { parseISO } from "date-fns";
import { ADIMLAR } from "../lib/adimlar";
import { DEMO_TARIHI } from "../lib/demo";
import { listeOlustur } from "../lib/listeOlustur";
import { EMEKLI, ESNAF, KAYA, KAYA_AYTEN_VEFAT, SENARYOLAR, UZAKTAKI } from "../lib/ornekler";
import { ADIM_KODLARI, type AdimKodu, type Cevaplar, type ListeSonucu } from "../lib/tipler";

const kodlar = (s: ListeSonucu) => s.adimlar.map((a) => a.kod);
const adim = (s: ListeSonucu, kod: AdimKodu) => s.adimlar.find((a) => a.kod === kod);
const asamada = (s: ListeSonucu, asama: string) => s.adimlar.filter((a) => a.asama === asama).map((a) => a.kod);

describe("demo tarihi", () => {
  it("29 Kasım 2026, yerel gece yarısı", () => {
    expect(DEMO_TARIHI.getFullYear()).toBe(2026);
    expect(DEMO_TARIHI.getMonth()).toBe(10);
    expect(DEMO_TARIHI.getDate()).toBe(29);
    expect(DEMO_TARIHI.getHours()).toBe(0);
  });
});

describe("adım kataloğu", () => {
  it("24 adımın tamamı, ADIM_KODLARI sırasıyla", () => {
    expect(ADIMLAR.map((a) => a.kod)).toEqual([...ADIM_KODLARI]);
  });

  it("yalnızca REDDI_MIRAS (3 ay) ve VERASET_BEYANNAMESI (4 ay) süreli", () => {
    expect(ADIMLAR.filter((a) => a.sure).map((a) => [a.kod, a.sure!.ay])).toEqual([
      ["REDDI_MIRAS", 3],
      ["VERASET_BEYANNAMESI", 4],
    ]);
  });
});

describe("örnek senaryolar (ornekler.ts beklentileri)", () => {
  it.each(SENARYOLAR.map((s) => [s.ad, s] as const))("%s", (_, s) => {
    const sonuc = listeOlustur(s.cevaplar, DEMO_TARIHI);
    const b = s.beklenen;
    if (b.mirascilar === "karmasik") expect(sonuc.mirasciSonucu.durum).toBe("karmasik");
    else expect(sonuc.mirasciSonucu).toEqual({ durum: "tamam", mirascilar: b.mirascilar });
    expect(sonuc.takipEdenMirasciMi).toBe(b.takipEdenMirasciMi);
    for (const kod of b.olmali) expect(kodlar(sonuc), `${kod} çıkmalı`).toContain(kod);
    for (const kod of b.olmamali) expect(kodlar(sonuc), `${kod} çıkmamalı`).not.toContain(kod);
    for (const kod of b.kritik ?? []) expect(adim(sonuc, kod)?.kritik, `${kod} kritik olmalı`).toBe(true);
    for (const [kod, gun] of Object.entries(b.kalanGun ?? {})) {
      expect(adim(sonuc, kod as AdimKodu)?.kalanGun, `${kod} kalan gün`).toBe(gun);
    }
  });
});

describe("1. Emekli baba", () => {
  const s = listeOlustur(EMEKLI.cevaplar, DEMO_TARIHI);
  it("DUL_AYLIGI ve ABONELIK_DEVIR çıkar, VEKALET çıkmaz", () => {
    expect(kodlar(s)).toEqual(expect.arrayContaining(["DUL_AYLIGI", "ABONELIK_DEVIR"]));
    expect(kodlar(s)).not.toContain("VEKALET");
    expect(s.takipEdenMirasciMi).toBe(true);
  });
});

describe("2. Esnaf baba (vefat 2026-11-10)", () => {
  const s = listeOlustur(ESNAF.cevaplar, DEMO_TARIHI);
  it("REDDI_MIRAS kritik, ilk_3_ay'da en üstte, 73 gün", () => {
    const r = adim(s, "REDDI_MIRAS")!;
    expect(r.kritik).toBe(true);
    expect(r.kalanGun).toBe(73);
    expect(r.sonTarih).toBe("2027-02-10");
    expect(asamada(s, "ilk_3_ay")[0]).toBe("REDDI_MIRAS");
  });

  it("HAYAT_SIGORTASI ve DUL_AYLIGI çıkar; VEKALET ve ISVEREN_ISCI çıkmaz", () => {
    expect(kodlar(s)).toEqual(expect.arrayContaining(["HAYAT_SIGORTASI", "DUL_AYLIGI"]));
    expect(kodlar(s)).not.toContain("VEKALET");
    expect(kodlar(s)).not.toContain("ISVEREN_ISCI");
  });
});

describe("3. Uzaktaki kardeş", () => {
  it("VEKALET ilk adım ve kritik", () => {
    const s = listeOlustur(UZAKTAKI.cevaplar, DEMO_TARIHI);
    expect(s.adimlar[0]).toMatchObject({ kod: "VEKALET", kritik: true, asama: "ilk_hafta" });
  });
});

describe("4. Kaya Dayı (vefat 2026-11-20)", () => {
  const s = listeOlustur(KAYA.cevaplar, DEMO_TARIHI);

  it("anne 1/2, Ayten 1/2; Cem mirasçı değil", () => {
    expect(s.mirasciSonucu).toEqual({ durum: "tamam", mirascilar: KAYA.beklenen.mirascilar });
    expect(s.takipEdenMirasciMi).toBe(false);
  });

  it("çıkması ve çıkmaması gereken adımlar", () => {
    const olmali: AdimKodu[] = ["VEKALET", "ISVEREN_ISCI", "YATIRIM_SORGU", "ANNE_BABA_AYLIGI",
      "ABONELIK_DEVIR", "ARACI_KURUM", "TAPU", "ARAC"];
    expect(kodlar(s)).toEqual(expect.arrayContaining(olmali));
    for (const kod of ["DUL_AYLIGI", "ABONELIK_KAPAT", "ISVEREN_MEMUR"] as AdimKodu[]) {
      expect(kodlar(s)).not.toContain(kod);
    }
  });

  it("REDDI_MIRAS 83 gün, VERASET_BEYANNAMESI 111 gün", () => {
    expect(adim(s, "REDDI_MIRAS")).toMatchObject({ kalanGun: 83, sonTarih: "2027-02-20", kritik: false });
    expect(adim(s, "VERASET_BEYANNAMESI")).toMatchObject({ kalanGun: 111, sonTarih: "2027-03-20" });
  });

  it("ekranların sahte listesiyle aynı adımlar, aynı sırada", () => {
    // SAHTE_KAYA_SONUCU elle yazılmıştı; ISVEREN_ISCI orada ilk_hafta içinde farklı yerde.
    expect(kodlar(s)).toEqual([
      "VEKALET", "MIRASCILIK", "RISK", "BANKA_SORGU", "YATIRIM_SORGU", "ISVEREN_ISCI",
      "REDDI_MIRAS", "CENAZE_ODENEGI", "ANNE_BABA_AYLIGI", "BES", "ABONELIK_DEVIR", "HAT_DIJITAL",
      "VERASET_BEYANNAMESI",
      "ILISIK_KESME", "BANKA_PARA", "ARACI_KURUM", "TAPU", "ARAC",
    ]);
  });
});

describe("5. Kaya Dayı, Ayten vefat etmiş", () => {
  it("Fatma 1/2, Cem 1/2, takip eden mirasçı; VEKALET yine çıkar (Fatma gelemiyor)", () => {
    const s = listeOlustur(KAYA_AYTEN_VEFAT.cevaplar, DEMO_TARIHI);
    expect(s.mirasciSonucu).toEqual({
      durum: "tamam",
      mirascilar: [
        { kisiId: "anne", ad: "Fatma", pay: { pay: 1, payda: 2 } },
        { kisiId: "k1-c1", ad: "Cem", pay: { pay: 1, payda: 2 } },
      ],
    });
    expect(s.takipEdenMirasciMi).toBe(true);
    expect(adim(s, "VEKALET")?.kritik).toBe(true);
  });
});

describe("takipEdenMirasciMi: yalnızca kisiId ile", () => {
  it("adı bir mirasçıyla aynı olsa da kisiId eşleşmezse mirasçı değil", () => {
    const c: Cevaplar = { ...KAYA.cevaplar, takipEden: { kisiId: null, yakinlik: "diger", ad: "Ayten" } };
    expect(listeOlustur(c, DEMO_TARIHI).takipEdenMirasciMi).toBe(false);
  });

  it("karmaşık sonuçta false ve VEKALET çıkar", () => {
    const c: Cevaplar = {
      ...KAYA.cevaplar,
      anne: { hayatta: false },
      kardesler: [],
      takipEden: { kisiId: "anne", yakinlik: "diger" },
    };
    const s = listeOlustur(c, DEMO_TARIHI);
    expect(s.mirasciSonucu.durum).toBe("karmasik");
    expect(s.takipEdenMirasciMi).toBe(false);
    expect(kodlar(s)).toContain("VEKALET");
  });
});

describe("kurallar", () => {
  const temel = EMEKLI.cevaplar;
  const cikar = (c: Cevaplar, kod: AdimKodu) => kodlar(listeOlustur(c, DEMO_TARIHI)).includes(kod);

  it("KAZA_AVUKAT iş/trafik kazasında çıkar ve kritiktir", () => {
    for (const vefatSekli of ["is_kazasi", "trafik_kazasi"] as const) {
      const s = listeOlustur({ ...temel, vefatSekli }, DEMO_TARIHI);
      expect(adim(s, "KAZA_AVUKAT")?.kritik).toBe(true);
    }
    expect(cikar(temel, "KAZA_AVUKAT")).toBe(false);
  });

  it("çalışmıyorsa SGK hakları çıkmaz", () => {
    const c: Cevaplar = { ...temel, calismaDurumu: "calismiyor", yetimAyligiCocuk: true };
    for (const kod of ["CENAZE_ODENEGI", "DUL_AYLIGI", "YETIM_AYLIGI"] as AdimKodu[]) expect(cikar(c, kod)).toBe(false);
    expect(cikar({ ...temel, yetimAyligiCocuk: true }, "YETIM_AYLIGI")).toBe(true);
  });

  it("ISVEREN_MEMUR yalnızca memurda", () => {
    expect(cikar({ ...temel, calismaDurumu: "memur" }, "ISVEREN_MEMUR")).toBe(true);
    expect(cikar(temel, "ISVEREN_MEMUR")).toBe(false);
  });

  it("hisse 'bilinmiyor' ise YATIRIM_SORGU çıkar ama ARACI_KURUM çıkmaz", () => {
    const c: Cevaplar = { ...temel, varliklar: { ...temel.varliklar, hisse: "bilinmiyor" } };
    expect(cikar(c, "YATIRIM_SORGU")).toBe(true);
    expect(cikar(c, "ARACI_KURUM")).toBe(false);
  });

  it("evde kalan yoksa ABONELIK_KAPAT, varsa ABONELIK_DEVIR", () => {
    expect(cikar({ ...temel, evdeKalanVar: false }, "ABONELIK_KAPAT")).toBe(true);
    expect(cikar({ ...temel, evdeKalanVar: false }, "ABONELIK_DEVIR")).toBe(false);
  });

  it("borç yoksa REDDI_MIRAS çıkar ama kritik değildir", () => {
    expect(adim(listeOlustur(temel, DEMO_TARIHI), "REDDI_MIRAS")?.kritik).toBe(false);
  });

  it("yalnızca konut kredisi borcu varsa REDDI_MIRAS kritiktir", () => {
  const c: Cevaplar = { ...temel, borclar: { ...temel.borclar, konutKredisi: true } };
  expect(adim(listeOlustur(c, DEMO_TARIHI), "REDDI_MIRAS")?.kritik).toBe(true);
});
});

describe("sıralama", () => {
  const herSeyCikan: Cevaplar = {
    ...KAYA.cevaplar,
    vefatSekli: "trafik_kazasi",
    borclar: { konutKredisi: true, ihtiyacKredisi: true, krediKarti: true, bilinmiyor: true },
  };

  it("aşamalar ilk_hafta → ilk_3_ay → ilk_4_ay → sonra", () => {
    const sira = { ilk_hafta: 0, ilk_3_ay: 1, ilk_4_ay: 2, sonra: 3 };
    const asamalar = listeOlustur(herSeyCikan, DEMO_TARIHI).adimlar.map((a) => sira[a.asama]);
    expect(asamalar).toEqual([...asamalar].sort((a, b) => a - b));
  });

  it("aynı aşamada kritikler önce", () => {
    expect(asamada(listeOlustur(herSeyCikan, DEMO_TARIHI), "ilk_hafta").slice(0, 2)).toEqual(["VEKALET", "KAZA_AVUKAT"]);
  });

  it("sonra aşamasında ILISIK_KESME banka/aracı kurum/tapu/araçtan önce", () => {
    expect(asamada(listeOlustur(herSeyCikan, DEMO_TARIHI), "sonra")).toEqual([
      "ILISIK_KESME", "BANKA_PARA", "ARACI_KURUM", "TAPU", "ARAC",
    ]);
  });

  it.each(["", "bilinmiyor", "2026-13-45"])("vefat tarihi bozuksa (%j) çökmez, son tarih null kalır", (vefatTarihi) => {
    const s = listeOlustur({ ...KAYA.cevaplar, vefatTarihi }, DEMO_TARIHI);
    expect(adim(s, "REDDI_MIRAS")).toMatchObject({ sonTarih: null, kalanGun: null });
    expect(adim(s, "VERASET_BEYANNAMESI")).toMatchObject({ sonTarih: null, kalanGun: null });
    expect(kodlar(s)).toHaveLength(18); // adımlar yine çıkar
  });

  it("vefat tarihi ay sonundaysa addMonths ayın son gününe yuvarlar", () => {
    const s = listeOlustur({ ...KAYA.cevaplar, vefatTarihi: "2026-11-30" }, parseISO("2026-11-30"));
    expect(adim(s, "REDDI_MIRAS")?.sonTarih).toBe("2027-02-28");
    expect(adim(s, "VERASET_BEYANNAMESI")?.sonTarih).toBe("2027-03-30");
  });
});
