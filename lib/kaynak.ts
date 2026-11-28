// Sahibi: Mert Can (B: Ekranlar)
// QR karttaki ?kaynak= değeri: kullanıcının hangi kurum üzerinden geldiğini söyler, kim olduğunu değil.
// Demoda gerçek kurum adı kullanılmaz (izin yok): "Örnek ..." isimleri.

export const KURUMLAR = {
  belediye: "Örnek Belediye",
  banka: "Örnek Banka",
  sigorta: "Örnek Sigorta",
} as const;

export type Kaynak = keyof typeof KURUMLAR;

export function kaynakCoz(deger: string | null | undefined): Kaynak | null {
  return deger && Object.hasOwn(KURUMLAR, deger) ? (deger as Kaynak) : null;
}

export function kurumAdi(k: Kaynak | null): string | null {
  return k ? KURUMLAR[k] : null;
}
