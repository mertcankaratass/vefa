// ⚠️ ORTAK DOSYA — yeni senaryo eklemek serbest, var olanı değiştirmek üçünüzün onayıyla.
// Mahmut'un testleri, Mert Can'ın ekranları ve Akif'in sahte API cevapları bunları kullanır.
// Beklenen sonuçlar demo tarihine göre (29 Kasım 2026). Hukuki doğruluk avukata teyit ettirilecek.

import type { AdimKodu, Asama, Cevaplar, ListeAdimi, ListeSonucu, Mirasci } from "./tipler";

export type Beklenen = {
  mirascilar: Mirasci[] | "karmasik";
  takipEdenMirasciMi: boolean;
  olmali: AdimKodu[];
  olmamali: AdimKodu[];
  kritik?: AdimKodu[];
  kalanGun?: Partial<Record<AdimKodu, number>>;
};
export type Senaryo = { ad: string; cevaplar: Cevaplar; beklenen: Beklenen };

const yok = { konutKredisi: false, ihtiyacKredisi: false, krediKarti: false, bilinmiyor: false };

// ── Senaryo 1: Kaya Dayı ──────────────────────────────────────────
// Cem, Ayten'in "cocuklar" listesinde (k1-c1). takipEden.kisiId = "k1-c1".
export const KAYA_CEVAPLAR: Cevaplar = {
  vefatTarihi: "2026-11-20",
  vefatEdenAdi: "Kaya",
  es: { var: false, hayatta: false },
  cocuklar: [],
  anne: { hayatta: true, ad: "Fatma" },
  baba: { hayatta: false },
  kardesler: [
    { id: "k1", ad: "Ayten", hayatta: true, cocuklar: [{ id: "k1-c1", ad: "Cem", hayatta: true, cocuklar: [] }] },
  ],
  takipEden: { kisiId: "k1-c1", yakinlik: "yegen", ad: "Cem" },
  calismaDurumu: "isci",
  vefatSekli: "hastalik",
  varliklar: { ev: true, arac: true, hisse: "evet", bes: "bilinmiyor" },
  borclar: yok,
  evdeKalanVar: true,
  gelemeyenMirasci: "yurt_ici", // Fatma Hanım 78 yaşında, notere gidemeyebilir
  yetimAyligiCocuk: false,
};

export const KAYA: Senaryo = {
  ad: "Kaya Dayı",
  cevaplar: KAYA_CEVAPLAR,
  beklenen: {
    mirascilar: [
      { kisiId: "anne", ad: "Fatma", pay: { pay: 1, payda: 2 } },
      { kisiId: "k1", ad: "Ayten", pay: { pay: 1, payda: 2 } },
    ],
    takipEdenMirasciMi: false,
    olmali: ["VEKALET", "MIRASCILIK", "ISVEREN_ISCI", "YATIRIM_SORGU", "ANNE_BABA_AYLIGI",
      "ABONELIK_DEVIR", "REDDI_MIRAS", "VERASET_BEYANNAMESI", "ARACI_KURUM", "TAPU", "ARAC"],
    olmamali: ["DUL_AYLIGI", "YETIM_AYLIGI", "ABONELIK_KAPAT", "ISVEREN_MEMUR", "KAZA_AVUKAT", "HAYAT_SIGORTASI"],
    kritik: ["VEKALET"],
    kalanGun: { REDDI_MIRAS: 83, VERASET_BEYANNAMESI: 111 },
  },
};

