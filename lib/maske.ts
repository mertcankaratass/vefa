// Sahibi: Akif (C: Yapay zekâ + içerik)
// Dil modeline gitmeden önce metindeki olası isimleri yer tutucuyla değiştirir
// (VEFA_PROJE.md 12.5). Asıl koruma isim istememek; bu ek bir güvenlik katmanı.
//
// Bilerek DAR tutuldu: yalnızca "Ad Hanım" ve "Ad Bey" kalıbı maskelenir.
// Cümle ortasındaki her büyük harfli kelimeyi maskelemek "20 Kasım'da", "Almanya'da",
// "Bağ-Kur" gibi ifadeleri de bozar ve vefatTarihi, gelemeyenMirasci, calismaDurumu
// alanları boşa düşer.
//
// Ayrıca T.C. kimlik no, IBAN, telefon ve e-posta sabit etiketle silinir ([TC_NO], [IBAN]...).
//
// Bilinen sınırlar (dürüstçe):
//   - Unvansız isim ("Ayten'le konuştum") maskelenmez.
//   - İki isimli birinde yalnızca unvandan önceki isim maskelenir
//     ("Ayşe Nur Hanım" → "Ayşe [KİŞİ_1]").
//
// Harita yalnızca o isteğin süresince bellekte durur; hiçbir yere yazılmaz, loglanmaz.

// Unvanın ardından gelebilecek ekler (kesme işaretsiz yazılışlar için):
// "Mehmet Beyin", "Ayten Hanıma", "Kaya Beyden". Listede olmayan bir devam
// ("Beyoğlu", "Beyaz") eşleşmez; böylece yer ve soyadları bozulmaz.
const UNVAN_EKLERI = "ın|in|un|ün|a|e|ı|i|u|ü|la|le|da|de|dan|den";

// \b kullanılmıyor: JavaScript'te \b yalnızca ASCII harfleri tanır, "Çiğdem", "Ömer",
// "Şükrü", "İsmail", "Ümit" gibi isimlerde çalışmaz. Bunun yerine Unicode harf sınırı.
// Regex literal yerine RegExp: tsconfig hedefi ES2017 ve TypeScript bu sözdizimini
// (lookbehind, \p{...}) o hedefte kabul etmiyor; Node çalışma anında destekliyor.
const ISIM_KALIBI = String.raw`(?<!\p{L})\p{Lu}\p{Ll}+\s+(?:Hanım|Bey)(?=(?:${UNVAN_EKLERI})?(?!\p{L}))`;

// ── Metni temizleme ─────────────────────────────────────────────────────────

// UTF-8 metnin yanlışlıkla Latin-1 olarak okunmasıyla oluşan bozulmalar ("iÅŸÃ§i" → "işçi").
// Tarayıcılar UTF-8 gönderir; bu yalnızca komut satırı gibi araçlardan gelen isteklere karşı ek önlem.
const BOZUK_KARAKTER: [string, string][] = [
  ["Ã§", "ç"], ["Ã‡", "Ç"], ["ÅŸ", "ş"], ["Åž", "Ş"], ["Ä±", "ı"], ["Ä°", "İ"],
  ["Ã¶", "ö"], ["Ã–", "Ö"], ["Ã¼", "ü"], ["Ãœ", "Ü"], ["ÄŸ", "ğ"], ["Äž", "Ğ"], ["Ã¢", "â"],
];

/**
 * Kullanıcı metnini işlemeden önce düzeltir: Unicode NFC (macOS/iOS'ta "ş" iki karakter olarak
 * gelebiliyor, kurallar eşleşmiyor), görünmez karakterler, bozuk Türkçe karakterler.
 */
export function metniTemizle(metin: string): string {
  let t = metin.normalize("NFC").replace(/[​-‍﻿]/g, "");
  if (/[ÃÅÄ]/.test(t)) for (const [bozuk, dogru] of BOZUK_KARAKTER) t = t.split(bozuk).join(dogru);
  return t;
}

// ── Kişisel numaralar ───────────────────────────────────────────────────────

