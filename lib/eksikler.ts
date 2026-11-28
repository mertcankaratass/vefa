// Sahibi: Mert Can (B: Ekranlar)
// "Anlatarak başla" yolunda yapay zekânın bulamadığı alanlar (eksikAlanlar) onay ekranında sorulur.
// Bu dosya, sorulacak alanları ve verilen cevapları ağaca işlemeyi tutar. Orijinali değiştirmez.

import type { Cevaplar, EvetHayirBilinmiyor, Kisi } from "./tipler";

// API'nin döndürebildiği eksik alanlar, ekranda sorulma sırasıyla
export const SORULABILEN_ALANLAR = [
  "vefatTarihi",
  "es",
  "cocuklar",
  "anne",
  "baba",
  "kardesler",
  "calismaDurumu",
  "vefatSekli",
  "varliklar",
  "borclar",
  "evdeKalanVar",
  "gelemeyenMirasci",
  "yetimAyligiCocuk",
] as const;
export type SorulabilenAlan = (typeof SORULABILEN_ALANLAR)[number];

export type EksikCevaplar = {
  vefatTarihi?: string;
  es?: "yok" | "hayatta" | "vefat";
  anne?: boolean;
  baba?: boolean;
  // Ağaçta zaten olanlara ek olarak hayattaki çocuk / kardeş sayısı
  // (kullanıcı ve kullanıcının anne-babası zaten ağaçta, onlar sayılmaz)
  digerCocukSayisi?: number;
  digerKardesSayisi?: number;
  calismaDurumu?: Cevaplar["calismaDurumu"];
  vefatSekli?: Cevaplar["vefatSekli"];
  ev?: boolean;
  arac?: boolean;
  hisse?: EvetHayirBilinmiyor;
  bes?: EvetHayirBilinmiyor;
  borc?: "yok" | "var" | "bilinmiyor";
  evdeKalanVar?: boolean;
  gelemeyenMirasci?: Cevaplar["gelemeyenMirasci"];
  yetimAyligiCocuk?: boolean;
};

/** API'den gelen eksik alan listesinden ekranda sorulacakları, sabit sırayla döndürür. */
export function sorulacakAlanlar(eksikAlanlar: string[]): SorulabilenAlan[] {
  return SORULABILEN_ALANLAR.filter((a) => eksikAlanlar.includes(a));
}

/**
 * Yapay zekânın hiç bilgi vermediği ama mirası etkilemediği için sormadığı alanlar.
 * Ekran bunların varsayılan değerini ("Annesi vefat etmiş", "Kardeşi yok") gerçek bir bilgi
 * gibi özette göstermez.
 */
export function bilinmeyenAlanlar(kismi: Partial<Cevaplar>, eksikAlanlar: string[]): string[] {
  const b: string[] = [];
  for (const alan of ["es", "anne", "baba"] as const) if (kismi[alan] === undefined) b.push(alan);
  const hayattaCocukVar = (kismi.cocuklar ?? []).some((k) => k.hayatta);
  if (hayattaCocukVar && (kismi.kardesler ?? []).length === 0) b.push("kardesler");
  return b.filter((a) => !eksikAlanlar.includes(a));
}

// Her sorulan alan, EksikCevaplar'daki hangi cevap(lar)la tamamlanır?
const GEREKEN: Record<SorulabilenAlan, (keyof EksikCevaplar)[]> = {
  vefatTarihi: ["vefatTarihi"],
  es: ["es"],
  cocuklar: ["digerCocukSayisi"],
  anne: ["anne"],
  baba: ["baba"],
  kardesler: ["digerKardesSayisi"],
  calismaDurumu: ["calismaDurumu"],
  vefatSekli: ["vefatSekli"],
  varliklar: ["ev", "arac"],
  borclar: ["borc"],
  evdeKalanVar: ["evdeKalanVar"],
  gelemeyenMirasci: ["gelemeyenMirasci"],
  yetimAyligiCocuk: ["yetimAyligiCocuk"],
};

export function tumuCevaplandiMi(alanlar: SorulabilenAlan[], e: EksikCevaplar): boolean {
  return alanlar.every((a) => GEREKEN[a].every((k) => e[k] !== undefined && e[k] !== ""));
}

// "k1", "k2" gibi üst düzey kimliklerden sonrakini bulur ("k1-c1" gibi alt kimlikler sayılmaz).
function ekle(kisiler: Kisi[], onEk: string, adet: number): Kisi[] {
  const enBuyuk = kisiler.reduce((m, k) => {
    const s = new RegExp(`^${onEk}(\\d+)$`).exec(k.id);
    return s ? Math.max(m, Number(s[1])) : m;
  }, 0);
  const yeniler = Array.from({ length: adet }, (_, i) => ({ id: `${onEk}${enBuyuk + i + 1}`, hayatta: true, cocuklar: [] }));
  return [...kisiler, ...yeniler];
}

/** Onay ekranında verilen cevapları cevaplara işler. Cevaplanmayan alanlara dokunmaz. */
export function eksikleriUygula(c: Cevaplar, e: EksikCevaplar): Cevaplar {
  const y: Cevaplar = structuredClone(c);

  if (e.vefatTarihi) y.vefatTarihi = e.vefatTarihi;
  if (e.es) y.es = { ...y.es, var: e.es !== "yok", hayatta: e.es === "hayatta" };
  if (e.anne !== undefined) y.anne = { ...y.anne, hayatta: e.anne };
  if (e.baba !== undefined) y.baba = { ...y.baba, hayatta: e.baba };
  if (e.digerCocukSayisi) y.cocuklar = ekle(y.cocuklar, "c", e.digerCocukSayisi);
  if (e.digerKardesSayisi) y.kardesler = ekle(y.kardesler, "k", e.digerKardesSayisi);
  if (e.calismaDurumu) y.calismaDurumu = e.calismaDurumu;
  if (e.vefatSekli) y.vefatSekli = e.vefatSekli;
  if (e.ev !== undefined) y.varliklar = { ...y.varliklar, ev: e.ev };
  if (e.arac !== undefined) y.varliklar = { ...y.varliklar, arac: e.arac };
  if (e.hisse) y.varliklar = { ...y.varliklar, hisse: e.hisse };
  if (e.bes) y.varliklar = { ...y.varliklar, bes: e.bes };
  if (e.borc) {
    y.borclar = {
      konutKredisi: false,
      ihtiyacKredisi: e.borc === "var",
      krediKarti: false,
      bilinmiyor: e.borc === "bilinmiyor",
    };
  }
  if (e.evdeKalanVar !== undefined) y.evdeKalanVar = e.evdeKalanVar;
  if (e.gelemeyenMirasci) y.gelemeyenMirasci = e.gelemeyenMirasci;
  if (e.yetimAyligiCocuk !== undefined) y.yetimAyligiCocuk = e.yetimAyligiCocuk;
  return y;
}