// ── Senaryo 1b: Kaya Dayı, Ayten de vefat etmiş (canlı değişiklik) ──
export const KAYA_AYTEN_VEFAT: Senaryo = {
  ad: "Kaya Dayı – Ayten de vefat etmiş",
  cevaplar: {
    ...KAYA_CEVAPLAR,
    kardesler: [
      { id: "k1", ad: "Ayten", hayatta: false, cocuklar: [{ id: "k1-c1", ad: "Cem", hayatta: true, cocuklar: [] }] },
    ],
  },
  beklenen: {
    mirascilar: [
      { kisiId: "anne", ad: "Fatma", pay: { pay: 1, payda: 2 } },
      { kisiId: "k1-c1", ad: "Cem", pay: { pay: 1, payda: 2 } },
    ],
    takipEdenMirasciMi: true,
    olmali: ["VEKALET"], // yalnızca Fatma Hanım için (gelemeyen mirasçı var)
    olmamali: ["DUL_AYLIGI"],
  },
};

// ── Senaryo 2: Esnaf baba (borç riski) ───────────────────────────
export const ESNAF: Senaryo = {
  ad: "Esnaf baba",
  cevaplar: {
    vefatTarihi: "2026-11-10",
    vefatEdenAdi: "Mehmet",
    es: { var: true, hayatta: true, ad: "Selma" },
    cocuklar: [{ id: "c1", ad: "Emre", hayatta: true, cocuklar: [] }],
    anne: { hayatta: false },
    baba: { hayatta: false },
    kardesler: [],
    takipEden: { kisiId: "c1", yakinlik: "cocuk", ad: "Emre" },
    calismaDurumu: "esnaf",
    vefatSekli: "hastalik",
    varliklar: { ev: false, arac: false, hisse: "hayir", bes: "bilinmiyor" },
    borclar: { konutKredisi: false, ihtiyacKredisi: true, krediKarti: true, bilinmiyor: true },
    evdeKalanVar: true,
    gelemeyenMirasci: "yok",
    yetimAyligiCocuk: false,
  },
  beklenen: {
    mirascilar: [
      { kisiId: "es", ad: "Selma", pay: { pay: 1, payda: 4 } },
      { kisiId: "c1", ad: "Emre", pay: { pay: 3, payda: 4 } },
    ],
    takipEdenMirasciMi: true,
    olmali: ["MIRASCILIK", "RISK", "REDDI_MIRAS", "HAYAT_SIGORTASI", "DUL_AYLIGI", "ABONELIK_DEVIR", "VERASET_BEYANNAMESI"],
    olmamali: ["VEKALET", "ISVEREN_ISCI", "ISVEREN_MEMUR", "ANNE_BABA_AYLIGI", "TAPU", "ARAC", "ARACI_KURUM"],
    kritik: ["REDDI_MIRAS"],
    kalanGun: { REDDI_MIRAS: 73 },
  },
};

// ── Senaryo 3: Emekli baba ───────────────────────────────────────
const EMEKLI_CEVAPLAR: Cevaplar = {
  vefatTarihi: "2026-11-15",
  vefatEdenAdi: "Ahmet",
  es: { var: true, hayatta: true, ad: "Gülsüm" },
  cocuklar: [
    { id: "c1", ad: "Ayşe", hayatta: true, cocuklar: [] },
    { id: "c2", ad: "Murat", hayatta: true, cocuklar: [] },
  ],
  anne: { hayatta: false },
  baba: { hayatta: false },
  kardesler: [],
  takipEden: { kisiId: "c1", yakinlik: "cocuk", ad: "Ayşe" },
  calismaDurumu: "emekli",
  vefatSekli: "hastalik",
  varliklar: { ev: true, arac: false, hisse: "hayir", bes: "hayir" },
  borclar: yok,
  evdeKalanVar: true,
  gelemeyenMirasci: "yok",
  yetimAyligiCocuk: false,
};

export const EMEKLI: Senaryo = {
  ad: "Emekli baba",
  cevaplar: EMEKLI_CEVAPLAR,
  beklenen: {
    mirascilar: [
      { kisiId: "es", ad: "Gülsüm", pay: { pay: 1, payda: 4 } },
      { kisiId: "c1", ad: "Ayşe", pay: { pay: 3, payda: 8 } },
      { kisiId: "c2", ad: "Murat", pay: { pay: 3, payda: 8 } },
    ],
    takipEdenMirasciMi: true,
    olmali: ["DUL_AYLIGI", "CENAZE_ODENEGI", "ABONELIK_DEVIR", "TAPU"],
    olmamali: ["VEKALET", "ISVEREN_ISCI", "ANNE_BABA_AYLIGI", "ARAC"],
  },
};

