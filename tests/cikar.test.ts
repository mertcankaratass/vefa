// Sahibi: Akif (C: Yapay zekâ + içerik)
// /api/cikar: modelin ara formatı → Cevaplar. Model çağrılmaz; sahte model cevaplarıyla test edilir.
import { describe, expect, it } from "vitest";
import {
  calismaDurumunuDuzelt,
  cevaplaraDonustur,
  cocukSayisiniDuzelt,
  ebeveyniDuzelt,
  evdeKalaniDuzelt,
  gelemeyeniDuzelt,
  hikayedenCikar,
  modelCiktisiniDogrula,
  sozlugeCevir,
  tasinmaziDuzelt,
  CIKAR_TALIMATI,
} from "../app/api/cikar/cikar";
import { BOS_FORM, formdanCevaplar } from "../lib/agacKur";
import { listeOlustur } from "../lib/listeOlustur";
import { KAYA, KAYA_HIKAYE } from "../lib/ornekler";
import type { Cevaplar, CikarCevap } from "../lib/tipler";
import { LlmHatasi } from "../lib/llm";

// Modelin döndürebileceği ham JSON (varsayılan: her şey bilinmiyor)
function ham(ek: Record<string, unknown>): Record<string, unknown> {
  return {
    es: "bilinmiyor",
    cocukSayisi: "bilinmiyor",
    kisiler: [],
    okuyanVeyaKucukCocuk: "bilinmiyor",
    calisma: "bilinmiyor",
    vefatSekli: "bilinmiyor",
    ev: "bilinmiyor",
    arac: "bilinmiyor",
    hisse: "bilinmiyor",
    bes: "bilinmiyor",
    borc: { durum: "bilinmiyor", konutKredisi: false, ihtiyacKredisi: false, krediKarti: false },
    evdeKalanVar: "bilinmiyor",
    gelemeyenMirasci: "bilinmiyor",
    vefatTarihi: "bilinmiyor",
    ...ek,
  };
}

function donustur(ek: Record<string, unknown>) {
  const m = modelCiktisiniDogrula(ham(ek));
  if (!m) throw new Error("doğrulama başarısız");
  const s = cevaplaraDonustur(m);
  if ("hata" in s) throw new Error(s.hata);
  return s;
}

// Kaya Dayı hikâyesinden beklenen model çıktısı (akrabalar kullanıcının gözünden)
const KAYA_MODEL = {
  vefatEden: "dayim",
  es: "yok",
  cocukSayisi: 0,
  kisiler: [
    { kim: "anneannem", hayatta: true, sayi: 1 },
    { kim: "dedem", hayatta: false, sayi: 1 },
    { kim: "annem", hayatta: true, sayi: 1 },
  ],
  okuyanVeyaKucukCocuk: false,
  calisma: "isci",
  vefatSekli: "hastalik",
  ev: true,
  arac: true,
  hisse: "evet",
  bes: "bilinmiyor",
  evdeKalanVar: true,
  gelemeyenMirasci: "yurt_ici",
};

// Ekranın yaptığı gibi: varsayılanlarla birleştir, onay ekranında kullanıcı tarihi ve borcu girer.
function onaylanmis(c: Partial<Cevaplar>, ek: Partial<Cevaplar> = {}): Cevaplar {
  return {
    ...formdanCevaplar(BOS_FORM),
    ...c,
    vefatTarihi: "2026-11-20",
    borclar: { konutKredisi: false, ihtiyacKredisi: false, krediKarti: false, bilinmiyor: false },
    ...ek,
  } as Cevaplar;
}

const DEMO = new Date(2026, 10, 29);

