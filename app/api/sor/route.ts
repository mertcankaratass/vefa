// Sahibi: Akif (C: Yapay zekâ + içerik)
// POST /api/sor — "Bu ne demek?". Akış ve kurallar: ./sor.ts (VEFA_PROJE.md 12.3).
// Model pay HESAPLAMAZ, kuralların hesapladığı mirasçı listesinden AKTARIR. İsimler modele gitmez.
// ⚠️ Kullanıcının sorusunu ASLA console.log ile yazdırmayın.

import type { SorCevap } from "@/lib/tipler";
import { adimSorusunuCevapla, istegiDogrula } from "./sor";

// Model ana + yedek denemesi en fazla ~20 sn sürer; platform fonksiyonu daha önce kesmesin.
export const maxDuration = 30;

const hata = (kod: string, status: number) => Response.json({ hata: kod } satisfies SorCevap, { status });

export async function POST(request: Request) {
  let govde: unknown;
  try {
    govde = await request.json();
  } catch {
    return hata("gecersiz_istek", 400);
  }

  const istek = istegiDogrula(govde);
  if ("hata" in istek) return hata(istek.hata, 400);

  const sonuc = await adimSorusunuCevapla(istek);
  if ("hata" in sonuc) return hata(sonuc.hata, sonuc.hata === "model_ulasilamadi" ? 503 : 502);
  return Response.json(sonuc satisfies SorCevap);
}
