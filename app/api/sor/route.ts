// Sahibi: Akif (C: Yapay zekâ + içerik)
// ⚠️ GEÇİCİ: Şimdilik sabit bir cevap döndürür.
// Akif'in yapacakları (VEFA_PROJE.md 12.3): adım bilgisi + kuralların hesapladığı
// mirasçı listesi + soru → dil modeli. Model pay HESAPLAMAZ, listeden AKTARIR.
// ⚠️ Kullanıcının sorusunu ASLA console.log ile yazdırmayın.

import type { SorCevap, SorIstek } from "@/lib/tipler";
import { kesirYaz } from "@/lib/tipler";
import { METINLER } from "@/lib/metinler";

export async function POST(request: Request) {
  let govde: SorIstek;
  try {
    govde = (await request.json()) as SorIstek;
  } catch {
    return Response.json({ hata: "Geçersiz istek" } satisfies SorCevap, { status: 400 });
  }
  const metin = METINLER[govde.adimKodu];
  if (!metin || !govde.soru?.trim()) {
    return Response.json({ hata: "Eksik bilgi" } satisfies SorCevap, { status: 400 });
  }

  const mirascilar =
    govde.mirasciSonucu.durum === "tamam"
      ? govde.mirasciSonucu.mirascilar.map((m) => `${m.ad} ${kesirYaz(m.pay)}`).join(", ")
      : "noterde netleşecek";

  const cevap: SorCevap = {
    cevap:
      `(Geçici cevap: yapay zekâ bağlantısı henüz kurulmadı.) ${metin.aciklama} ` +
      `Listenizdeki mirasçılar: ${mirascilar}. Kesin bilgi için ${metin.nereye.toLocaleLowerCase("tr-TR")} ile görüşün.`,
  };
  return Response.json(cevap);
}