describe("Kaya Dayı", () => {
  it("akrabalığı kod kurar: anneanne → anne, dede → baba, annem → kardeş, kullanıcı k1-c1", () => {
    const { cevaplar, eksikAlanlar } = donustur(KAYA_MODEL);
    expect(cevaplar.es).toEqual({ var: false, hayatta: false });
    expect(cevaplar.anne).toEqual({ hayatta: true });
    expect(cevaplar.baba).toEqual({ hayatta: false });
    expect(cevaplar.cocuklar).toEqual([]);
    expect(cevaplar.kardesler).toEqual([
      { id: "k1", hayatta: true, cocuklar: [{ id: "k1-c1", hayatta: true, cocuklar: [] }] },
    ]);
    expect(cevaplar.takipEden).toEqual({ kisiId: "k1-c1", yakinlik: "yegen" });
    expect(cevaplar.calismaDurumu).toBe("isci");
    expect(cevaplar.varliklar).toEqual({ ev: true, arac: true, hisse: "evet", bes: "bilinmiyor" });
    expect(cevaplar.evdeKalanVar).toBe(true);
    expect(cevaplar.gelemeyenMirasci).toBe("yurt_ici");
    expect(cevaplar.yetimAyligiCocuk).toBe(false);
    expect(eksikAlanlar.sort()).toEqual(["borclar", "vefatTarihi"]);
  });

  it("borçtan bahsedilmediyse borclar.bilinmiyor true YAPILMAZ, alan eksik olarak sorulur", () => {
    const { cevaplar, eksikAlanlar } = donustur(KAYA_MODEL);
    expect(cevaplar.borclar).toBeUndefined();
    expect(eksikAlanlar).toContain("borclar");
  });

  it("onaydan sonra Mahmut'un kurallarıyla slaytlardaki liste çıkar", () => {
    const { cevaplar } = donustur(KAYA_MODEL);
    const liste = listeOlustur(onaylanmis(cevaplar), DEMO);
    expect(liste.mirasciSonucu.durum).toBe("tamam");
    if (liste.mirasciSonucu.durum !== "tamam") return;
    expect(liste.mirasciSonucu.mirascilar.map((m) => [m.kisiId, m.pay])).toEqual([
      ["anne", { pay: 1, payda: 2 }],
      ["k1", { pay: 1, payda: 2 }],
    ]);
    expect(liste.takipEdenMirasciMi).toBe(false);
    const kodlar = liste.adimlar.map((a) => a.kod);
    for (const kod of KAYA.beklenen.olmali) expect(kodlar).toContain(kod);
    for (const kod of KAYA.beklenen.olmamali) expect(kodlar).not.toContain(kod);
    expect(liste.adimlar.find((a) => a.kod === "REDDI_MIRAS")?.kalanGun).toBe(83);
    expect(liste.adimlar.find((a) => a.kod === "VERASET_BEYANNAMESI")?.kalanGun).toBe(111);
  });

  it("canlı değişiklik: Ayten de vefat etmişse Cem (k1-c1) mirasçı olur, vekalet Fatma için kalır", () => {
    const { cevaplar } = donustur({
      ...KAYA_MODEL,
      kisiler: [
        { kim: "anneannem", hayatta: true },
        { kim: "dedem", hayatta: false },
        { kim: "annem", hayatta: false },
      ],
    });
    expect(cevaplar.kardesler?.[0]).toMatchObject({ id: "k1", hayatta: false });
    const liste = listeOlustur(onaylanmis(cevaplar), DEMO);
    expect(liste.takipEdenMirasciMi).toBe(true);
    if (liste.mirasciSonucu.durum !== "tamam") throw new Error("karmasik");
    expect(liste.mirasciSonucu.mirascilar.map((m) => m.kisiId)).toEqual(["anne", "k1-c1"]);
    expect(liste.adimlar.map((a) => a.kod)).toContain("VEKALET");
  });
});

