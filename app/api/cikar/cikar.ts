// Sahibi: Akif (C: Yapay zekâ + içerik)
// "Anlatarak başla": kullanıcının anlattığı hikâyeden Cevaplar çıkarır (VEFA_PROJE.md 12.2).
//
// İş bölümü:
//   Yapay zekâ = kulak. Serbest Türkçeyi okur, kişileri KULLANICININ KENDİ KELİMESİYLE
//                ("anneannem", "dedem", "annem") ve basit alanları sabit bir sözlükten seçer.
//   Kod        = hesap. "Dayım vefat etti + anneannem" → "vefat edenin annesi" dönüşümünü,
//                aile ağacını, kimlikleri (k1, k1-c1...) ve kullanıcının ağaçtaki yerini
//                sabit bir tabloyla kurar. Model akrabalık hesabı YAPMAZ.
//
// ⚠️ Kullanıcının metni ve modelin cevabı ASLA loglanmaz.

// Göreli yollar: vitest yapılandırmasında "@/" kısaltması yok, testler bu dosyayı doğrudan içe aktarıyor.
import { llmCagir, LlmHatasi, type LlmMesaj, type LlmSecenek } from "../../../lib/llm";
import { maskele } from "../../../lib/maske";
import type { Cevaplar, CikarCevap, EvetHayirBilinmiyor, Kisi, Yakinlik } from "../../../lib/tipler";

export const METIN_EN_AZ = 10;
export const METIN_EN_COK = 2000;

// ── Modelin seçebileceği değerler ──────────────────────────────────────────

// Kullanıcı vefat edene ne diyor?
const VEFAT_EDEN = [
  "babam", "annem", "esim", "kardesim",
  "dayim", "teyzem", "amcam", "halam",
  "dedem", "anneannem", "babaannem",
  "kayinpederim", "kayinvalidem", // kullanıcı gelin ya da damat (ağaçta değil)
  "diger", "bilinmiyor",
] as const;
type VefatEden = (typeof VEFAT_EDEN)[number];

// Metinde geçen diğer akrabalar, KULLANICININ gözünden.
const KIM = [
  "annem", "babam", "esim", "kardesim", "cocugum",
  "anneannem", "babaannem", "dedem",
  "dayim", "teyzem", "amcam", "halam", "yengem_veya_enistem",
  "kayinvalidem", "kayinpederim", "esimin_kardesi",
] as const;
type Kim = (typeof KIM)[number];

const CALISMA = ["isci", "memur", "esnaf", "emekli", "calismiyor"] as const;
const VEFAT_SEKLI = ["hastalik", "is_kazasi", "trafik_kazasi", "diger"] as const;
const GELEMEYEN = ["yok", "yurt_ici", "yurt_disi"] as const;
const ES_DURUMU = ["hayatta", "vefat", "yok"] as const;
const EHB = ["evet", "hayir", "bilinmiyor"] as const;

type Uclu = boolean | "bilinmiyor";
type B = "bilinmiyor";

/** Modelin döndürdüğü ara format (doğrulanmış ve temizlenmiş hali). */
export type ModelCikti = {
  vefatEden: VefatEden;
  es: (typeof ES_DURUMU)[number] | B;
  cocukSayisi: number | B; // vefat edenin hayattaki çocukları (kullanıcı çocuğuysa kendisi dahil)
  // cocukSayisi: vefat etmiş bir kardeşin/çocuğun hayattaki çocukları (halefiyet: payı onlara geçer)
  kisiler: { kim: Kim; hayatta: Uclu; sayi: number; cocukSayisi: number }[];
  okuyanVeyaKucukCocuk: Uclu;
  calisma: (typeof CALISMA)[number] | B;
  vefatSekli: (typeof VEFAT_SEKLI)[number] | B;
  ev: Uclu;
  arac: Uclu;
  hisse: EvetHayirBilinmiyor;
  bes: EvetHayirBilinmiyor;
  borc: {
    durum: "yok" | "var" | B;
    konutKredisi: boolean;
    ihtiyacKredisi: boolean;
    krediKarti: boolean;
    bilinmeyenOlabilir: boolean; // "bilmediğimiz borçlar da olabilir"
  };
  evdeKalanVar: Uclu;
  gelemeyenMirasci: (typeof GELEMEYEN)[number] | B;
  vefatTarihi: string | B;
};

// ── Talimat ─────────────────────────────────────────────────────────────────