// ── Senaryo 4: Uzaktaki kardeş ───────────────────────────────────
export const UZAKTAKI: Senaryo = {
  ad: "Uzaktaki kardeş",
  cevaplar: { ...EMEKLI_CEVAPLAR, gelemeyenMirasci: "yurt_disi" },
  beklenen: {
    mirascilar: EMEKLI.beklenen.mirascilar,
    takipEdenMirasciMi: true,
    olmali: ["VEKALET", "DUL_AYLIGI"],
    olmamali: ["ISVEREN_ISCI"],
    kritik: ["VEKALET"],
  },
};

export const SENARYOLAR: Senaryo[] = [KAYA, KAYA_AYTEN_VEFAT, ESNAF, EMEKLI, UZAKTAKI];

// Demoda metin kutusuna yapıştırılacak hikâye (isim yok)
export const KAYA_HIKAYE =
  "Dayım geçen hafta kalp krizinden vefat etti. Anneannemle beraber kendi dairesinde yaşıyordu. " +
  "Belediyede işçiydi, 22 yıldır çalışıyordu. Arabası var, bankada da hisseleri vardı. " +
  "Dedem yıllar önce vefat etti. Annem dayımın tek kardeşi. Anneannem 78 yaşında, notere gidemez.";
// Son cümle: gelemeyenMirasci "yurt_ici" metinden çıkabilsin (KAYA_CEVAPLAR ile örtüşür; üç kişinin onayıyla eklendi).

// ── Ekranlar için sahte liste ────────────────────────────────────
// Mahmut'un gerçek listeOlustur fonksiyonu hazır olana kadar ekranlar bunu gösterir.
const a = (kod: AdimKodu, tur: "gorev" | "hak", asama: Asama, ek: Partial<ListeAdimi> = {}): ListeAdimi => ({
  kod, tur, asama, kritik: false, sonTarih: null, kalanGun: null, ...ek,
});

export const SAHTE_KAYA_SONUCU: ListeSonucu = {
  mirasciSonucu: { durum: "tamam", mirascilar: KAYA.beklenen.mirascilar as Mirasci[] },
  takipEdenMirasciMi: false,
  adimlar: [
    a("VEKALET", "gorev", "ilk_hafta", { kritik: true }),
    a("MIRASCILIK", "gorev", "ilk_hafta"),
    a("ISVEREN_ISCI", "hak", "ilk_hafta"),
    a("RISK", "gorev", "ilk_hafta"),
    a("BANKA_SORGU", "gorev", "ilk_hafta"),
    a("YATIRIM_SORGU", "gorev", "ilk_hafta"),
    a("REDDI_MIRAS", "gorev", "ilk_3_ay", { sonTarih: "2027-02-20", kalanGun: 83 }),
    a("CENAZE_ODENEGI", "hak", "ilk_3_ay"),
    a("ANNE_BABA_AYLIGI", "hak", "ilk_3_ay"),
    a("BES", "hak", "ilk_3_ay"),
    a("ABONELIK_DEVIR", "gorev", "ilk_3_ay"),
    a("HAT_DIJITAL", "gorev", "ilk_3_ay"),
    a("VERASET_BEYANNAMESI", "gorev", "ilk_4_ay", { sonTarih: "2027-03-20", kalanGun: 111 }),
    a("ILISIK_KESME", "gorev", "sonra"),
    a("BANKA_PARA", "gorev", "sonra"),
    a("ARACI_KURUM", "gorev", "sonra"),
    a("TAPU", "gorev", "sonra"),
    a("ARAC", "gorev", "sonra"),
  ],
};