describe("diğer yakınlıklar", () => {
  it("çocuk: babam vefat, annem hayatta, bir kardeş → eş hayatta, iki çocuk, kullanıcı c1", () => {
    const { cevaplar } = donustur({
      vefatEden: "babam",
      es: "hayatta",
      cocukSayisi: 2,
      kisiler: [{ kim: "annem", hayatta: true }, { kim: "kardesim", hayatta: true }],
    });
    expect(cevaplar.es).toEqual({ var: true, hayatta: true });
    expect(cevaplar.cocuklar?.map((k) => k.id)).toEqual(["c1", "c2"]);
    expect(cevaplar.takipEden).toEqual({ kisiId: "c1", yakinlik: "cocuk" });
  });

  it("çocuk: model kardeşleri listelemese de cocukSayisi kadar çocuk açılır", () => {
    const { cevaplar } = donustur({ vefatEden: "annem", es: "vefat", cocukSayisi: 3 });
    expect(cevaplar.cocuklar).toHaveLength(3);
    expect(cevaplar.es).toEqual({ var: true, hayatta: false });
  });

  it("eş: eşim vefat, iki çocuğum → kullanıcı 'es', iki çocuk", () => {
    const { cevaplar } = donustur({ vefatEden: "esim", kisiler: [{ kim: "cocugum", hayatta: true, sayi: 2 }] });
    expect(cevaplar.es).toEqual({ var: true, hayatta: true });
    expect(cevaplar.cocuklar?.map((k) => k.id)).toEqual(["c1", "c2"]);
    expect(cevaplar.takipEden).toEqual({ kisiId: "es", yakinlik: "es" });
  });

  it("kardeş: kullanıcı k1, diğer kardeş k2, annem/babam vefat edenin anne-babası", () => {
    const { cevaplar } = donustur({
      vefatEden: "kardesim",
      es: "yok",
      cocukSayisi: 0,
      kisiler: [{ kim: "annem", hayatta: true }, { kim: "babam", hayatta: false }, { kim: "kardesim", hayatta: true }],
    });
    expect(cevaplar.kardesler?.map((k) => k.id)).toEqual(["k1", "k2"]);
    expect(cevaplar.anne).toEqual({ hayatta: true });
    expect(cevaplar.baba).toEqual({ hayatta: false });
    expect(cevaplar.takipEden?.kisiId).toBe("k1");
  });

  it("yeğen (baba tarafı): amcam, babaannem, babam, halam", () => {
    const { cevaplar } = donustur({
      vefatEden: "amcam",
      es: "yok",
      cocukSayisi: 0,
      kisiler: [
        { kim: "babaannem", hayatta: true },
        { kim: "dedem", hayatta: false },
        { kim: "babam", hayatta: true },
        { kim: "halam", hayatta: true },
        { kim: "anneannem", hayatta: true }, // anne tarafı: vefat edenle ilgisi yok, yok sayılır
      ],
    });
    expect(cevaplar.anne).toEqual({ hayatta: true });
    expect(cevaplar.kardesler?.map((k) => k.id)).toEqual(["k1", "k2"]);
    expect(cevaplar.kardesler?.[0].cocuklar.map((k) => k.id)).toEqual(["k1-c1"]);
    expect(cevaplar.takipEden?.kisiId).toBe("k1-c1");
  });

  it("torun: dedem vefat, annem hayatta, dayım → kullanıcı c1-c1, taraf annemden anlaşılır", () => {
    const { cevaplar } = donustur({
      vefatEden: "dedem",
      kisiler: [{ kim: "annem", hayatta: true }, { kim: "dayim", hayatta: true }, { kim: "anneannem", hayatta: true }],
    });
    expect(cevaplar.cocuklar?.map((k) => k.id)).toEqual(["c1", "c2"]);
    expect(cevaplar.cocuklar?.[0].cocuklar.map((k) => k.id)).toEqual(["c1-c1"]);
    expect(cevaplar.es).toEqual({ var: true, hayatta: true });
    expect(cevaplar.takipEden).toEqual({ kisiId: "c1-c1", yakinlik: "torun" });
  });

  it("yeğen: ebeveynden hiç söz edilmediyse hayatta varsayılır ama eksik olarak işaretlenir", () => {
    const { cevaplar, eksikAlanlar } = donustur({ vefatEden: "teyzem" });
    expect(cevaplar.kardesler?.[0]).toMatchObject({ id: "k1", hayatta: true });
    expect(eksikAlanlar).toContain("kardesler");
  });

  it("gelin/damat: kayınpederim vefat, kayınvalidem, eşim ve kayınbiraderim → eş + iki çocuk, kullanıcı ağaçta değil", () => {
    const { cevaplar } = donustur({
      vefatEden: "kayinpederim",
      kisiler: [
        { kim: "kayinvalidem", hayatta: true },
        { kim: "esim", hayatta: true },
        { kim: "esimin_kardesi", hayatta: true },
      ],
    });
    expect(cevaplar.es).toEqual({ var: true, hayatta: true });
    expect(cevaplar.cocuklar?.map((k) => k.id)).toEqual(["c1", "c2"]);
    expect(cevaplar.takipEden).toEqual({ kisiId: null, yakinlik: "diger" });
  });

  it("halefiyet: vefat etmiş kardeşin iki çocuğu onun yerine ağaca girer, paylar doğru", () => {
    const { cevaplar } = donustur({
      vefatEden: "kardesim",
      es: "yok",
      cocukSayisi: 0,
      kisiler: [
        { kim: "annem", hayatta: true },
        { kim: "babam", hayatta: false },
        { kim: "kardesim", hayatta: false, cocukSayisi: 2 },
      ],
    });
    expect(cevaplar.kardesler).toEqual([
      { id: "k1", hayatta: true, cocuklar: [] }, // kullanıcı
      { id: "k2", hayatta: false, cocuklar: [{ id: "k2-c1", hayatta: true, cocuklar: [] }, { id: "k2-c2", hayatta: true, cocuklar: [] }] },
    ]);
    const liste = listeOlustur(onaylanmis(cevaplar), DEMO);
    if (liste.mirasciSonucu.durum !== "tamam") throw new Error("karmasik");
    expect(liste.mirasciSonucu.mirascilar.map((m) => [m.kisiId, `${m.pay.pay}/${m.pay.payda}`])).toEqual([
      ["anne", "1/2"],
      ["k1", "1/4"],
      ["k2-c1", "1/8"],
      ["k2-c2", "1/8"],
    ]);
  });

  it("diğer (gelin, arkadaş): kullanıcı ağaçta değil, kisiId null", () => {
    const { cevaplar } = donustur({ vefatEden: "diger", es: "hayatta" });
    expect(cevaplar.takipEden).toEqual({ kisiId: null, yakinlik: "diger" });
  });
});

