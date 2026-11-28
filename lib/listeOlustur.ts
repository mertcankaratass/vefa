// Sahibi: Mahmut (A: Beyin)
// Cevaplardan kişiye özel, sıralı ve son tarihli yapılacaklar listesini üretir.
// Ekranlar bu imzaya göre yazıldı: listeOlustur(cevaplar, bugun) → ListeSonucu

import { addMonths, differenceInCalendarDays, format, isValid, parseISO } from "date-fns";
import type { Asama, Cevaplar, ListeAdimi, ListeSonucu, MirasciSonucu } from "./tipler";
import { ADIMLAR, type AdimBaglami } from "./adimlar";
import { mirascilariBul } from "./mirascilar";

const ASAMA_SIRASI: Record<Asama, number> = { ilk_hafta: 0, ilk_3_ay: 1, ilk_4_ay: 2, sonra: 3 };
const KATALOG_SIRASI = new Map(ADIMLAR.map((a, i) => [a.kod, i]));

// İsimden değil, yalnızca kisiId eşleşmesiyle.
export function takipEdenMirasciMi(c: Cevaplar, sonuc: MirasciSonucu): boolean {
  const id = c.takipEden.kisiId;
  return id != null && sonuc.durum === "tamam" && sonuc.mirascilar.some((m) => m.kisiId === id);
}

// aşama → kritik önce → az gün kalan önce → katalog sırası.
// Son tarihi olmayan adım, aynı aşama ve kritiklikteki son tarihli adımların ardından gelir
// (null = sonsuz). Böylece karşılaştırma her zaman geçişli kalır.
function siralama(a: ListeAdimi, b: ListeAdimi): number {
  return (
    ASAMA_SIRASI[a.asama] - ASAMA_SIRASI[b.asama] ||
    Number(b.kritik) - Number(a.kritik) ||
    (a.kalanGun ?? Infinity) - (b.kalanGun ?? Infinity) ||
    KATALOG_SIRASI.get(a.kod)! - KATALOG_SIRASI.get(b.kod)!
  );
}

export function listeOlustur(c: Cevaplar, bugun: Date = new Date()): ListeSonucu {
  const mirasciSonucu = mirascilariBul(c);
  const ctx: AdimBaglami = { mirasciSonucu, takipEdenMirasciMi: takipEdenMirasciMi(c, mirasciSonucu) };
  // Vefat tarihi boş ya da bozuk gelirse (ör. "" veya "bilinmiyor") format() RangeError fırlatır;
  // ekran çökmesin diye son tarih ve kalan gün null kalır.
  const vefat = parseISO(c.vefatTarihi);
  const vefatGecerli = isValid(vefat);

  const adimlar = ADIMLAR.filter((a) => a.kimeCikar(c, ctx))
    .map((a): ListeAdimi => {
      const sonTarihObj = a.sure && vefatGecerli ? addMonths(vefat, a.sure.ay) : null;
      return {
        kod: a.kod,
        tur: a.tur,
        asama: a.asama,
        kritik: a.kritik?.(c, ctx) ?? false,
        sonTarih: sonTarihObj ? format(sonTarihObj, "yyyy-MM-dd") : null,
        kalanGun: sonTarihObj ? differenceInCalendarDays(sonTarihObj, bugun) : null,
      };
    })
    .sort(siralama);

  return { mirasciSonucu, takipEdenMirasciMi: ctx.takipEdenMirasciMi, adimlar };
}
