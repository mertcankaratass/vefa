// ⚠️ ORTAK SÖZLEŞME — Mert Can, Mahmut ve Akif'in onayı olmadan değiştirmeyin.
// Ayrıntılar: EKIP.md bölüm 3.

// 24 adım kodu: Mahmut'un kurallarını (lib/adimlar.ts) ve
// Akif'in metinlerini (lib/metinler.ts) birbirine bağlar.
export const ADIM_KODLARI = [
  "VEKALET", "MIRASCILIK", "RISK", "BANKA_SORGU", "YATIRIM_SORGU",
  "ISVEREN_ISCI", "ISVEREN_MEMUR", "KAZA_AVUKAT",
  "REDDI_MIRAS", "CENAZE_ODENEGI", "DUL_AYLIGI", "YETIM_AYLIGI", "ANNE_BABA_AYLIGI",
  "HAYAT_SIGORTASI", "BES", "ABONELIK_DEVIR", "ABONELIK_KAPAT", "HAT_DIJITAL",
  "VERASET_BEYANNAMESI", "ILISIK_KESME", "BANKA_PARA", "ARACI_KURUM", "TAPU", "ARAC",
] as const;
export type AdimKodu = (typeof ADIM_KODLARI)[number];

// Aile ağacındaki bir kişi (çocuk, kardeş, onların çocukları)
export type Kisi = { id: string; ad?: string; hayatta: boolean; cocuklar: Kisi[] };

export type Yakinlik = "es" | "cocuk" | "kardes" | "yegen" | "torun" | "diger";
export type EvetHayirBilinmiyor = "evet" | "hayir" | "bilinmiyor";

// Kullanıcının cevapları (sorulardan ya da yapay zekâdan gelir, kullanıcı onaylar)
export type Cevaplar = {
  vefatTarihi: string; // "YYYY-MM-DD"
  vefatEdenAdi?: string;
  es: { var: boolean; hayatta: boolean; ad?: string };
  cocuklar: Kisi[];
  anne: { hayatta: boolean; ad?: string };
  baba: { hayatta: boolean; ad?: string };
  kardesler: Kisi[]; // MVP: hepsi öz kardeş
  // Kullanıcının ağaçtaki yeri: "es", "anne", "baba" ya da bir Kisi.id (ör. "k1-c1").
  // Yeğen/torun ise kullanıcı ilgili kişinin "cocuklar" listesine eklenir.
  // Ağaçta değilse (gelin, damat, arkadaş) null.
  takipEden: { kisiId: string | null; yakinlik: Yakinlik; ad?: string };
  calismaDurumu: "isci" | "memur" | "esnaf" | "emekli" | "calismiyor";
  vefatSekli: "hastalik" | "is_kazasi" | "trafik_kazasi" | "diger";
  varliklar: { ev: boolean; arac: boolean; hisse: EvetHayirBilinmiyor; bes: EvetHayirBilinmiyor };
  borclar: { konutKredisi: boolean; ihtiyacKredisi: boolean; krediKarti: boolean; bilinmiyor: boolean };
  evdeKalanVar: boolean;
  gelemeyenMirasci: "yok" | "yurt_ici" | "yurt_disi";
  yetimAyligiCocuk: boolean;
};

// Mirasçı hesabının sonucu (Mahmut üretir)
export type Kesir = { pay: number; payda: number }; // 1/2 → { pay: 1, payda: 2 }
export type Mirasci = { kisiId: string; ad: string; pay: Kesir };
export type MirasciSonucu =
  | { durum: "tamam"; mirascilar: Mirasci[] }
  | { durum: "karmasik"; neden: string }; // "Noter netleştirecek"

// Bir adımın metni (Akif yazar), kuralla aynı kodla bağlanır
export type Asama = "ilk_hafta" | "ilk_3_ay" | "ilk_4_ay" | "sonra";
export type AdimMetni = {
  baslik: string;
  aciklama: string;
  nereye: string;
  neGotur: string[];
  online: boolean;
  link?: string;
  ipucu?: string;
};

// Listedeki bir adım (Mahmut üretir, ekran METINLER[kod] ile birleştirir)
export type ListeAdimi = {
  kod: AdimKodu;
  tur: "gorev" | "hak";
  asama: Asama;
  kritik: boolean;
  sonTarih: string | null; // "YYYY-MM-DD"
  kalanGun: number | null;
};
export type ListeSonucu = {
  mirasciSonucu: MirasciSonucu;
  takipEdenMirasciMi: boolean;
  adimlar: ListeAdimi[];
};

// API sözleşmeleri (Akif yazar, ekranlar çağırır)
export type CikarIstek = { metin: string };
export type CikarCevap =
  | { cevaplar: Partial<Cevaplar>; eksikAlanlar: string[] }
  | { hata: string };
export type SorIstek = {
  adimKodu: AdimKodu;
  soru: string;
  mirasciSonucu: MirasciSonucu;
  takipEdenMirasciMi: boolean;
};
export type SorCevap = { cevap: string } | { hata: string };

// Küçük yardımcı: 1/2 gibi yazdırır
export function kesirYaz(k: Kesir): string {
  return k.payda === 1 ? String(k.pay) : `${k.pay}/${k.payda}`;
}