describe("doğrulama ve dönüştürme ayrıntıları", () => {
  it("nesne değilse ya da vefatEden yoksa null döner", () => {
    expect(modelCiktisiniDogrula(null)).toBeNull();
    expect(modelCiktisiniDogrula([])).toBeNull();
    expect(modelCiktisiniDogrula("metin")).toBeNull();
    expect(modelCiktisiniDogrula(ham({}))).toBeNull();
    expect(modelCiktisiniDogrula(ham({ vefatEden: "kuzenim" }))).toBeNull();
  });

  it("geçersiz değerler 'bilinmiyor'a düşer, eksik alanlara girer", () => {
    const { cevaplar, eksikAlanlar } = donustur({
      vefatEden: "babam",
      calisma: "doktor",
      vefatSekli: 42,
      evdeKalanVar: "belki",
      vefatTarihi: "2026-02-30",
      kisiler: [{ kim: "komsum", hayatta: true }, "bozuk"],
    });
    expect(cevaplar.calismaDurumu).toBeUndefined();
    expect(cevaplar.vefatTarihi).toBeUndefined();
    expect(eksikAlanlar).toEqual(
      expect.arrayContaining(["calismaDurumu", "vefatSekli", "evdeKalanVar", "vefatTarihi", "gelemeyenMirasci"]),
    );
  });

  it("gelecekteki tarih vefat tarihi sayılmaz, eksik alan olur", () => {
    const { cevaplar, eksikAlanlar } = donustur({ vefatEden: "babam", vefatTarihi: "2099-01-01" });
    expect(cevaplar.vefatTarihi).toBeUndefined();
    expect(eksikAlanlar).toContain("vefatTarihi");
  });

  it("açık tarih geçer, borç türü söylenmemişse ihtiyaç kredisi sayılır", () => {
    const { cevaplar } = donustur({
      vefatEden: "babam",
      vefatTarihi: "2026-11-10",
      borc: { durum: "var", konutKredisi: false, ihtiyacKredisi: false, krediKarti: false },
    });
    expect(cevaplar.vefatTarihi).toBe("2026-11-10");
    expect(cevaplar.borclar).toEqual({ konutKredisi: false, ihtiyacKredisi: true, krediKarti: false, bilinmiyor: false });
  });

  it("esnaf baba: kredi kartı + işletme kredisi + bilinmeyen borç → borclar.bilinmiyor true", () => {
    const { cevaplar } = donustur({
      vefatEden: "babam",
      borc: { durum: "var", konutKredisi: false, ihtiyacKredisi: true, krediKarti: true, bilinmeyenOlabilir: true },
    });
    expect(cevaplar.borclar).toEqual({ konutKredisi: false, ihtiyacKredisi: true, krediKarti: true, bilinmiyor: true });
  });

  it("hayatta çocuk varsa anne-baba bilinmese de eksik sayılmaz", () => {
    const { eksikAlanlar } = donustur({ vefatEden: "babam", es: "hayatta", cocukSayisi: 2 });
    expect(eksikAlanlar).not.toContain("anne");
    expect(eksikAlanlar).not.toContain("baba");
  });

  it("vefatEden 'bilinmiyor' ise hata döner (ekran soru akışına düşer)", () => {
    const m = modelCiktisiniDogrula(ham({ vefatEden: "bilinmiyor" }));
    expect(m && cevaplaraDonustur(m)).toEqual({ hata: "yakinlik_belirsiz" });
  });
});

