// Sahibi: Mert Can (B: Ekranlar)
// Soru akışının basit cevaplarından (FormCevaplari) sözleşmedeki aile ağacını (Cevaplar) kurar.
// Kullanıcıyı ağaçta doğru yere koyar: yeğense bir kardeşin çocuğu, torunsa bir çocuğun çocuğu.

import type { Cevaplar, EvetHayirBilinmiyor, Kisi, Yakinlik } from "./tipler";

export type FormCevaplari = {
  vefatTarihi: string;
  yakinlik: Yakinlik;
  es: "yok" | "hayatta" | "vefat";
  // Hayattaki çocuklar. Kullanıcı çocuksa kendisi de dahil.
  // Kullanıcı torunsa, kullanıcının anne/babası HARİÇ diğer çocuklar.
  cocukSayisi: number;
  anneHayatta: boolean;
  babaHayatta: boolean;
  // Hayattaki kardeşler. Kullanıcı kardeşse kendisi de dahil.
  // Kullanıcı yeğense, kullanıcının anne/babası HARİÇ diğer hayattaki kardeşler.
  // (MVP: vefat etmiş ama çocuğu olan kardeşler soru akışında sorulmaz; noter netleştirir.)
  kardesSayisi: number;
  // Yeğen/torun için: kullanıcıyı vefat edene bağlayan anne/baba hayatta mı?
  ebeveynHayatta: boolean;
  calismaDurumu: Cevaplar["calismaDurumu"];
  vefatSekli: Cevaplar["vefatSekli"];
  varliklar: { ev: boolean; arac: boolean; hisse: EvetHayirBilinmiyor; bes: EvetHayirBilinmiyor };
  borclar: Cevaplar["borclar"];
  evdeKalanVar: boolean;
  gelemeyenMirasci: Cevaplar["gelemeyenMirasci"];
  yetimAyligiCocuk: boolean;
};

export const BOS_FORM: FormCevaplari = {
  vefatTarihi: "",
  yakinlik: "cocuk",
  es: "yok",
  cocukSayisi: 0,
  anneHayatta: false,
  babaHayatta: false,
  kardesSayisi: 0,
  ebeveynHayatta: true,
  calismaDurumu: "emekli",
  vefatSekli: "hastalik",
  varliklar: { ev: false, arac: false, hisse: "bilinmiyor", bes: "bilinmiyor" },
  borclar: { konutKredisi: false, ihtiyacKredisi: false, krediKarti: false, bilinmiyor: false },
  evdeKalanVar: false,
  gelemeyenMirasci: "yok",
  yetimAyligiCocuk: false,
};

const kisi = (id: string, hayatta = true, cocuklar: Kisi[] = []): Kisi => ({ id, hayatta, cocuklar });
const sirali = (onEk: string, n: number): Kisi[] => Array.from({ length: n }, (_, i) => kisi(`${onEk}${i + 1}`));

export function formdanCevaplar(f: FormCevaplari): Cevaplar {
  let cocuklar: Kisi[];
  let kardesler: Kisi[];
  let takipEdenId: string | null = null;

  switch (f.yakinlik) {
    case "cocuk":
      cocuklar = sirali("c", Math.max(1, f.cocukSayisi));
      takipEdenId = "c1";
      break;
    case "torun":
      cocuklar = [kisi("c0", f.ebeveynHayatta, [kisi("c0-t1")]), ...sirali("c", f.cocukSayisi)];
      takipEdenId = "c0-t1";
      break;
    default:
      cocuklar = sirali("c", f.cocukSayisi);
  }

  switch (f.yakinlik) {
    case "kardes":
      kardesler = sirali("k", Math.max(1, f.kardesSayisi));
      takipEdenId = "k1";
      break;
    case "yegen":
      kardesler = [kisi("k0", f.ebeveynHayatta, [kisi("k0-c1")]), ...sirali("k", f.kardesSayisi)];
      takipEdenId = "k0-c1";
      break;
    default:
      kardesler = sirali("k", f.kardesSayisi);
  }

  const esVar = f.es !== "yok" || f.yakinlik === "es";
  if (f.yakinlik === "es") takipEdenId = "es";

  return {
    vefatTarihi: f.vefatTarihi,
    es: { var: esVar, hayatta: f.yakinlik === "es" ? true : f.es === "hayatta" },
    cocuklar,
    anne: { hayatta: f.anneHayatta },
    baba: { hayatta: f.babaHayatta },
    kardesler,
    takipEden: { kisiId: takipEdenId, yakinlik: f.yakinlik },
    calismaDurumu: f.calismaDurumu,
    vefatSekli: f.vefatSekli,
    varliklar: { ...f.varliklar },
    borclar: { ...f.borclar },
    evdeKalanVar: f.evdeKalanVar,
    gelemeyenMirasci: f.gelemeyenMirasci,
    yetimAyligiCocuk: f.yetimAyligiCocuk,
  };
}

