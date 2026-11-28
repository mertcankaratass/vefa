// Sahibi: Akif (C: Yapay zekâ + içerik)
// POST /api/cikar — "Anlatarak başla". Akış ve kurallar: ./cikar.ts (VEFA_PROJE.md 12.2, 12.5).
// Hata dönerse ekran "soruları tek tek cevaplayın" yoluna düşer; uygulama yapay zekâsız da çalışır.
// ⚠️ Kullanıcının metnini ASLA console.log ile yazdırmayın, hata mesajına eklemeyin.

import { metniTemizle } from "@/lib/maske";
import type { CikarCevap } from "@/lib/tipler";
import { hikayedenCikar, METIN_EN_AZ, METIN_EN_COK } from "./cikar";

// Model ana + yedek denemesi en fazla ~20 sn sürer; platform fonksiyonu daha önce kesmesin.
export const maxDuration = 30;

const hata = (kod: string, status: number) => Response.json({ hata: kod } satisfies CikarCevap, { status });

const HATA_DURUMU: Record<string, number> = {
  model_ulasilamadi: 503,
  model_gecersiz: 502,
  yakinlik_belirsiz: 422,
};

export async function POST(request: Request) {
  let govde: unknown;
  try {
    govde = await request.json();
  } catch {
    return hata("gecersiz_istek", 400);
  }

  const metin = (govde as { metin?: unknown } | null)?.metin;
  if (typeof metin !== "string") return hata("gecersiz_istek", 400);
  const temiz = metniTemizle(metin).trim();
  if (temiz.length < METIN_EN_AZ) return hata("metin_cok_kisa", 400);
  if (temiz.length > METIN_EN_COK) return hata("metin_cok_uzun", 400);

  const sonuc = await hikayedenCikar(temiz);
  if ("hata" in sonuc) return hata(sonuc.hata, HATA_DURUMU[sonuc.hata] ?? 500);
  return Response.json(sonuc satisfies CikarCevap);
}