export const CIKAR_TALIMATI = `Sen bir bilgi çıkarma asistanısın. Kullanıcı bir yakınının vefatını kendi cümleleriyle anlatıyor.
Metinden aşağıdaki alanları çıkar ve SADECE geçerli bir JSON nesnesi döndür. Yorum, açıklama, tavsiye ekleme.

TEMEL KURALLAR
- Metinde açıkça geçmeyen hiçbir bilgiyi tahmin etme; "bilinmiyor" yaz.
- Akrabaları KULLANICININ kendi gözünden yaz (kullanıcı "anneannem" diyorsa "anneannem"). Akrabalık hesabı yapma, vefat edene göre çevirme.
- Eş anlamlıları sözlükteki karşılığına çevir: "annemin annesi", "nenem (annemin annesiyse)" → "anneannem"; "annemin abisi/erkek kardeşi" → "dayim"; "kocam/karım/hanımım/beyim" → "esim"; "abim/ablam/kız kardeşim" → "kardesim"; "oğlum/kızım" → "cocugum"; "kayınvalidem/kaynanam" → "kayinvalidem".
- "rahmetli", "kaybettik", "vefat etti", "yıllar önce öldü" → hayatta: false.
- Metindeki [KİŞİ_1] gibi yer tutucular isimdir; olduğu gibi bırak, isim tahmin etme, çıktıya isim yazma.

ALANLAR
"vefatEden": Kullanıcı vefat edene ne diyor? Şunlardan biri: babam, annem, esim, kardesim, dayim, teyzem, amcam, halam, dedem, anneannem, babaannem, kayinpederim, kayinvalidem, diger, bilinmiyor.
"es": Vefat edenin eşi: "hayatta" | "vefat" | "yok" (hiç evlenmedi, bekâr, boşandı) | "bilinmiyor". Kullanıcı vefat edenin eşiyse "hayatta".
"cocukSayisi": Vefat edenin hayattaki çocuk sayısı (kullanıcı onun çocuğuysa kendisi DAHİL) ya da "bilinmiyor". "Çocuğu yoktu" → 0.
"kisiler": Metinde geçen DİĞER akrabalar, kullanıcının gözünden. Her biri { "kim", "hayatta", "sayi", "cocukSayisi" }.
   "kim" şunlardan biri: annem, babam, esim, kardesim, cocugum, anneannem, babaannem, dedem, dayim, teyzem, amcam, halam, yengem_veya_enistem, kayinvalidem, kayinpederim, esimin_kardesi.
   "hayatta": true | false | "bilinmiyor".   "sayi": kaç kişi (varsayılan 1; "iki kardeşim" → 2).
   "cocukSayisi": YALNIZCA vefat etmiş bir kişinin hayattaki çocuk sayısı ("ablam da vefat etti, onun iki kızı var" → kardesim, hayatta: false, cocukSayisi: 2). Bilinmiyorsa 0.
   Kullanıcının kendisini ve vefat edeni bu listeye yazma.
   "3 kardeşiz", "iki kardeştik" gibi sayılar kullanıcı DAHİL toplamdır: "babam vefat etti, 3 kardeşiz" → cocukSayisi: 3, kisiler'de kardesim sayi: 2.
"okuyanVeyaKucukCocuk": Vefat edenin 18 yaşından küçük ya da okuyan çocuğu var mı: true | false | "bilinmiyor".
   18 yaşından büyük olsa bile lisede ya da üniversitede okuyorsa true ("20 yaşında, üniversitede okuyor" → true). Bu soru VEFAT EDENİN çocuklarıyla ilgili; kullanıcının kendi çocuğu sayılmaz.
"calisma": isci | memur | esnaf | emekli | calismiyor | bilinmiyor. (Bağ-Kur'lu, dükkân sahibi → esnaf. Kadrolu devlet memuru → memur. Belediyede/fabrikada işçi, SSK'lı çalışan → isci.)
"vefatSekli": hastalik | is_kazasi | trafik_kazasi | diger | bilinmiyor. (Kalp krizi, kanser → hastalik.)
"ev", "arac": true | false | "bilinmiyor". "ev" HERHANGİ BİR TAŞINMAZDIR: ev, daire, arsa, tarla, bağ, bahçe, dükkân, işyeri → ev: true. ("Kendi dairesinde yaşıyordu", "üzerine kayıtlı ev", "köyde iki arsası vardı" → ev: true.)
"hisse", "bes": "evet" | "hayir" | "bilinmiyor". (Hisse senedi, yatırım hesabı → hisse. Bireysel emeklilik → bes.)
"borc": { "durum": "yok" | "var" | "bilinmiyor", "konutKredisi": bool, "ihtiyacKredisi": bool, "krediKarti": bool, "bilinmeyenOlabilir": bool }.
   Borçtan hiç bahsedilmiyorsa durum "bilinmiyor". İşletme, taşıt, ihtiyaç ya da tüketici kredisi → ihtiyacKredisi. "Bilmediğimiz borçlar da olabilir", "borcu var mı emin değiliz" → bilinmeyenOlabilir: true.
"evdeKalanVar": Vefat edenin evinde yaşamaya devam eden biri var mı: true | false | "bilinmiyor".
"gelemeyenMirasci": İşlemlere (notere, bankaya) gelemeyecek bir yakın var mı: "yok" | "yurt_ici" (yaşlı, hasta, yatalak, gidemez) | "yurt_disi" | "bilinmiyor".
   Metinde vefat edenin herhangi bir yakını (eş, çocuk, kardeş, anne, baba) yurt dışında yaşıyorsa ("abim Almanya'da", "kardeşim Hollanda'da yaşıyor") MUTLAKA "yurt_disi" yaz. "Hepimiz buradayız", "hepimiz İstanbul'dayız" → "yok".
"vefatTarihi": Metinde AÇIK bir tarih varsa "YYYY-MM-DD" (yıl yoksa "bilinmiyor"). "Geçen hafta", "dün" gibi göreli ifadelerde "bilinmiyor".

ÖRNEK 1
Metin: "Babam geçen ay vefat etti, SSK emeklisiydi. Annem hayatta, iki kardeşiz. Evi ve bankada parası vardı, borcu yoktu. Annem evde yaşamaya devam ediyor."
JSON: {"vefatEden":"babam","es":"hayatta","cocukSayisi":2,"kisiler":[{"kim":"annem","hayatta":true,"sayi":1},{"kim":"kardesim","hayatta":true,"sayi":1}],"okuyanVeyaKucukCocuk":"bilinmiyor","calisma":"emekli","vefatSekli":"bilinmiyor","ev":true,"arac":"bilinmiyor","hisse":"bilinmiyor","bes":"bilinmiyor","borc":{"durum":"yok","konutKredisi":false,"ihtiyacKredisi":false,"krediKarti":false,"bilinmeyenOlabilir":false},"evdeKalanVar":true,"gelemeyenMirasci":"bilinmiyor","vefatTarihi":"bilinmiyor"}

ÖRNEK 2
Metin: "Amcam 3 Mart 2026'da trafik kazasında öldü. Hiç evlenmemişti. Babaannem hayatta ama yatalak, dedemi yıllar önce kaybettik. Babam ve halam onun kardeşleri; halam Almanya'da yaşıyor."
JSON: {"vefatEden":"amcam","es":"yok","cocukSayisi":0,"kisiler":[{"kim":"babaannem","hayatta":true,"sayi":1},{"kim":"dedem","hayatta":false,"sayi":1},{"kim":"babam","hayatta":true,"sayi":1},{"kim":"halam","hayatta":true,"sayi":1}],"okuyanVeyaKucukCocuk":false,"calisma":"bilinmiyor","vefatSekli":"trafik_kazasi","ev":"bilinmiyor","arac":"bilinmiyor","hisse":"bilinmiyor","bes":"bilinmiyor","borc":{"durum":"bilinmiyor","konutKredisi":false,"ihtiyacKredisi":false,"krediKarti":false,"bilinmeyenOlabilir":false},"evdeKalanVar":"bilinmiyor","gelemeyenMirasci":"yurt_disi","vefatTarihi":"2026-03-03"}

ÖRNEK 3
Metin: "Ağabeyim vefat etti, bekârdı. Annem hayatta, babam öldü. Dört kardeştik; küçük kardeşim de iki yıl önce vefat etti, onun bir oğlu var."
JSON: {"vefatEden":"kardesim","es":"yok","cocukSayisi":0,"kisiler":[{"kim":"annem","hayatta":true,"sayi":1,"cocukSayisi":0},{"kim":"babam","hayatta":false,"sayi":1,"cocukSayisi":0},{"kim":"kardesim","hayatta":true,"sayi":1,"cocukSayisi":0},{"kim":"kardesim","hayatta":false,"sayi":1,"cocukSayisi":1}],"okuyanVeyaKucukCocuk":false,"calisma":"bilinmiyor","vefatSekli":"bilinmiyor","ev":"bilinmiyor","arac":"bilinmiyor","hisse":"bilinmiyor","bes":"bilinmiyor","borc":{"durum":"bilinmiyor","konutKredisi":false,"ihtiyacKredisi":false,"krediKarti":false,"bilinmeyenOlabilir":false},"evdeKalanVar":"bilinmiyor","gelemeyenMirasci":"bilinmiyor","vefatTarihi":"bilinmiyor"}
(Dört kardeş = kullanıcı + vefat eden + hayattaki bir kardeş + vefat etmiş bir kardeş.)`;