describe("calismaDurumunuDuzelt", () => {
  const model = (calisma: string) => modelCiktisiniDogrula(ham({ vefatEden: "dayim", calisma }))!;

  it("metinde 'işçi' geçiyorsa model 'memur' dese de isci olur (Kaya Dayı)", () => {
    expect(calismaDurumunuDuzelt(model("memur"), KAYA_HIKAYE).calisma).toBe("isci");
  });

  it.each([
    ["Babam devlet memuruydu.", "memur"],
    ["Babam Bağ-Kur'luydu, dükkanı vardı.", "esnaf"],
    ["Babam SSK emeklisiydi.", "emekli"],
    ["Babam Bağ-Kur emeklisiydi.", "emekli"],
    ["Fabrikada taşeron olarak çalışıyordu.", "isci"],
  ])("tek kategori açıkça yazıyorsa onu kullanır: %s → %s", (metin, beklenen) => {
    expect(calismaDurumunuDuzelt(model("bilinmiyor"), metin).calisma).toBe(beklenen);
  });

  it("'bireysel emeklilik' emekli sayılmaz, işçi düzeltmesi çalışır", () => {
    const metin = "Dayım belediyede işçiydi, bireysel emeklilik birikimi de vardı.";
    expect(calismaDurumunuDuzelt(model("memur"), metin).calisma).toBe("isci");
  });

  it("birden fazla kategori geçiyorsa ya da hiç geçmiyorsa modelin cevabına dokunmaz", () => {
    expect(calismaDurumunuDuzelt(model("emekli"), "İşçi emeklisiydi.").calisma).toBe("emekli");
    expect(calismaDurumunuDuzelt(model("memur"), "Belediyede çalışıyordu.").calisma).toBe("memur");
  });

  it("uçtan uca: model 'memur' dese de Kaya hikâyesinden isci çıkar", async () => {
    const sonuc = await hikayedenCikar(KAYA_HIKAYE, async () => JSON.stringify(ham({ ...KAYA_MODEL, calisma: "memur" })));
    expect("cevaplar" in sonuc && sonuc.cevaplar.calismaDurumu).toBe("isci");
  });
});

describe("gelemeyeniDuzelt", () => {
  const model = (gelemeyenMirasci: string) => modelCiktisiniDogrula(ham({ vefatEden: "dayim", gelemeyenMirasci }))!;

  it("Kaya: 'notere gidemez' geçiyorsa model kaçırsa da yurt_ici", () => {
    expect(gelemeyeniDuzelt(model("bilinmiyor"), KAYA_HIKAYE).gelemeyenMirasci).toBe("yurt_ici");
  });

  it("yurt dışı öncelikli: 'abim Almanya'da' → yurt_disi", () => {
    expect(gelemeyeniDuzelt(model("yok"), "Abim Almanya'da yaşıyor, annem de yatalak.").gelemeyenMirasci).toBe("yurt_disi");
  });

  it("metinde ipucu yoksa modelin cevabına dokunmaz", () => {
    expect(gelemeyeniDuzelt(model("yok"), "Babam vefat etti.").gelemeyenMirasci).toBe("yok");
  });

  // Mert Can'ın bulduğu yanlış eşleşmeler
  it.each([
    "Amcam Abdullah Bey'in oğlu da cenazeye geldi.",
    "Anneannemin gözünde katarakt var ama evde kalıyor.",
    "Dedem gençken Almanya'da çalışmıştı.",
    "Babam yıllarca Almanya'da yaşıyordu, sonra döndü.",
  ])("yurt dışı sayılmaz: %s", (metin) => {
    expect(gelemeyeniDuzelt(model("yok"), metin).gelemeyenMirasci).toBe("yok");
  });

  it.each([
    "Abim Almanya'da.",
    "Kız kardeşim ABD'de yaşıyor.",
    "Teyzem şimdi Katar'da çalışıyor.",
    "Kardeşim yurt dışında, gelemez.",
  ])("yurt dışı sayılır: %s", (metin) => {
    expect(gelemeyeniDuzelt(model("yok"), metin).gelemeyenMirasci).toBe("yurt_disi");
  });

  it("uçtan uca: model gelemeyeni kaçırsa da Kaya'dan yurt_ici çıkar", async () => {
    const sonuc = await hikayedenCikar(KAYA_HIKAYE, async () =>
      JSON.stringify(ham({ ...KAYA_MODEL, gelemeyenMirasci: "bilinmiyor" })),
    );
    expect("cevaplar" in sonuc && sonuc.cevaplar.gelemeyenMirasci).toBe("yurt_ici");
  });
});

