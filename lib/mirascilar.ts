// Sahibi: Mahmut (A: Beyin)
// Yasal mirasçılar ve payları (TMK'nın basitleştirilmiş hali, bkz. VEFA_PROJE.md bölüm 9).
// Yapay zekâ burada hiçbir şey hesaplamaz; sonuç yalnızca bu kurallardan çıkar.

import type { Cevaplar, Kesir, Kisi, Mirasci, MirasciSonucu } from "./tipler";

// ── Kesir aritmetiği ─────────────────────────────────────────────

export function ebob(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}

export function k(pay: number, payda: number): Kesir {
  return sadelestir({ pay, payda });
}

export function sadelestir(x: Kesir): Kesir {
  const b = ebob(x.pay, x.payda) || 1;
  return { pay: x.pay / b, payda: x.payda / b };
}

export function topla(a: Kesir, b: Kesir): Kesir {
  return sadelestir({ pay: a.pay * b.payda + b.pay * a.payda, payda: a.payda * b.payda });
}

export function carp(a: Kesir, b: Kesir): Kesir {
  return sadelestir({ pay: a.pay * b.pay, payda: a.payda * b.payda });
}

const BIR = k(1, 1);

// ── Ağaç yardımcıları ────────────────────────────────────────────

// Kişi hayattaysa ya da altsoyunda hayatta biri varsa dal "canlı"dır.
function canliDal(kisi: Kisi): boolean {
  return kisi.hayatta || kisi.cocuklar.some(canliDal);
}

// Vefat edenin, payı devralacak hayatta bir altsoyu var mı?
export function altsoyVar(c: Cevaplar): boolean {
  return c.cocuklar.some(canliDal);
}

export function esHayatta(c: Cevaplar): boolean {
  return c.es.var && c.es.hayatta;
}

// Hayatta olanlara eşit pay verir; vefat edenin payını onun "cocuklar" listesine böler.
// Ölü dallar (vefat etmiş ve hayatta altsoyu yok) bölmeden ÖNCE elenir, böylece
// sonuç ya boş olur ya da payların toplamı tam olarak `toplam` eder.
// `etiketler`: adı girilmemiş kişiler için kuşağa göre yedek ad (ör. ["Çocuk", "Torun"]).
export function zumreDagit(kisiler: Kisi[], toplam: Kesir = BIR, etiketler: string[] = ["Mirasçı"]): Mirasci[] {
  const dallar = kisiler.filter(canliDal);
  if (dallar.length === 0) return [];
  const dalPayi = carp(toplam, k(1, dallar.length));
  const etiket = etiketler[0];
  const altEtiketler = etiketler.length > 1 ? etiketler.slice(1) : etiketler;
  return dallar.flatMap((kisi) =>
    kisi.hayatta
      ? [{ kisiId: kisi.id, ad: kisi.ad ?? etiket, pay: dalPayi }]
      : zumreDagit(kisi.cocuklar, dalPayi, altEtiketler),
  );
}

// Bir pay listesini bir kesirle ölçekler (ör. altsoyun 3/4'ü).
function olcekle(liste: Mirasci[], oran: Kesir): Mirasci[] {
  return liste.map((m) => ({ ...m, pay: carp(m.pay, oran) }));
}

// Aynı kisiId birden çok kez geldiyse paylarını toplar. İlk görülme sırası korunur.
function birlestir(liste: Mirasci[]): Mirasci[] {
  const sonuc = new Map<string, Mirasci>();
  for (const m of liste) {
    const onceki = sonuc.get(m.kisiId);
    sonuc.set(m.kisiId, onceki ? { ...onceki, pay: topla(onceki.pay, m.pay) } : m);
  }
  return [...sonuc.values()];
}

// ── Ana hesap ────────────────────────────────────────────────────

export function mirascilariBul(c: Cevaplar): MirasciSonucu {
  const es = (pay: Kesir): Mirasci => ({ kisiId: "es", ad: c.es.ad ?? "Eş", pay });

  // 1. sıra: altsoy (vefat etmiş çocuğun yerine onun çocukları)
  const altsoy = zumreDagit(c.cocuklar, BIR, ["Çocuk", "Torun"]);
  if (altsoy.length > 0) {
    return {
      durum: "tamam",
      mirascilar: esHayatta(c) ? [es(k(1, 4)), ...olcekle(altsoy, k(3, 4))] : altsoy,
    };
  }

  // 2. sıra: anne-baba tarafı. MVP: tüm kardeşler öz kardeş, yani vefat etmiş
  // anne ya da babanın altsoyu aynı kardeş listesidir.
  const kardesPayi = () => zumreDagit(c.kardesler, BIR, ["Kardeş", "Yeğen"]);
  const anneTarafi: Mirasci[] = c.anne.hayatta
    ? [{ kisiId: "anne", ad: c.anne.ad ?? "Anne", pay: BIR }]
    : kardesPayi();
  const babaTarafi: Mirasci[] = c.baba.hayatta
    ? [{ kisiId: "baba", ad: c.baba.ad ?? "Baba", pay: BIR }]
    : kardesPayi();

  const taraflar = [anneTarafi, babaTarafi].filter((t) => t.length > 0);
  // 3. zümre (büyükanne/büyükbaba) kapsam dışı.
  if (taraflar.length === 0) return { durum: "karmasik", neden: "Noter netleştirecek" };

  // İki taraf da doluysa yarı yarıya; bir taraf boşsa tamamı diğerine.
  const tarafOrani = k(1, taraflar.length);
  const anneBaba = birlestir(taraflar.flatMap((t) => olcekle(t, tarafOrani)));

  return {
    durum: "tamam",
    mirascilar: esHayatta(c) ? [es(k(1, 2)), ...olcekle(anneBaba, k(1, 2))] : anneBaba,
  };
}
