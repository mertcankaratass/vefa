// Sahibi: Akif (C: Yapay zekâ + içerik)
// Ölçüm setinin puanlaması: API çıktısını beklenenle alan alan karşılaştırır.
// Model çağırmaz; olcum.test.ts gerçek modelin çıktısını buraya verir.

import { BOS_FORM, formdanCevaplar } from "../lib/agacKur";
import { mirascilariBul } from "../lib/mirascilar";
import type { Cevaplar, CikarCevap, Kisi } from "../lib/tipler";
import type { Beklenen } from "./hikayeler";

type Basari = Extract<CikarCevap, { cevaplar: unknown }>;
export type AlanSonucu = { alan: string; dogru: boolean; beklenen: unknown; gelen: unknown };

const ozet = (kisiler: Kisi[] | undefined) =>
  (kisiler ?? []).map((k) => [k.hayatta, k.cocuklar.filter((a) => a.hayatta).length]);

function borcDurumu(b: Cevaplar["borclar"] | undefined): string {
  if (!b) return "eksik";
  return b.konutKredisi || b.ihtiyacKredisi || b.krediKarti || b.bilinmiyor ? "var" : "yok";
}

/** Onay ekranının yaptığı gibi varsayılanlarla birleştirip Mahmut'un kurallarıyla mirasçıları bulur. */
export function mirascilariHesapla(c: Partial<Cevaplar>): [string, string][] | "karmasik" {
  const tam = {
    ...formdanCevaplar(BOS_FORM),
    ...c,
    vefatTarihi: c.vefatTarihi ?? "2026-11-20",
    borclar: c.borclar ?? { konutKredisi: false, ihtiyacKredisi: false, krediKarti: false, bilinmiyor: false },
  } as Cevaplar;
  const s = mirascilariBul(tam);
  if (s.durum !== "tamam") return "karmasik";
  return s.mirascilar.map((m) => [m.kisiId, `${m.pay.pay}/${m.pay.payda}`] as [string, string]).sort();
}

export function puanla(b: Beklenen, sonuc: CikarCevap): AlanSonucu[] {
  if ("hata" in sonuc) {
    return [{ alan: "cevap", dogru: false, beklenen: "cevap", gelen: sonuc.hata }];
  }
  const { cevaplar: c, eksikAlanlar } = sonuc as Basari;
  const eksikMi = (alan: string) => eksikAlanlar.includes(alan);
  const sonuclar: AlanSonucu[] = [];
  const ekle = (alan: string, beklenen: unknown, gelen: unknown, dogru: boolean) =>
    sonuclar.push({ alan, beklenen, gelen, dogru });
  const esit = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

  // Basit ya da "eksik" olabilen alanlar
  const tekil: [keyof Beklenen, string, unknown][] = [
    ["es", "es", c.es && { var: c.es.var, hayatta: c.es.hayatta }],
    ["anne", "anne", c.anne?.hayatta],
    ["baba", "baba", c.baba?.hayatta],
    ["calismaDurumu", "calismaDurumu", c.calismaDurumu],
    ["vefatSekli", "vefatSekli", c.vefatSekli],
    ["evdeKalanVar", "evdeKalanVar", c.evdeKalanVar],
    ["gelemeyenMirasci", "gelemeyenMirasci", c.gelemeyenMirasci],
    ["vefatTarihi", "vefatTarihi", c.vefatTarihi],
  ];
  for (const [anahtar, alan, gelen] of tekil) {
    const beklenen = b[anahtar];
    if (beklenen === undefined) continue;
    if (beklenen === "eksik") ekle(alan, "eksik", eksikMi(alan) ? "eksik" : gelen, eksikMi(alan) && gelen === undefined);
    else ekle(alan, beklenen, gelen ?? "eksik", esit(gelen, beklenen));
  }

  ekle("takipEden", b.takipEden, c.takipEden, esit(c.takipEden, b.takipEden));
  if (b.kardesler) ekle("kardesler", b.kardesler, ozet(c.kardesler), esit(ozet(c.kardesler), b.kardesler));
  if (b.cocuklar) ekle("cocuklar", b.cocuklar, ozet(c.cocuklar), esit(ozet(c.cocuklar), b.cocuklar));
  for (const alt of ["ev", "arac", "hisse", "bes"] as const) {
    if (b[alt] !== undefined) ekle(alt, b[alt], c.varliklar?.[alt], c.varliklar?.[alt] === b[alt]);
  }
  if (b.borc) {
    const gelen = borcDurumu(c.borclar);
    ekle("borc", b.borc, gelen, b.borc === "eksik" ? gelen === "eksik" && eksikMi("borclar") : gelen === b.borc);
  }

  // En önemli ölçüt: mirasçılar. İsimsiz kardeş/çocukların sırası (c2 mi c3 mü) anlatıma göre
  // değişebildiği için kimlikler sadeleştirilir: eş/anne/baba aynen, kullanıcı "SEN", diğerleri "x".
  const sadelestir = (liste: [string, string][], takipId: string | null | undefined) =>
    liste
      .map(([id, pay]) => [["es", "anne", "baba"].includes(id) ? id : id === takipId ? "SEN" : "x", pay])
      .sort();
  const beklenenM = sadelestir(b.mirascilar, b.takipEden.kisiId);
  const ham = mirascilariHesapla(c);
  const gelenM = ham === "karmasik" ? "karmasik" : sadelestir(ham, c.takipEden?.kisiId);
  ekle("MIRASCILAR", beklenenM, gelenM, esit(gelenM, beklenenM));
  return sonuclar;
}
