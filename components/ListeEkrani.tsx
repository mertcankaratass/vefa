"use client";
// Sahibi: Mert Can (B: Ekranlar) — kişisel yapılacaklar listesi
// Tarih, localStorage ve URL yalnızca tarayıcıda okunur (useEffect).

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DEMO_TARIHI } from "@/lib/demo";
import { kurumAdi } from "@/lib/kaynak";
import { listeOlustur } from "@/lib/listeOlustur";
import { METINLER } from "@/lib/metinler";
import { KAYA_CEVAPLAR } from "@/lib/ornekler";
import { whatsappLinki, whatsappMetni } from "@/lib/paylas";
import { cevaplariOku, tamamlananlariKaydet, tamamlananlariOku, urlKaynaginiSakla, urlParametreleri } from "@/lib/saklama";
import { useIstemcide } from "@/lib/useIstemcide";
import { kesirYaz, type Asama, type Cevaplar, type ListeSonucu } from "@/lib/tipler";
import { AdimKarti } from "./AdimKarti";
import { Dugme, GIZLILIK_NOTU, Kabuk, Kart, MarkaSatiri } from "./ui";

const ASAMALAR: [Asama, string][] = [
  ["ilk_hafta", "İlk hafta"],
  ["ilk_3_ay", "İlk 3 ay"],
  ["ilk_4_ay", "4. aya kadar"],
  ["sonra", "Sonra (beyannameden sonra)"],
];

type Durum =
  | { tur: "yukleniyor" }
  | { tur: "bos"; kurum: string | null }
  | { tur: "hazir"; kurum: string | null; ornek: boolean; cevaplar: Cevaplar; sonuc: ListeSonucu };

function durumuOku(): Durum {
  const p = urlParametreleri();
  const kurum = kurumAdi(p.kaynak);
  const ornek = p.ornek === "kaya";
  const cevaplar = ornek ? KAYA_CEVAPLAR : cevaplariOku();
  if (!cevaplar) return { tur: "bos", kurum };
  const sonuc = listeOlustur(cevaplar, p.demo ? DEMO_TARIHI : new Date());
  return { tur: "hazir", kurum, ornek, cevaplar, sonuc };
}

export function ListeEkrani() {
  const istemci = useIstemcide();
  const durum = useMemo<Durum>(() => (istemci ? durumuOku() : { tur: "yukleniyor" }), [istemci]);
  const [degisen, setDegisen] = useState<Set<string> | null>(null);
  const tamam =
    degisen ?? (durum.tur === "hazir" && !durum.ornek ? tamamlananlariOku() : new Set<string>());
  const kurum = durum.tur === "yukleniyor" ? null : durum.kurum;

  useEffect(() => {
    urlKaynaginiSakla();
  }, []);

  if (durum.tur === "yukleniyor") return <Kabuk><p className="text-soluk">Liste hazırlanıyor…</p></Kabuk>;

  if (durum.tur === "bos") {
    return (
      <Kabuk>
        <MarkaSatiri kurum={kurum} />
        <h1 className="text-2xl font-bold">Henüz bir listeniz yok</h1>
        <Link href="/" className="font-bold text-vurgu underline">Başlamak için tıklayın</Link>
      </Kabuk>
    );
  }

  const { cevaplar, sonuc, ornek } = durum;
  const baslik = cevaplar.vefatEdenAdi ? `${cevaplar.vefatEdenAdi} için yapılacaklar` : "Yapılacaklar listeniz";
  const haklar = sonuc.adimlar.filter((a) => a.tur === "hak");

  function isaretle(kod: string, v: boolean) {
    const yeni = new Set(tamam);
    if (v) yeni.add(kod);
    else yeni.delete(kod);
    setDegisen(yeni);
    if (!ornek) tamamlananlariKaydet(yeni);
  }

  function paylas() {
    const metin = whatsappMetni(sonuc, METINLER, { baslik, tamamlananlar: tamam });
    window.open(whatsappLinki(metin), "_blank", "noopener");
  }

  return (
    <Kabuk>
      <MarkaSatiri kurum={kurum} />
      <h1 className="text-3xl font-bold">{baslik}</h1>

      <Kart className="flex flex-col gap-2 border-vurgu-acik bg-vurgu-acik">
        <p className="text-sm font-bold tracking-wider text-vurgu">MİRASÇILAR</p>
        {sonuc.mirasciSonucu.durum === "tamam" ? (
          <>
            <ul>
              {sonuc.mirasciSonucu.mirascilar.map((m) => (
                <li key={m.kisiId} className="flex justify-between">
                  <span>{m.ad}</span>
                  <span className="font-bold">{kesirYaz(m.pay)}</span>
                </li>
              ))}
            </ul>
            <p className="text-sm text-soluk">Vasiyetname yoksa geçerli olan yasal paylar. Kesin liste noterden alınacak mirasçılık belgesinde yazar.</p>
          </>
        ) : (
          <p>Mirasçıları noter, mirasçılık belgesinde netleştirecek.</p>
        )}
        {sonuc.mirasciSonucu.durum === "tamam" && !sonuc.takipEdenMirasciMi && (
          <p className="text-soluk">
            {cevaplar.takipEden.ad ? `${cevaplar.takipEden.ad}, siz` : "Siz"} yasal mirasçı değilsiniz. İşlemleri yürütmek için mirasçıların size noterden vekalet vermesi gerekir.
          </p>
        )}
      </Kart>

      {haklar.length > 0 && (
        <Kart className="flex flex-col gap-2">
          <p className="font-bold">💡 Size ait olabilecek haklar</p>
          <ul className="list-disc pl-5">
            {haklar.map((h) => <li key={h.kod}>{METINLER[h.kod].baslik}</li>)}
          </ul>
        </Kart>
      )}

      {ASAMALAR.map(([asama, etiket]) => {
        const adimlar = sonuc.adimlar.filter((a) => a.asama === asama);
        if (adimlar.length === 0) return null;
        return (
          <section key={asama} className="flex flex-col gap-3">
            <h2 className="text-sm font-bold tracking-wider text-vurgu">{etiket.toLocaleUpperCase("tr-TR")}</h2>
            <ul className="flex flex-col gap-3">
              {adimlar.map((a) => (
                <AdimKarti key={a.kod} adim={a} metin={METINLER[a.kod]} tamam={tamam.has(a.kod)} onTamam={(v) => isaretle(a.kod, v)} sonuc={sonuc} />
              ))}
            </ul>
          </section>
        );
      })}

      <p className="text-sm text-soluk">Bu liste genel bir rehberdir. Kesin bilgi için ilgili kuruma, gerekirse bir avukata ya da mali müşavire danışın.</p>
      <p className="text-sm text-soluk">{GIZLILIK_NOTU}</p>
      <Link href="/" className="text-sm font-bold text-vurgu underline">Baştan başla</Link>

      <div className="fixed inset-x-0 bottom-0 border-t-2 border-cizgi bg-zemin/95 p-4 backdrop-blur">
        <div className="mx-auto max-w-md">
          <Dugme className="w-full" onClick={paylas}>📲 WhatsApp’ta paylaş</Dugme>
        </div>
      </div>
    </Kabuk>
  );
}
