"use client";
// Sahibi: Mert Can (B: Ekranlar) — yazdırılabilir QR kart
// /kart?kaynak=belediye → kartın QR'ı /?kaynak=belediye adresine gider.
// Gerçek kurum adı kullanılmaz: "Örnek Belediye".

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { kaynakCoz, kurumAdi, KURUMLAR, type Kaynak } from "@/lib/kaynak";
import { useIstemcide } from "@/lib/useIstemcide";
import { Dugme } from "./ui";

export function KartEkrani() {
  const istemci = useIstemcide();
  const [secilen, setSecilen] = useState<Kaynak | null>(null);
  const urlKaynagi = istemci ? kaynakCoz(new URLSearchParams(window.location.search).get("kaynak")) : null;
  const kaynak: Kaynak = secilen ?? urlKaynagi ?? "belediye";
  const adres = istemci ? `${window.location.origin}/?kaynak=${kaynak}` : null;

  return (
    <main className="mx-auto flex w-full max-w-md flex-col items-center gap-6 px-5 py-10">
      <div className="yazdirma-gizle flex w-full flex-col gap-3">
        <h1 className="text-2xl font-bold">QR kart</h1>
        <p className="text-soluk">Defin sonrası aileye verilen kart. Kaynak seçin, sonra yazdırın.</p>
        <div className="flex gap-2">
          {(Object.keys(KURUMLAR) as Kaynak[]).map((k) => (
            <Dugme key={k} tur={k === kaynak ? "ana" : "ikincil"} onClick={() => setSecilen(k)}>
              {KURUMLAR[k].replace("Örnek ", "")}
            </Dugme>
          ))}
        </div>
      </div>

      <section className="flex w-[340px] flex-col items-center gap-4 rounded-3xl border-2 border-cizgi bg-kart p-8 text-center">
        <p className="text-2xl font-bold">Başınız sağ olsun.</p>
        <p className="text-soluk">Önümüzdeki aylarda yapmanız gereken işlemleri sizin için sıraya koyduk.</p>
        {adres ? <QRCodeSVG value={adres} size={200} fgColor="#1e2a28" bgColor="#fffefb" /> : <div className="size-[200px]" />}
        <p className="font-bold text-vurgu">{kurumAdi(kaynak)} × Vefa</p>
      </section>

      <Dugme className="yazdirma-gizle" onClick={() => window.print()}>Yazdır</Dugme>
      {adres && <p className="yazdirma-gizle break-all text-sm text-soluk">{adres}</p>}
    </main>
  );
}