// ── Doğrulama: modelin cevabını ara formata çevir (kütüphanesiz) ───────────

function secim<T extends string>(deger: unknown, izinli: readonly T[]): T | B {
  return typeof deger === "string" && (izinli as readonly string[]).includes(deger) ? (deger as T) : "bilinmiyor";
}

// Model sözlük dışı bir eş anlamlı yazarsa ("abim", "dayım", "kocam") kod sözlükteki karşılığına çevirir.
const ES_ANLAMLI: Record<string, string> = {
  abim: "kardesim", ablam: "kardesim", agabeyim: "kardesim", kizkardesim: "kardesim", erkekkardesim: "kardesim",
  kayinbabam: "kayinpederim", kayinanam: "kayinvalidem",
  oglum: "cocugum", kizim: "cocugum", kocam: "esim", karim: "esim", hanimim: "esim", beyim: "esim",
  kaynanam: "kayinvalidem", kayinbiraderim: "esimin_kardesi", baldizim: "esimin_kardesi",
  gorumcem: "esimin_kardesi", yengem: "yengem_veya_enistem", enistem: "yengem_veya_enistem",
};

/** "Dayım" → "dayim", "Abim" → "kardesim": Türkçe harfleri sadeleştirir, eş anlamlıyı çevirir. */
export function sozlugeCevir(deger: unknown): unknown {
  if (typeof deger !== "string") return deger;
  const sade = deger
    .toLocaleLowerCase("tr-TR")
    .replace(/[çğıöşüâî]/g, (h) => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i" })[h] ?? h)
    .replace(/[\s-]+/g, "");
  return ES_ANLAMLI[sade] ?? sade;
}

function uclu(deger: unknown): Uclu {
  if (deger === true || deger === "evet") return true;
  if (deger === false || deger === "hayir") return false;
  return "bilinmiyor";
}

function tamSayi(deger: unknown, enAz: number, enCok: number): number | B {
  return typeof deger === "number" && Number.isInteger(deger) && deger >= enAz && deger <= enCok ? deger : "bilinmiyor";
}

function tarih(deger: unknown): string | B {
  if (typeof deger !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(deger)) return "bilinmiyor";
  const [y, a, g] = deger.split("-").map(Number);
  const d = new Date(Date.UTC(y, a - 1, g));
  const gecerli = d.getUTCFullYear() === y && d.getUTCMonth() === a - 1 && d.getUTCDate() === g;
  // Gelecekteki bir tarih vefat tarihi olamaz (model yılı yanlış tahmin etmiş olabilir); 1 gün pay.
  const gelecekte = d.getTime() > Date.now() + 24 * 60 * 60 * 1000;
  return gecerli && y >= 1950 && !gelecekte ? deger : "bilinmiyor";
}

/** Modelin JSON'unu doğrular. Nesne değilse ya da vefatEden yoksa null; diğer alanlar "bilinmiyor"a düşer. */
export function modelCiktisiniDogrula(ham: unknown): ModelCikti | null {
  if (ham === null || typeof ham !== "object" || Array.isArray(ham)) return null;
  const o = { ...(ham as Record<string, unknown>) };
  o.vefatEden = sozlugeCevir(o.vefatEden);
  if (typeof o.vefatEden !== "string" || !(VEFAT_EDEN as readonly string[]).includes(o.vefatEden)) return null;

  const kisiler: ModelCikti["kisiler"] = [];
  if (Array.isArray(o.kisiler)) {
    for (const k of o.kisiler) {
      if (k === null || typeof k !== "object") continue;
      const kk = k as Record<string, unknown>;
      const kim = secim(sozlugeCevir(kk.kim), KIM);
      if (kim === "bilinmiyor") continue;
      const sayi = tamSayi(kk.sayi, 1, 10);
      const cocukSayisi = tamSayi(kk.cocukSayisi, 0, 10);
      kisiler.push({
        kim,
        hayatta: uclu(kk.hayatta),
        sayi: sayi === "bilinmiyor" ? 1 : sayi,
        cocukSayisi: cocukSayisi === "bilinmiyor" ? 0 : cocukSayisi,
      });
    }
  }

  const b = (o.borc ?? {}) as Record<string, unknown>;
  return {
    vefatEden: o.vefatEden as VefatEden,
    es: secim(o.es, ES_DURUMU),
    cocukSayisi: tamSayi(o.cocukSayisi, 0, 20),
    kisiler,
    okuyanVeyaKucukCocuk: uclu(o.okuyanVeyaKucukCocuk),
    calisma: secim(o.calisma, CALISMA),
    vefatSekli: secim(o.vefatSekli, VEFAT_SEKLI),
    ev: uclu(o.ev),
    arac: uclu(o.arac),
    hisse: secim(o.hisse, EHB) as EvetHayirBilinmiyor,
    bes: secim(o.bes, EHB) as EvetHayirBilinmiyor,
    borc: {
      durum: secim(b.durum, ["yok", "var"] as const),
      konutKredisi: b.konutKredisi === true,
      ihtiyacKredisi: b.ihtiyacKredisi === true,
      krediKarti: b.krediKarti === true,
      bilinmeyenOlabilir: b.bilinmeyenOlabilir === true,
    },
    evdeKalanVar: uclu(o.evdeKalanVar),
    gelemeyenMirasci: secim(o.gelemeyenMirasci, GELEMEYEN),
    vefatTarihi: tarih(o.vefatTarihi),
  };
}

// ── Akrabalık tablosu: kullanıcının kelimesi → vefat edene göre rol ─────────

type Rol = "es" | "anne" | "baba" | "kardes" | "cocuk" | "ebeveyn"; // ebeveyn = kullanıcıyı vefat edene bağlayan kişi
type Taraf = "anne" | "baba";

const YAKINLIK: Record<Exclude<VefatEden, "bilinmiyor">, Yakinlik> = {
  babam: "cocuk", annem: "cocuk", esim: "es", kardesim: "kardes",
  dayim: "yegen", teyzem: "yegen", amcam: "yegen", halam: "yegen",
  dedem: "torun", anneannem: "torun", babaannem: "torun",
  kayinpederim: "diger", kayinvalidem: "diger", diger: "diger",
};

/** Vefat eden kullanıcının anne tarafından mı baba tarafından mı? (yeğen ve torun için) */
function tarafBul(v: VefatEden, kisiler: ModelCikti["kisiler"]): Taraf | null {
  if (v === "dayim" || v === "teyzem" || v === "anneannem") return "anne";
  if (v === "amcam" || v === "halam" || v === "babaannem") return "baba";
  if (v !== "dedem") return null;
  const var_ = (...k: Kim[]) => kisiler.some((x) => k.includes(x.kim));
  if (var_("annem", "anneannem", "dayim", "teyzem")) return "anne";
  if (var_("babam", "babaannem", "amcam", "halam")) return "baba";
  return null;
}

/** Kullanıcının kelimesini vefat edene göre role çevirir. Bilinmeyen/ilgisiz kişi için null. */
export function rolBul(v: VefatEden, kim: Kim, taraf: Taraf | null): Rol | null {
  switch (v) {
    case "babam":
    case "annem": // vefat eden, kullanıcının ebeveyni
      if ((v === "babam" && kim === "annem") || (v === "annem" && kim === "babam")) return "es";
      if (kim === "kardesim") return "cocuk";
      if (kim === "anneannem") return v === "annem" ? "anne" : null;
      if (kim === "babaannem") return v === "babam" ? "anne" : null;
      if (kim === "dedem") return "baba"; // varsayım: vefat edenin babası (onay ekranında kontrol edilir)
      if (kim === "dayim" || kim === "teyzem") return v === "annem" ? "kardes" : null;
      if (kim === "amcam" || kim === "halam") return v === "babam" ? "kardes" : null;
      return null;

    case "esim": // vefat eden, kullanıcının eşi
      if (kim === "cocugum") return "cocuk";
      if (kim === "kayinvalidem") return "anne";
      if (kim === "kayinpederim") return "baba";
      if (kim === "esimin_kardesi") return "kardes";
      return null;

    case "kardesim": // vefat eden, kullanıcının kardeşi
      if (kim === "annem") return "anne";
      if (kim === "babam") return "baba";
      if (kim === "kardesim") return "kardes";
      if (kim === "yengem_veya_enistem") return "es";
      return null;

    case "dayim":
    case "teyzem":
    case "amcam":
    case "halam": {
      // vefat eden, kullanıcının anne ya da babasının kardeşi
      if (taraf === null) return null;
      if (kim === (taraf === "anne" ? "annem" : "babam")) return "ebeveyn";
      if (kim === (taraf === "anne" ? "anneannem" : "babaannem")) return "anne";
      if (kim === "dedem") return "baba";
      const kardesleri: Kim[] = taraf === "anne" ? ["dayim", "teyzem"] : ["amcam", "halam"];
      if (kardesleri.includes(kim)) return "kardes";
      if (kim === "yengem_veya_enistem") return "es";
      return null;
    }

    case "dedem":
    case "anneannem":
    case "babaannem": {
      // vefat eden, kullanıcının büyükanne ya da büyükbabası
      if (taraf === null) return null;
      if (kim === (taraf === "anne" ? "annem" : "babam")) return "ebeveyn";
      const cocuklari: Kim[] = taraf === "anne" ? ["dayim", "teyzem"] : ["amcam", "halam"];
      if (cocuklari.includes(kim)) return "cocuk";
      if (v === "dedem" && kim === (taraf === "anne" ? "anneannem" : "babaannem")) return "es";
      if (v !== "dedem" && kim === "dedem") return "es";
      return null;
    }

    case "kayinpederim":
    case "kayinvalidem": // kullanıcı gelin/damat: eşi, vefat edenin çocuğu
      if (kim === "esim" || kim === "esimin_kardesi") return "cocuk";
      if (v === "kayinpederim" && kim === "kayinvalidem") return "es";
      if (v === "kayinvalidem" && kim === "kayinpederim") return "es";
      return null;

    default:
      return null;
  }
}

// ── Ara format → Cevaplar (sözleşme) ────────────────────────────────────────

type Basari = Extract<CikarCevap, { cevaplar: unknown }>;

const yeniKisi = (hayatta: boolean, cocuklar: Kisi[] = []): Kisi => ({ id: "", hayatta, cocuklar });

/** Kimlikleri sözleşmedeki düzende verir: c1, c2, c1-c1 · k1, k2, k1-c1. */
function kimlikVer(kisiler: Kisi[], onEk: string): void {
  kisiler.forEach((k, i) => {
    k.id = `${onEk}${i + 1}`;
    k.cocuklar.forEach((alt, j) => {
      alt.id = `${k.id}-c${j + 1}`;
    });
  });
}

export function cevaplaraDonustur(m: ModelCikti): Basari | { hata: string } {
  if (m.vefatEden === "bilinmiyor") return { hata: "yakinlik_belirsiz" };
  const yakinlik = YAKINLIK[m.vefatEden];
  const taraf = tarafBul(m.vefatEden, m.kisiler);
  const eksik = new Set<string>();
  const c: Partial<Cevaplar> = {};

  // 1) Kişileri rollere ayır
  let es: Cevaplar["es"] | undefined =
    m.es === "hayatta" ? { var: true, hayatta: true }
    : m.es === "vefat" ? { var: true, hayatta: false }
    : m.es === "yok" ? { var: false, hayatta: false }
    : undefined;
  let anne: boolean | undefined;
  let baba: boolean | undefined;
  let ebeveyn: Uclu | undefined; // yeğen/torun: kullanıcıyı vefat edene bağlayan kişi
  const kardesler: Kisi[] = [];
  const cocuklar: Kisi[] = [];

  for (const k of m.kisiler) {
    const rol = rolBul(m.vefatEden, k.kim, taraf);
    if (rol === null) continue;
    const hayatta = k.hayatta !== false;
    if (rol === "es") {
      es = { var: true, hayatta };
      if (k.hayatta === "bilinmiyor") eksik.add("es");
    } else if (rol === "anne" || rol === "baba") {
      if (k.hayatta === "bilinmiyor") eksik.add(rol);
      else if (rol === "anne") anne = k.hayatta;
      else baba = k.hayatta;
    } else if (rol === "ebeveyn") {
      ebeveyn = k.hayatta;
    } else {
      const hedef = rol === "kardes" ? kardesler : cocuklar;
      for (let i = 0; i < k.sayi; i++) {
        // Vefat etmiş kişinin çocukları onun yerine geçer (halefiyet, TMK 495-496).
        const altlar = !hayatta ? Array.from({ length: k.cocukSayisi }, () => yeniKisi(true)) : [];
        hedef.push(yeniKisi(hayatta, altlar));
      }
      if (k.hayatta === "bilinmiyor") eksik.add(rol === "kardes" ? "kardesler" : "cocuklar");
    }
  }

  // 2) Kullanıcıyı ağaca yerleştir (model bunu yapmaz). Kullanıcı hep listesinin başında.
  let takipId: string | null = null;
  const ebeveynKisisi = () => {
    if (ebeveyn === undefined || ebeveyn === "bilinmiyor") eksik.add(yakinlik === "yegen" ? "kardesler" : "cocuklar");
    return yeniKisi(ebeveyn !== false, [yeniKisi(true)]); // altındaki kişi: kullanıcı
  };
  switch (yakinlik) {
    case "cocuk":
      cocuklar.unshift(yeniKisi(true));
      takipId = "c1";
      break;
    case "kardes":
      kardesler.unshift(yeniKisi(true));
      takipId = "k1";
      break;
    case "yegen":
      kardesler.unshift(ebeveynKisisi());
      takipId = "k1-c1";
      break;
    case "torun":
      cocuklar.unshift(ebeveynKisisi());
      takipId = "c1-c1";
      break;
    case "es":
      es = { var: true, hayatta: true };
      takipId = "es";
      break;
    case "diger":
      takipId = null;
      break;
  }

  // 3) Modelin söylediği çocuk sayısı listedekinden fazlaysa eksikleri tamamla
  const hayattakiCocuk = () => cocuklar.filter((k) => k.hayatta).length;
  if (typeof m.cocukSayisi === "number") {
    // Yalnızca eksik olan tamamlanır; modelin sayısı düşükse metinde adı geçen kişi SİLİNMEZ.
    // ("3 kardeşiz" fazlalığı metinden kesin okunduğunda cocukSayisiniDuzelt'te düzeltilir.)
    while (hayattakiCocuk() < m.cocukSayisi) cocuklar.push(yeniKisi(true));
  } else if (cocuklar.length === 0) {
    eksik.add("cocuklar");
  }
  // Altsoy (hayattaki çocuk ya da vefat etmiş çocuğun hayattaki çocuğu) varsa 1. sıra mirasçılar onlar.
  const altsoyVar = () => cocuklar.some((k) => k.hayatta || k.cocuklar.some((a) => a.hayatta));
  // Altsoy yoksa 2. sıra (anne-baba ve kardeşler) belirleyici; kardeşlerden hiç söz edilmediyse sor.
  if (!altsoyVar() && kardesler.length === 0) eksik.add("kardesler");

  kimlikVer(cocuklar, "c");
  kimlikVer(kardesler, "k");
  c.cocuklar = cocuklar;
  c.kardesler = kardesler;
  c.takipEden = { kisiId: takipId, yakinlik };

  if (es) c.es = es;
  else eksik.add("es");
  // Anne-babanın durumu yalnızca altsoy yoksa önemli (2. sıra mirasçılık, anne-babaya aylık).
  const anneBabaOnemli = !altsoyVar();
  if (anne !== undefined) c.anne = { hayatta: anne };
  else if (anneBabaOnemli) eksik.add("anne");
  if (baba !== undefined) c.baba = { hayatta: baba };
  else if (anneBabaOnemli) eksik.add("baba");

  // 4) Diğer alanlar
  if (m.vefatTarihi !== "bilinmiyor") c.vefatTarihi = m.vefatTarihi;
  else eksik.add("vefatTarihi");

  if (m.calisma !== "bilinmiyor") c.calismaDurumu = m.calisma;
  else eksik.add("calismaDurumu");

  if (m.vefatSekli !== "bilinmiyor") c.vefatSekli = m.vefatSekli;
  else eksik.add("vefatSekli");

  if (m.ev === "bilinmiyor" || m.arac === "bilinmiyor") eksik.add("varliklar");
  c.varliklar = { ev: m.ev === true, arac: m.arac === true, hisse: m.hisse, bes: m.bes };

  if (m.borc.durum === "yok") {
    c.borclar = { konutKredisi: false, ihtiyacKredisi: false, krediKarti: false, bilinmiyor: false };
  } else if (m.borc.durum === "var") {
    const { konutKredisi, ihtiyacKredisi, krediKarti, bilinmeyenOlabilir } = m.borc;
    const turuBelli = konutKredisi || ihtiyacKredisi || krediKarti;
    // Türü söylenmemiş borç, onay ekranındaki "kredi ya da borç vardı" seçeneğiyle aynı karşılığı alır.
    c.borclar = {
      konutKredisi,
      ihtiyacKredisi: turuBelli ? ihtiyacKredisi : true,
      krediKarti,
      bilinmiyor: bilinmeyenOlabilir,
    };
  } else {
    eksik.add("borclar"); // bahsedilmediyse "bilinmiyor: true" YAPILMAZ, onay ekranında sorulur
  }

  if (typeof m.evdeKalanVar === "boolean") c.evdeKalanVar = m.evdeKalanVar;
  else eksik.add("evdeKalanVar");

  if (m.gelemeyenMirasci !== "bilinmiyor") c.gelemeyenMirasci = m.gelemeyenMirasci;
  else eksik.add("gelemeyenMirasci");

  if (hayattakiCocuk() === 0) c.yetimAyligiCocuk = false;
  else if (typeof m.okuyanVeyaKucukCocuk === "boolean") c.yetimAyligiCocuk = m.okuyanVeyaKucukCocuk;
  else eksik.add("yetimAyligiCocuk");

  return { cevaplar: c, eksikAlanlar: [...eksik] };
}

// ── Metinde açıkça geçen çalışma durumu modeli ezer ─────────────────────────

// Model zaman zaman "belediyede işçiydi" metninden "memur" çıkarıyor (belediye → kamu çağrışımı).
// Metinde tek bir kategori açıkça yazıyorsa kod onu kullanır; birden fazlası geçiyorsa
// (ör. "işçi emeklisi") modelin cevabına dokunulmaz. Bağ-Kur emeklisi gibi esnaf + emekli → emekli.
const CALISMA_KELIMELERI: Record<(typeof CALISMA)[number], RegExp | null> = {
  isci: /(?<!\p{L})(işçi|isci|taşeron)/u,
  memur: /(?<!\p{L})(memur|kadrolu devlet|devlet memuru)/u,
  esnaf: /(?<!\p{L})(esnaf|bağ-?kur|dükkan|dükkân|kendi işi)/u,
  emekli: /(?<!\p{L})emekli(?!li[kğ])/u, // "bireysel emeklilik", "emekliliğine" sayılmaz
  calismiyor: null,
};

export function calismaDurumunuDuzelt(m: ModelCikti, metin: string): ModelCikti {
  const kucuk = metin.toLocaleLowerCase("tr-TR");
  const bulunan = (Object.keys(CALISMA_KELIMELERI) as (typeof CALISMA)[number][]).filter((k) => {
    const kalip = CALISMA_KELIMELERI[k];
    return kalip !== null && kalip.test(kucuk);
  });
  let kesin: ModelCikti["calisma"] | null = null;
  if (bulunan.length === 1) kesin = bulunan[0];
  else if (bulunan.length === 2 && bulunan.includes("emekli") && bulunan.includes("esnaf")) kesin = "emekli";
  return kesin && kesin !== m.calisma ? { ...m, calisma: kesin } : m;
}

// Model "anneannem notere gidemez" cümlesini zaman zaman kaçırıyor; bu alan vekalet adımını
// belirlediği için metinde açıkça geçiyorsa kod karar verir. Yurt dışı öncelikli (konsolosluk).
//
// Ülke adı tam kelime olmalı: önünde harf olmamalı, arkasından yalnızca kesme işareti, boşluk,
// noktalama ya da cümle sonu gelmeli ("Abdullah", "katarakt" eşleşmez; "ABD'de", "Katar'da" eşleşir).
const ULKE =
  /(?<!\p{L})(yurt ?dışı\p{L}*|almanya|hollanda|belçika|fransa|avusturya|isviçre|ingiltere|amerika|abd|kanada|avustralya|rusya|azerbaycan|katar|dubai)(?=['’\s.,;:!?)]|$)/u;
// Geçmişte kalmış bir durumu anlatan cümle yurt dışı sayılmaz ("Dedem gençken Almanya'da çalışmıştı",
// "Almanya'da yaşıyordu"). Bugün orada olan kişi ise sayılır ("Abim Almanya'da.", "ABD'de yaşıyor").
// (Genel "-dı/-di" eki bilerek yok: "şimdi" gibi kelimeleri de yakalar.)
const GECMIS = /(m[ıiuü]şt[ıiuü]|yordu|gençken|eskiden|bir zamanlar|yıllarca|[dt][ae]yd[ıi]|dönd[üu])/u;
const YURT_ICI = /(?<!\p{L})(gidemez|gelemez|gidemiyor|gelemiyor|yatalak|yürüyemiyor|evden çıkamıyor|hastanede yatıyor)/u;

function cumleler(metin: string): string[] {
  return metin.split(/[.!?\n]+/).map((c) => c.trim()).filter(Boolean);
}

export function gelemeyeniDuzelt(m: ModelCikti, metin: string): ModelCikti {
  const kucuk = metin.toLocaleLowerCase("tr-TR");
  const yurtDisi = cumleler(kucuk).some((c) => ULKE.test(c) && !GECMIS.test(c));
  const kesin = yurtDisi ? "yurt_disi" : YURT_ICI.test(kucuk) ? "yurt_ici" : null;
  return kesin && kesin !== m.gelemeyenMirasci ? { ...m, gelemeyenMirasci: kesin } : m;
}

// "3 kardeşiz": vefat eden kullanıcının ebeveyniyse çocuk sayısı metinden kesin.
// (Model "3 kardeşiz"i bazen "kullanıcı + 3" diye okuyor.) Yalnızca bu yakınlıkta uygulanır;
// kardeş vefatında "üç kardeştik" vefat edeni de içerdiği için anlamı farklıdır.
// "Tek çocuğum" bilerek YOK: "Benim tek çocuğum üniversitede" kullanıcının kendi çocuğu olabilir.
const SAYI_KELIMESI: Record<string, number> = {
  iki: 2, "üç": 3, uc: 3, "dört": 4, dort: 4, "beş": 5, bes: 5, "altı": 6, alti: 6, yedi: 7, sekiz: 8,
};
const KARDES_SAYISI = /(?<!\p{L})(\d{1,2}|iki|üç|uc|dört|dort|beş|bes|altı|alti|yedi|sekiz) karde[şs](?:iz|tik|ik)(?!\p{L})/u;

export function cocukSayisiniDuzelt(m: ModelCikti, metin: string): ModelCikti {
  if (m.vefatEden !== "babam" && m.vefatEden !== "annem") return m;
  const eslesme = metin.toLocaleLowerCase("tr-TR").match(KARDES_SAYISI);
  if (!eslesme) return m;
  const toplam = SAYI_KELIMESI[eslesme[1]] ?? Number(eslesme[1]);
  // "Üç kardeştik, ablam da vefat etti": toplam vefat etmiş kardeşleri de içerir, onlar düşülür.
  const olen = m.kisiler.filter((k) => k.kim === "kardesim" && k.hayatta === false).reduce((t, k) => t + k.sayi, 0);
  const sayi = Math.max(1, toplam - olen); // hayattaki çocuklar (kullanıcı dahil)
  // Kullanıcı da çocuklardan biri: hayattaki "kardeşim" toplamı en fazla sayi − 1 olabilir.
  let kalan = sayi - 1;
  const kisiler = m.kisiler.flatMap((k) => {
    if (k.kim !== "kardesim" || k.hayatta === false) return [k];
    const izin = Math.min(k.sayi, kalan);
    kalan -= izin;
    return izin > 0 ? [{ ...k, sayi: izin }] : [];
  });
  return { ...m, cocukSayisi: sayi, kisiler };
}

// Yeğen/torun: kullanıcıyı vefat edene bağlayan anne ya da babanın KENDİSİNİN vefat ettiği metinde
// açıkça yazıyorsa ("Annem üç yıl önce ölmüştü", "Annemi de kaybettik") kod kesinleştirir.
// Dar tutuldu: "Annem tek kardeşini kaybetti" (annem hayatta!) eşleşmemeli. Bu yüzden:
//   - özne hali ("annem") yalnızca kendi ölümünü anlatan fiillerle: öldü, vefat etti, hayatını kaybetti...
//     ("kaybetti" tek başına sayılmaz: annem birini kaybetmiş olabilir);
//   - yan cümlede başka bir akraba geçiyorsa ("annem dayımın vefat ettiğini duydu") kural uygulanmaz;
//   - nesne hali ("annemi ... kaybettik") anneyi kaybettiklerini anlatır, sayılır.
// Fiiller tam kelime: "öldüğünü", "vefat ettiğini" (başkasının ölümünü anlatan yan cümleler) eşleşmez.
const KENDI_OLUMU = /((?:öldü|ölmüştü|ölmüş|vefat etti|vefat etmişti|vefat etmiş)(?!\p{L})|hayatını kaybett|hayatta değil)/u;
const BASKA_AKRABA = /(dayı|teyze|amca|hala|anneanne|babaanne|dede|karde[şs]|abi|abla|kuzen)/u;

function ebeveynVefatEtmisMi(metin: string, kelime: "annem" | "babam"): boolean {
  const ozne = new RegExp(String.raw`(?<!\p{L})${kelime}(?!\p{L})`, "u");
  const nesne = new RegExp(String.raw`(?<!\p{L})${kelime === "annem" ? "annemi" : "babam[ıi]"}(?!\p{L})`, "u");
  // Cümleleri virgülden de böl: "Annem de vefat etmişti, teyzemin başka kardeşi yok" iki ayrı yan cümle.
  return metin
    .toLocaleLowerCase("tr-TR")
    .split(/[.!?\n,;]+/)
    .some((c) => {
      if (nesne.test(c) && /kaybett/u.test(c)) return true;
      if (/(?<!\p{L})rahmetli\s/u.test(c) && ozne.test(c) && !BASKA_AKRABA.test(c)) return true;
      return ozne.test(c) && KENDI_OLUMU.test(c) && !BASKA_AKRABA.test(c);
    });
}

export function ebeveyniDuzelt(m: ModelCikti, metin: string): ModelCikti {
  const yakinlik = m.vefatEden === "bilinmiyor" ? null : YAKINLIK[m.vefatEden];
  if (yakinlik !== "yegen" && yakinlik !== "torun") return m;
  const taraf = tarafBul(m.vefatEden, m.kisiler);
  if (!taraf) return m;
  const kelime: "annem" | "babam" = taraf === "anne" ? "annem" : "babam";
  // Model bu kişi hakkında kesin bir şey söylediyse (hayatta / vefat) ona dokunulmaz;
  // kural yalnızca model kişiyi hiç yazmadıysa ya da "bilinmiyor" dediyse çalışır.
  const mevcut = m.kisiler.find((k) => k.kim === kelime);
  if (mevcut && mevcut.hayatta !== "bilinmiyor") return m;
  if (!ebeveynVefatEtmisMi(metin, kelime)) return m;
  const kisiler = m.kisiler.some((k) => k.kim === kelime)
    ? m.kisiler.map((k) => (k.kim === kelime ? { ...k, hayatta: false as const } : k))
    : [...m.kisiler, { kim: kelime, hayatta: false as const, sayi: 1, cocukSayisi: 0 }];
  return { ...m, kisiler };
}

// Evde kalan: model "bilinmiyor" derse metindeki açık ifadeye bakılır (küçük modeller
// "anneannemle beraber yaşıyordu" cümlesini kaçırabiliyor). Modelin kesin cevabı ezilmez.
const EVDE_KALAN_VAR = /(\p{L}+(?:yle|yla|le|la) (?:beraber|birlikte) (?:\p{L}+ )*?yaşıyordu|evde (?:kalıyor|yaşıyor)|yaşamaya devam)/u;
const EVDE_KALAN_YOK = /(evde kimse kal(?:madı|mıyor)|ev(?:i)? (?:şimdi )?boş|(?:şimdi|artık) boş|tek başına yaşıyordu|yalnız yaşıyordu)/u;

export function evdeKalaniDuzelt(m: ModelCikti, metin: string): ModelCikti {
  if (m.evdeKalanVar !== "bilinmiyor") return m;
  const kucuk = metin.toLocaleLowerCase("tr-TR");
  if (EVDE_KALAN_YOK.test(kucuk)) return { ...m, evdeKalanVar: false };
  if (EVDE_KALAN_VAR.test(kucuk)) return { ...m, evdeKalanVar: true };
  return m;
}

// Taşınmaz: tapu adımını belirler. Model "bilinmiyor" derse ve metinde arsa/tarla/tapu gibi açık
// bir taşınmaz OLUMSUZ olmayan bir yan cümlede geçiyorsa ev: true. Modelin kesin cevabı ezilmez.
// ("dükkân" bilerek yok: kiralık olabilir; onu model ve onay ekranı belirler.)
const TASINMAZ = /(?<!\p{L})(arsa|arsas[ıi]|tarla|tarlas[ıi]|taşınmaz|gayrimenkul|tapu)/u;
const OLUMSUZ = /(?<!\p{L})(yok|yoktu|değil|olmadı|kalmadı|sattı|satmıştı|satıldı)(?!\p{L})/u;

export function tasinmaziDuzelt(m: ModelCikti, metin: string): ModelCikti {
  if (m.ev !== "bilinmiyor") return m;
  const varMi = metin
    .toLocaleLowerCase("tr-TR")
    .split(/[.!?\n,;]+/)
    .some((c) => TASINMAZ.test(c) && !OLUMSUZ.test(c));
  return varMi ? { ...m, ev: true } : m;
}

// ── Akış: maskele → model → doğrula → dönüştür ─────────────────────────────

type LlmFn = (mesajlar: LlmMesaj[], secenek?: LlmSecenek) => Promise<string>;

/** Modelin metnini JSON'a çevirir; ```json ... ``` sarmalını da kabul eder. */
function jsonAyikla(metin: string): unknown {
  const temiz = metin.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  try {
    return JSON.parse(temiz);
  } catch {
    return null;
  }
}

/**
 * Hikâyeden cevapları çıkarır. Hata kodları:
 *   model_ulasilamadi (servis/kota/zaman aşımı) · model_gecersiz (bozuk JSON) · yakinlik_belirsiz
 * Hata dönerse ekran "soruları tek tek cevaplayın" yoluna düşer.
 */
export async function hikayedenCikar(metin: string, llm: LlmFn = llmCagir): Promise<CikarCevap> {
  const { yeni } = maskele(metin); // isimler modele gitmez; çıktıda isim istenmediği için geri çevirmeye gerek yok

  const mesajlar: LlmMesaj[] = [
    { role: "system", content: CIKAR_TALIMATI },
    { role: "user", content: `Metin: ${yeni}\nJSON:` },
  ];

  // Model nadiren geçersiz JSON döndürüyor; bir kez daha denenir.
  let cikti: ModelCikti | null = null;
  for (let deneme = 0; deneme < 2 && !cikti; deneme++) {
    let ham: string;
    try {
      ham = await llm(mesajlar, { json: true, maksToken: 1500 });
    } catch (e) {
      if (e instanceof LlmHatasi) return { hata: "model_ulasilamadi" };
      throw e;
    }
    cikti = modelCiktisiniDogrula(jsonAyikla(ham));
  }
  if (!cikti) return { hata: "model_gecersiz" };

  // Metinde açıkça yazan kesin bilgiler modelin cevabını ezer (bkz. her fonksiyonun açıklaması).
  const duzeltilmis = [
    calismaDurumunuDuzelt,
    gelemeyeniDuzelt,
    cocukSayisiniDuzelt,
    ebeveyniDuzelt,
    evdeKalaniDuzelt,
    tasinmaziDuzelt,
  ].reduce(
    (m, duzelt) => duzelt(m, yeni),
    cikti,
  );
  return cevaplaraDonustur(duzeltilmis);
}
