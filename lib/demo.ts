// Sahibi: Mahmut (A: Beyin)
// Demo modunda (?demo=1) "bugün" bu tarihe sabitlenir, böylece kalan günler
// slaytlardakiyle aynı çıkar: Kaya Dayı 83 / 111, esnaf baba 73.
//
// parseISO("YYYY-MM-DD") yerel gece yarısı üretir. listeOlustur da vefat tarihini
// parseISO ile okur; ikisi aynı saat diliminde kaldığı için gün farkı kaymaz.
// (new Date("2026-11-29") UTC gece yarısıdır; UTC+3 ile karışınca 1 gün kayabilir.)
import { parseISO } from "date-fns";

export const DEMO_TARIHI = parseISO("2026-11-29");
