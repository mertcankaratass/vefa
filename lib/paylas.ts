// Sahibi: Mert Can (B: Ekranlar)
// Listeyi WhatsApp'ta paylaşılacak düz metne çevirir. Sunucuya hiçbir şey gönderilmez.

import type { AdimKodu, AdimMetni, ListeSonucu } from "./tipler";
import { kesirYaz } from "./tipler";
import { kalanGunMetni } from "./sure";

export type PaylasSecenekleri = { baslik: string; tamamlananlar: Set<string> };

export function whatsappMetni(
  sonuc: ListeSonucu,
  metinler: Record<AdimKodu, AdimMetni>,
  s: PaylasSecenekleri,
): string {
  const satirlar = [`📋 ${s.baslik} (Vefa)`, ""];

  satirlar.push(
    sonuc.mirasciSonucu.durum === "tamam"
      ? `Mirasçılar: ${sonuc.mirasciSonucu.mirascilar.map((m) => `${m.ad} ${kesirYaz(m.pay)}`).join(", ")}`
      : "Mirasçılar: noterde netleşecek",
  );
  satirlar.push("");

  for (const a of sonuc.adimlar) {
    const baslik = metinler[a.kod]?.baslik ?? a.kod;
    if (s.tamamlananlar.has(a.kod)) satirlar.push(`✅ ${baslik}`);
    else if (a.kalanGun !== null) satirlar.push(`⚠️ ${baslik} – ${kalanGunMetni(a.kalanGun)}`);
    else if (a.kritik) satirlar.push(`⭐ ${baslik}`);
    else satirlar.push(`☐ ${baslik}`);
  }
  return satirlar.join("\n");
}

export function whatsappLinki(metin: string): string {
  return `https://wa.me/?text=${encodeURIComponent(metin)}`;
}