export type IsimAlani = { kisiId: string; etiket: string };

// Onay ekranında adı sorulacak kişiler: vefat eden, hayattaki olası mirasçılar ve kullanıcı.
export function kisiListesi(c: Cevaplar): IsimAlani[] {
  const siz = (id: string, etiket: string) => (id === c.takipEden.kisiId ? `${etiket} (siz)` : etiket);
  const liste: IsimAlani[] = [{ kisiId: "vefat", etiket: "Vefat eden" }];

  if (c.es.var && c.es.hayatta) liste.push({ kisiId: "es", etiket: siz("es", "Eşi") });
  if (c.anne.hayatta) liste.push({ kisiId: "anne", etiket: "Annesi" });
  if (c.baba.hayatta) liste.push({ kisiId: "baba", etiket: "Babası" });

  const grup = (kisiler: Kisi[], tekil: string, altEtiket: string) => {
    kisiler.forEach((k, i) => {
      const etiket = kisiler.length > 1 ? `${i + 1}. ${tekil.toLocaleLowerCase("tr-TR")}` : tekil;
      if (k.hayatta) liste.push({ kisiId: k.id, etiket: siz(k.id, etiket) });
      for (const alt of k.cocuklar) {
        // Alt kuşak, ebeveyn vefat etmişse mirasçı olabilir; kullanıcıysa da adı sorulur.
        if (alt.hayatta && (!k.hayatta || alt.id === c.takipEden.kisiId)) {
          liste.push({ kisiId: alt.id, etiket: siz(alt.id, altEtiket) });
        }
      }
    });
  };
  grup(c.cocuklar, "Çocuğu", "Torunu");
  grup(c.kardesler, "Kardeşi", "Kardeşinin çocuğu");

  if (c.takipEden.kisiId === null) liste.push({ kisiId: "takip", etiket: "Sizin adınız" });
  return liste;
}

// Girilen isimleri ağaca işler. Boş bırakılanlara dokunmaz. Orijinali değiştirmez.
export function isimleriUygula(c: Cevaplar, isimler: Record<string, string>): Cevaplar {
  const yeni: Cevaplar = structuredClone(c);
  const ad = (id: string) => {
    const v = isimler[id]?.trim();
    return v ? v : undefined;
  };

  if (ad("vefat")) yeni.vefatEdenAdi = ad("vefat");
  if (ad("es")) yeni.es.ad = ad("es");
  if (ad("anne")) yeni.anne.ad = ad("anne");
  if (ad("baba")) yeni.baba.ad = ad("baba");

  const isle = (kisiler: Kisi[]) => {
    for (const k of kisiler) {
      if (ad(k.id)) k.ad = ad(k.id);
      isle(k.cocuklar);
    }
  };
  isle(yeni.cocuklar);
  isle(yeni.kardesler);

  const takipId = yeni.takipEden.kisiId ?? "takip";
  if (ad(takipId)) yeni.takipEden.ad = ad(takipId);
  return yeni;
}

// Liste ekranı: bir mirasçının vefat edenden ÖNCE vefat ettiği sonradan öğrenildiğinde.
// O kişinin payı kurallarla altsoyuna (halefiyet) ya da diğer mirasçılara geçer. Orijinali değiştirmez.
export function oncedenVefatEtti(c: Cevaplar, kisiId: string): Cevaplar {
  const yeni: Cevaplar = structuredClone(c);
  if (kisiId === "es") yeni.es.hayatta = false;
  else if (kisiId === "anne") yeni.anne.hayatta = false;
  else if (kisiId === "baba") yeni.baba.hayatta = false;
  else {
    const isle = (kisiler: Kisi[]) => {
      for (const k of kisiler) {
        if (k.id === kisiId) k.hayatta = false;
        isle(k.cocuklar);
      }
    };
    isle(yeni.cocuklar);
    isle(yeni.kardesler);
  }
  return yeni;
}

// Ağaçtaki kişinin kayıtlı çocuğu var mı? (es/anne/baba için false)
export function kayitliCocuguVar(c: Cevaplar, kisiId: string): boolean {
  const bul = (kisiler: Kisi[]): Kisi | undefined => {
    for (const k of kisiler) {
      if (k.id === kisiId) return k;
      const alt = bul(k.cocuklar);
      if (alt) return alt;
    }
  };
  return (bul(c.cocuklar) ?? bul(c.kardesler))?.cocuklar.length ? true : false;
}
