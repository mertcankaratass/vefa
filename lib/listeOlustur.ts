// Sahibi: Mahmut (A: Beyin)
// ⚠️ GEÇİCİ: Şimdilik hangi cevap verilirse verilsin Kaya Dayı'nın sahte listesini döndürür.
// Mahmut gerçek kuralları yazınca bu dosyanın içi değişir, imza (parametreler ve dönüş tipi) aynı kalır.
// Ekranlar bu imzaya göre yazıldı: listeOlustur(cevaplar, bugun) → ListeSonucu

import type { Cevaplar, ListeSonucu } from "./tipler";
import { SAHTE_KAYA_SONUCU } from "./ornekler";

export function listeOlustur(c: Cevaplar, bugun: Date = new Date()): ListeSonucu {
  void c;
  void bugun;
  return SAHTE_KAYA_SONUCU;
}
