// Sahibi: Akif (C: Yapay zekâ + içerik)
// ⚠️ GEÇİCİ: Şimdilik metne bakmadan Kaya Dayı cevaplarını (isimsiz) döndürür.
// Akif'in yapacakları (VEFA_PROJE.md 12.2 ve 12.5):
//   1. maskele(metin)  →  2. dil modeli  →  3. şemaya göre doğrula  →  4. yer tutucuları geri çevir
// ⚠️ Kullanıcının metnini ASLA console.log ile yazdırmayın, hata mesajına eklemeyin.

import type { CikarCevap, CikarIstek, Cevaplar } from "@/lib/tipler";
import { KAYA_CEVAPLAR } from "@/lib/ornekler";

export async function POST(request: Request) {
  let govde: CikarIstek;
  try {
    govde = (await request.json()) as CikarIstek;
  } catch {
    return Response.json({ hata: "Geçersiz istek" } satisfies CikarCevap, { status: 400 });
  }
  if (!govde.metin || govde.metin.trim().length < 10) {
    return Response.json({ hata: "Metin çok kısa" } satisfies CikarCevap, { status: 400 });
  }

  // Sahte cevap: isimler ve vefat tarihi yok, onlar onay ekranında soruluyor.
  const { vefatTarihi, vefatEdenAdi, ...geriKalan } = KAYA_CEVAPLAR;
  void vefatTarihi;
  void vefatEdenAdi;
  const cevaplar: Partial<Cevaplar> = {
    ...geriKalan,
    anne: { hayatta: true },
    kardesler: [{ id: "k1", hayatta: true, cocuklar: [{ id: "k1-c1", hayatta: true, cocuklar: [] }] }],
    takipEden: { kisiId: "k1-c1", yakinlik: "yegen" },
    gelemeyenMirasci: "yok",
  };
  const cevap: CikarCevap = { cevaplar, eksikAlanlar: ["vefatTarihi", "borclar"] };
  return Response.json(cevap);
}