// İsim dışında, metne yanlışlıkla yazılabilecek kimlik/iletişim bilgileri sabit etiketle silinir.
// Bunlar cevapta gerekmediği için haritaya girmez, geri çevrilmez.
const NUMARA_KALIPLARI: [RegExp, string][] = [
  [/(?<![\p{L}\d])TR\s?\d{2}(?:\s?\d{4}){5}\s?\d{2}(?!\d)/giu, "[IBAN]"],
  [/[\p{L}\d._%+-]+@[\p{L}\d-]+(?:\.[\p{L}\d-]+)+/gu, "[E_POSTA]"],
  [/(?<!\d)(?:\+?90[\s-]?|0)[2-5]\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}(?!\d)/gu, "[TELEFON]"],
  [/(?<!\d)5\d{2}[\s-]\d{3}[\s-]?\d{2}[\s-]?\d{2}(?!\d)/gu, "[TELEFON]"],
  [/(?<!\d)[1-9]\d{10}(?!\d)/gu, "[TC_NO]"],
];

export function numaralariMaskele(metin: string): string {
  return NUMARA_KALIPLARI.reduce((t, [kalip, etiket]) => t.replace(kalip, etiket), metin);
}

/** Yer tutucu → asıl ifade (ör. "[KİŞİ_1]" → "Ayten Hanım"). */
export type MaskeHaritasi = Map<string, string>;

export type MaskeSonucu = { yeni: string; harita: MaskeHaritasi };

/**
 * "Ad Hanım" / "Ad Bey" kalıplarını [KİŞİ_n] ile değiştirir.
 * Aynı ifade her geçtiğinde aynı yer tutucuyu alır.
 * `mevcut` verilirse numaralandırma oradan devam eder ve harita genişletilir
 * (ör. /api/sor'da önce mirasçı isimleri, sonra soru maskelenir).
 */
export function maskele(metin: string, mevcut?: MaskeHaritasi): MaskeSonucu {
  const harita: MaskeHaritasi = mevcut ?? new Map();
  const tersHarita = new Map<string, string>(); // asıl ifade → yer tutucu
  for (const [yt, asil] of harita) tersHarita.set(asil, yt);
  const yeni = numaralariMaskele(metin).replace(new RegExp(ISIM_KALIBI, "gu"), (tam) => {
    // "Ayten  Hanım" ile "Ayten Hanım" aynı kişi sayılsın.
    const anahtar = tam.replace(/\s+/g, " ");
    let yerTutucu = tersHarita.get(anahtar);
    if (!yerTutucu) {
      yerTutucu = `[KİŞİ_${harita.size + 1}]`;
      tersHarita.set(anahtar, yerTutucu);
      harita.set(yerTutucu, anahtar);
    }
    return yerTutucu;
  });
  return { yeni, harita };
}

// Model yer tutucuyu her zaman aynen yazmıyor: "[KİŞİ_1]" yerine "KİŞİ_1", "KISI_1", "Kişi_1",
// "[KİŞİ 1]" görülebiliyor (canlı testte "KİŞİ_1" görüldü). Hepsi aynı numaraya eşlenir.
// Köşeli parantez varsa içindeki boşluklar yutulur; yoksa çevredeki boşluklara dokunulmaz.
const KISI = "K[İIi][ŞşSs][İIi]";
const ESNEK_YER_TUTUCU = new RegExp(
  String.raw`\[\s*${KISI}[_\s]?(\d{1,3})\s*\]|(?<!\p{L})${KISI}[_ ]?(\d{1,3})(?!\d)`,
  "gu",
);

/** Metindeki yer tutucuları asıl ifadelere geri çevirir. Bilinmeyen yer tutucu olduğu gibi kalır. */
export function geriCevir(metin: string, harita: MaskeHaritasi): string {
  if (harita.size === 0) return metin;
  return metin.replace(ESNEK_YER_TUTUCU, (yt, no1?: string, no2?: string) => harita.get(`[KİŞİ_${no1 ?? no2}]`) ?? yt);
}

/**
 * Bir değerin (dil modelinden gelen JSON gibi) içindeki bütün metinlerde yer tutucuları
 * geri çevirir. Nesne ve diziler kopyalanır; asıl değer değişmez.
 */
export function geriCevirDerin<T>(deger: T, harita: MaskeHaritasi): T {
  if (harita.size === 0) return deger;
  if (typeof deger === "string") return geriCevir(deger, harita) as T;
  if (Array.isArray(deger)) return deger.map((d) => geriCevirDerin(d, harita)) as T;
  if (deger !== null && typeof deger === "object") {
    const kopya: Record<string, unknown> = {};
    for (const [anahtar, d] of Object.entries(deger)) kopya[anahtar] = geriCevirDerin(d, harita);
    return kopya as T;
  }
  return deger;
}