describe("ölçüm setinden çıkan düzeltmeler", () => {
  it("sözlük dışı eş anlamlılar çevrilir: 'Abim' → kardesim, 'Dayım' → dayim, 'kocam' → esim", () => {
    expect(sozlugeCevir("Abim")).toBe("kardesim");
    expect(sozlugeCevir("Dayım")).toBe("dayim");
    expect(sozlugeCevir("kocam")).toBe("esim");
    expect(sozlugeCevir("kayın biraderim")).toBe("esimin_kardesi");
    const m = modelCiktisiniDogrula(ham({ vefatEden: "Abim", kisiler: [{ kim: "Ablam", hayatta: true }] }));
    expect(m?.vefatEden).toBe("kardesim");
    expect(m?.kisiler[0].kim).toBe("kardesim");
  });

  it("'3 kardeşiz' kullanıcı dahil toplamdır: model 4 çocuk çıkarsa da 3'e iner", () => {
    const m = modelCiktisiniDogrula(
      ham({ vefatEden: "babam", es: "hayatta", kisiler: [{ kim: "annem", hayatta: true }, { kim: "kardesim", hayatta: true, sayi: 3 }] }),
    )!;
    const d = cevaplaraDonustur(cocukSayisiniDuzelt(m, "babam gecen hafta oldu. annem yasiyor 3 kardesiz."));
    if ("hata" in d) throw new Error(d.hata);
    expect(d.cevaplar.cocuklar?.map((k) => k.id)).toEqual(["c1", "c2", "c3"]);
  });

  it("model çocuk sayısını düşük söylese de metinde adı geçen kardeş silinmez", () => {
    const d = donustur({
      vefatEden: "babam",
      es: "hayatta",
      cocukSayisi: 1,
      kisiler: [{ kim: "annem", hayatta: true }, { kim: "kardesim", hayatta: true }],
    });
    expect(d.cevaplar.cocuklar?.map((k) => k.id)).toEqual(["c1", "c2"]);
  });

  it("kardeş vefatında 'üç kardeştik' çocuk sayısına dokunmaz", () => {
    const k = modelCiktisiniDogrula(ham({ vefatEden: "kardesim", cocukSayisi: 0 }))!;
    expect(cocukSayisiniDuzelt(k, "Biz üç kardeştik.").cocukSayisi).toBe(0);
  });

  // Mert Can'ın bulduğu kenar durumlar
  it("'Annem tek kardeşini kaybetti': annem hayatta kalır, Cem mirasçı olmaz, vekalet kalır", () => {
    const metin = "Dayım vefat etti. Annem tek kardeşini kaybetti. Anneannem hayatta, dedem yıllar önce öldü.";
    const m = modelCiktisiniDogrula(ham(KAYA_MODEL))!;
    const d = cevaplaraDonustur(ebeveyniDuzelt(m, metin));
    if ("hata" in d) throw new Error(d.hata);
    expect(d.cevaplar.kardesler?.[0]).toMatchObject({ id: "k1", hayatta: true });
    const liste = listeOlustur(onaylanmis(d.cevaplar), DEMO);
    expect(liste.takipEdenMirasciMi).toBe(false);
    expect(liste.adimlar.map((a) => a.kod)).toContain("VEKALET");
  });

  it.each([
    "Annem üç yıl önce ölmüştü, dayım ve teyzem var.",
    "Annemi de iki yıl önce kaybettik.",
    "Rahmetli annem bunu görmedi.",
    "Annem de geçen yıl vefat etti.",
    "Annem hayatta değil.",
  ])("model bilmiyorsa ebeveynin kendi ölümü sayılır: %s", (metin) => {
    const m = modelCiktisiniDogrula(ham({ vefatEden: "anneannem", kisiler: [{ kim: "annem", hayatta: "bilinmiyor" }] }))!;
    expect(ebeveyniDuzelt(m, `Anneannem vefat etti. ${metin}`).kisiler.find((k) => k.kim === "annem")?.hayatta).toBe(false);
  });

  it.each([
    "Annem tek kardeşini kaybetti.",
    "Annem dayımın vefat ettiğini duyunca yıkıldı.",
    "Annemin abisi vefat etti.",
    "Annem öldüğünü öğrendi.", // Mahmut'un örneği: "öldüğünü" başkasının ölümü
  ])("başkasının ölümü ebeveyne yazılmaz (model bilmese de): %s", (metin) => {
    const m = modelCiktisiniDogrula(ham({ vefatEden: "dayim", kisiler: [{ kim: "annem", hayatta: "bilinmiyor" }] }))!;
    expect(ebeveyniDuzelt(m, `Dayım vefat etti. ${metin}`).kisiler.find((k) => k.kim === "annem")?.hayatta).not.toBe(false);
  });

  it("modelin kesin cevabı ezilmez: model 'annem hayatta' dediyse ölüm cümlesi olsa da dokunulmaz", () => {
    const m = modelCiktisiniDogrula(ham({ vefatEden: "anneannem", kisiler: [{ kim: "annem", hayatta: true }] }))!;
    expect(ebeveyniDuzelt(m, "Anneannem vefat etti. Annem de vefat etti.").kisiler[0].hayatta).toBe(true);
  });

  it("'Üç kardeştik, ablam vefat etti': vefat eden abla toplamdan düşülür, hayali 4. çocuk yok, paylar 1/3 değil eş+2", () => {
    const m = modelCiktisiniDogrula(
      ham({
        vefatEden: "babam",
        es: "vefat",
        kisiler: [{ kim: "kardesim", hayatta: true }, { kim: "kardesim", hayatta: false }],
      }),
    )!;
    const d = cevaplaraDonustur(cocukSayisiniDuzelt(m, "Babam vefat etti. Üç kardeştik, ablam geçen yıl vefat etti."));
    if ("hata" in d) throw new Error(d.hata);
    expect(d.cevaplar.cocuklar?.map((k) => k.hayatta)).toEqual([true, true, false]);
    const liste = listeOlustur(onaylanmis(d.cevaplar), DEMO);
    if (liste.mirasciSonucu.durum !== "tamam") throw new Error("karmasik");
    expect(liste.mirasciSonucu.mirascilar.map((x) => `${x.pay.pay}/${x.pay.payda}`)).toEqual(["1/2", "1/2"]);
  });

  it("'Benim tek çocuğum üniversitede': kullanıcının kardeşleri silinmez", () => {
    const m = modelCiktisiniDogrula(
      ham({ vefatEden: "babam", es: "hayatta", cocukSayisi: 3, kisiler: [{ kim: "kardesim", hayatta: true, sayi: 2 }] }),
    )!;
    const duz = cocukSayisiniDuzelt(m, "İki kardeşim var. Benim tek çocuğum üniversitede. Babam vefat etti.");
    const d = cevaplaraDonustur(duz);
    if ("hata" in d) throw new Error(d.hata);
    expect(d.cevaplar.cocuklar).toHaveLength(3);
  });

  it.each([
    [KAYA_HIKAYE, true],
    ["Annem evde kalıyor.", true],
    ["Annem evde yaşamaya devam ediyor.", true],
    ["Amcam kendi evinde tek başına yaşıyordu.", false],
    ["Annemin bir evi var, şimdi boş.", false],
    ["Babam vefat etti.", "bilinmiyor"],
  ])("evde kalan, model bilmiyorsa metinden: %s → %s", (metin, beklenen) => {
    const m = modelCiktisiniDogrula(ham({ vefatEden: "dayim" }))!;
    expect(evdeKalaniDuzelt(m, metin as string).evdeKalanVar).toBe(beklenen);
  });

  it("evde kalan: modelin kesin cevabına dokunulmaz", () => {
    const m = modelCiktisiniDogrula(ham({ vefatEden: "dayim", evdeKalanVar: false }))!;
    expect(evdeKalaniDuzelt(m, KAYA_HIKAYE).evdeKalanVar).toBe(false);
  });

  it.each([
    ["Köyde iki arsası vardı.", true],
    ["Babamın tarlası var.", true],
    ["Tapusu babamın üzerine.", true],
    ["Arsası yoktu.", "bilinmiyor"], // Mahmut'un örneği: olumsuz
    ["Tarlayı yıllar önce sattı.", "bilinmiyor"],
    ["Kendi dükkanı vardı.", "bilinmiyor"], // dükkân kiralık olabilir; model karar verir
    ["Arabası vardı.", "bilinmiyor"],
  ])("model bilmiyorsa taşınmaz metinden: %s → ev %s", (metin, beklenen) => {
    const m = modelCiktisiniDogrula(ham({ vefatEden: "babam", ev: "bilinmiyor" }))!;
    expect(tasinmaziDuzelt(m, metin as string).ev).toBe(beklenen);
  });

  it("taşınmaz: modelin kesin cevabı ezilmez", () => {
    const m = modelCiktisiniDogrula(ham({ vefatEden: "babam", ev: false }))!;
    expect(tasinmaziDuzelt(m, "Köyde iki arsası vardı.").ev).toBe(false);
  });

  it("talimat: arsa/tarla taşınmazdır, üniversitedeki 20 yaşındaki çocuk yetim aylığına girer", () => {
    expect(CIKAR_TALIMATI).toContain("köyde iki arsası vardı");
    expect(CIKAR_TALIMATI).toContain("20 yaşında, üniversitede okuyor");
  });

  it("'ağabeyim', 'kayınbabam' sözlüğe çevrilir", () => {
    expect(sozlugeCevir("Ağabeyim")).toBe("kardesim");
    expect(sozlugeCevir("kayınbabam")).toBe("kayinpederim");
  });

  it("torun: 'Annem üç yıl önce ölmüştü' → ebeveyn vefat etmiş, kullanıcı mirasçı", () => {
    const m = modelCiktisiniDogrula(
      ham({ vefatEden: "anneannem", kisiler: [{ kim: "dedem", hayatta: true }, { kim: "annem", hayatta: "bilinmiyor" }, { kim: "dayim", hayatta: true }] }),
    )!;
    const d = cevaplaraDonustur(ebeveyniDuzelt(m, "Anneannem vefat etti. Annem üç yıl önce ölmüştü, dayım var."));
    if ("hata" in d) throw new Error(d.hata);
    expect(d.cevaplar.cocuklar?.[0]).toMatchObject({ id: "c1", hayatta: false });
  });

  it("yeğen: ölüm cümlesi başka kişiye aitse ebeveyne dokunmaz (Kaya)", () => {
    const m = modelCiktisiniDogrula(ham(KAYA_MODEL))!;
    expect(ebeveyniDuzelt(m, KAYA_HIKAYE).kisiler.find((k) => k.kim === "annem")?.hayatta).toBe(true);
  });

  it("geçersiz JSON'da bir kez daha dener", async () => {
    let n = 0;
    const sonuc = await hikayedenCikar(KAYA_HIKAYE, async () => (++n === 1 ? "bozuk" : JSON.stringify(ham(KAYA_MODEL))));
    expect(n).toBe(2);
    expect("cevaplar" in sonuc).toBe(true);
  });
});

