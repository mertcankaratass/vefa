// Sahibi: Mahmut (A: Beyin)
// Adım kataloğu: YALNIZCA mantık (kime çıkar, ne zaman, kritik mi, süresi ne).
// Başlık/açıklama gibi metinler Akif'in lib/metinler.ts dosyasında, aynı AdimKodu ile bağlanır.
// Bu dizinin sırası "katalog sırası"dır; listeOlustur aynı aşama + kritiklik + kalan günde
// bu sırayı korur (ör. "sonra" aşamasında ILISIK_KESME en üstte kalır).

import type { AdimKodu, Asama, Cevaplar, MirasciSonucu } from "./tipler";
import { altsoyVar, esHayatta } from "./mirascilar";

export type AdimBaglami = {
  mirasciSonucu: MirasciSonucu;
  takipEdenMirasciMi: boolean;
};

export type Adim = {
  kod: AdimKodu;
  tur: "gorev" | "hak";
  asama: Asama;
  sure?: { ay: number }; // vefat tarihinden itibaren yasal süre
  kimeCikar: (c: Cevaplar, ctx: AdimBaglami) => boolean;
  kritik?: (c: Cevaplar, ctx: AdimBaglami) => boolean;
};

const herkes = () => true;
const calisiyordu = (c: Cevaplar) => c.calismaDurumu !== "calismiyor";
const altsoyYok = (c: Cevaplar) => !altsoyVar(c);

export const ADIMLAR: Adim[] = [
  // ── İlk hafta ──────────────────────────────────────────────────
  {
    kod: "VEKALET", tur: "gorev", asama: "ilk_hafta",
    kimeCikar: (c, ctx) => !ctx.takipEdenMirasciMi || c.gelemeyenMirasci !== "yok",
    kritik: () => true,
  },
  { kod: "MIRASCILIK", tur: "gorev", asama: "ilk_hafta", kimeCikar: herkes },
  { kod: "RISK", tur: "gorev", asama: "ilk_hafta", kimeCikar: herkes },
  { kod: "BANKA_SORGU", tur: "gorev", asama: "ilk_hafta", kimeCikar: herkes },
  {
    kod: "YATIRIM_SORGU", tur: "gorev", asama: "ilk_hafta",
    kimeCikar: (c) => c.varliklar.hisse !== "hayir", // "evet" ya da "bilinmiyor"
  },
  { kod: "ISVEREN_ISCI", tur: "hak", asama: "ilk_hafta", kimeCikar: (c) => c.calismaDurumu === "isci" },
  { kod: "ISVEREN_MEMUR", tur: "hak", asama: "ilk_hafta", kimeCikar: (c) => c.calismaDurumu === "memur" },
  {
    kod: "KAZA_AVUKAT", tur: "hak", asama: "ilk_hafta",
    kimeCikar: (c) => c.vefatSekli === "is_kazasi" || c.vefatSekli === "trafik_kazasi",
    kritik: () => true,
  },

  // ── İlk 3 ay ───────────────────────────────────────────────────
  {
    kod: "REDDI_MIRAS", tur: "gorev", asama: "ilk_3_ay", sure: { ay: 3 },
    kimeCikar: herkes,
    kritik: (c) => c.borclar.bilinmiyor || c.borclar.krediKarti || c.borclar.ihtiyacKredisi || c.borclar.konutKredisi,
  },
  { kod: "CENAZE_ODENEGI", tur: "hak", asama: "ilk_3_ay", kimeCikar: calisiyordu },
  { kod: "DUL_AYLIGI", tur: "hak", asama: "ilk_3_ay", kimeCikar: (c) => esHayatta(c) && calisiyordu(c) },
  { kod: "YETIM_AYLIGI", tur: "hak", asama: "ilk_3_ay", kimeCikar: (c) => c.yetimAyligiCocuk && calisiyordu(c) },
  {
    kod: "ANNE_BABA_AYLIGI", tur: "hak", asama: "ilk_3_ay",
    kimeCikar: (c) => (c.anne.hayatta || c.baba.hayatta) && calisiyordu(c) && !esHayatta(c) && altsoyYok(c),
  },
  {
    kod: "HAYAT_SIGORTASI", tur: "hak", asama: "ilk_3_ay",
    kimeCikar: (c) => c.borclar.konutKredisi || c.borclar.ihtiyacKredisi,
  },
  { kod: "BES", tur: "hak", asama: "ilk_3_ay", kimeCikar: (c) => c.varliklar.bes !== "hayir" },
  { kod: "ABONELIK_DEVIR", tur: "gorev", asama: "ilk_3_ay", kimeCikar: (c) => c.evdeKalanVar },
  { kod: "ABONELIK_KAPAT", tur: "gorev", asama: "ilk_3_ay", kimeCikar: (c) => !c.evdeKalanVar },
  { kod: "HAT_DIJITAL", tur: "gorev", asama: "ilk_3_ay", kimeCikar: herkes },

  // ── İlk 4 ay ───────────────────────────────────────────────────
  { kod: "VERASET_BEYANNAMESI", tur: "gorev", asama: "ilk_4_ay", sure: { ay: 4 }, kimeCikar: herkes },

  // ── Sonra (ILISIK_KESME en üstte kalmalı) ──────────────────────
  { kod: "ILISIK_KESME", tur: "gorev", asama: "sonra", kimeCikar: herkes },
  { kod: "BANKA_PARA", tur: "gorev", asama: "sonra", kimeCikar: herkes },
  { kod: "ARACI_KURUM", tur: "gorev", asama: "sonra", kimeCikar: (c) => c.varliklar.hisse === "evet" },
  { kod: "TAPU", tur: "gorev", asama: "sonra", kimeCikar: (c) => c.varliklar.ev },
  { kod: "ARAC", tur: "gorev", asama: "sonra", kimeCikar: (c) => c.varliklar.arac },
];