describe("hikayedenCikar (sahte modelle)", () => {
  it("modele maskelenmiş metin gider, isim gitmez", async () => {
    let giden = "";
    const sahte = async (mesajlar: { role: string; content: string }[]) => {
      giden = mesajlar.map((m) => m.content).join("\n");
      return JSON.stringify(ham(KAYA_MODEL));
    };
    const sonuc = await hikayedenCikar("Dayım vefat etti. Anneannem Fatma Hanım onunla yaşıyordu.", sahte);
    expect(giden).toContain("Anneannem [KİŞİ_1] onunla");
    expect(giden).not.toContain("Fatma");
    expect("cevaplar" in sonuc).toBe(true);
  });

  it("```json sarmalını kabul eder", async () => {
    const sonuc = await hikayedenCikar(KAYA_HIKAYE, async () => "```json\n" + JSON.stringify(ham(KAYA_MODEL)) + "\n```");
    expect("cevaplar" in sonuc && sonuc.cevaplar.takipEden?.kisiId).toBe("k1-c1");
  });

  it("bozuk JSON → model_gecersiz, servis hatası → model_ulasilamadi", async () => {
    expect(await hikayedenCikar(KAYA_HIKAYE, async () => "üzgünüm")).toEqual({ hata: "model_gecersiz" } satisfies CikarCevap);
    expect(
      await hikayedenCikar(KAYA_HIKAYE, async () => {
        throw new LlmHatasi("kota");
      }),
    ).toEqual({ hata: "model_ulasilamadi" });
  });
});
