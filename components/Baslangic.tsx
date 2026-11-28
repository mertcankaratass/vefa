"use client";
// Sahibi: Mert Can (B: Ekranlar) — başlangıç: anlat ya da soruları cevapla → onay → liste

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BOS_FORM, formdanCevaplar } from "@/lib/agacKur";
import { bilinmeyenAlanlar } from "@/lib/eksikler";
import { kurumAdi } from "@/lib/kaynak";
import { cevaplariKaydet, urlKaynaginiSakla, urlParametreleri } from "@/lib/saklama";
import { useIstemcide } from "@/lib/useIstemcide";
import type { Cevaplar, CikarCevap } from "@/lib/tipler";
import { OnayEkrani } from "./OnayEkrani";
import { SoruAkisi } from "./SoruAkisi";
import { Dugme, GIZLILIK_NOTU, Kabuk, MarkaSatiri } from "./ui";

type Ekran = "giris" | "sorular" | "onay";

export function Baslangic() {
  const router = useRouter();
  const istemci = useIstemcide();
  const url = istemci ? urlParametreleri() : null;
  const kurum = kurumAdi(url?.kaynak ?? null);
  const demo = url?.demo ?? false;
  const [ekran, setEkran] = useState<Ekran>("giris");
  const [metin, setMetin] = useState("");
  const [bekliyor, setBekliyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const [cevaplar, setCevaplar] = useState<Cevaplar | null>(null);
  const [eksikAlanlar, setEksikAlanlar] = useState<string[]>([]);
  const [gizliAlanlar, setGizliAlanlar] = useState<string[]>([]);

  useEffect(() => {
    urlKaynaginiSakla();
  }, []);

  async function anlat() {
    setBekliyor(true);
    setHata(null);
    try {
      const yanit = await fetch("/api/cikar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ metin }),
      });
      const veri = (await yanit.json()) as CikarCevap;
      if ("hata" in veri) throw new Error(veri.hata);
      // Eksik alanlar varsayılanlarla doldurulur, kullanıcı onay ekranında kontrol eder.
      setCevaplar({ ...formdanCevaplar(BOS_FORM), ...veri.cevaplar } as Cevaplar);
      setEksikAlanlar(veri.eksikAlanlar);
      setGizliAlanlar(bilinmeyenAlanlar(veri.cevaplar, veri.eksikAlanlar));
      setEkran("onay");
    } catch {
      setHata("Şu an anlatılanı işleyemedik. Soruları tek tek cevaplayarak devam edebilirsiniz.");
    } finally {
      setBekliyor(false);
    }
  }

  function onayla(c: Cevaplar) {
    cevaplariKaydet(c);
    router.push(demo ? "/liste?demo=1" : "/liste");
  }

  return (
    <Kabuk>
      <MarkaSatiri kurum={kurum} />

      {ekran === "giris" && (
        <>
          <h1 className="text-3xl font-bold">Başınız sağ olsun.</h1>
          <p className="text-soluk">Önümüzdeki süreçte yapılacakları sizin için sıraya koyalım. İstediğiniz zaman ara verebilirsiniz.</p>
          <label className="flex flex-col gap-2">
            <span className="font-bold">Durumu kendi cümlelerinizle anlatın</span>
            <textarea
              value={metin}
              onChange={(e) => setMetin(e.target.value)}
              rows={7}
              placeholder="Örneğin: Dayım geçen hafta vefat etti. Anneannemle yaşıyordu, belediyede işçiydi…"
              className="rounded-2xl border-2 border-cizgi bg-kart p-4"
            />
            <span className="text-sm text-soluk">İsim yazmanıza gerek yok: “dayım”, “annem” gibi yazın.</span>
          </label>
          {hata && <p className="rounded-2xl bg-uyari-acik p-3 text-uyari">{hata}</p>}
          <Dugme disabled={bekliyor || metin.trim().length < 10} onClick={anlat}>
            {bekliyor ? "Anlamaya çalışıyorum…" : "Devam et"}
          </Dugme>
          <Dugme tur="yalin" onClick={() => setEkran("sorular")}>ya da soruları tek tek cevaplayın</Dugme>
          <p className="text-sm text-soluk">{GIZLILIK_NOTU}</p>
        </>
      )}

      {ekran === "sorular" && (
        <SoruAkisi
          onVazgec={() => setEkran("giris")}
          onBitti={(c) => {
            setCevaplar(c);
            setEksikAlanlar([]);
            setGizliAlanlar([]);
            setEkran("onay");
          }}
        />
      )}

      {ekran === "onay" && cevaplar && (
        <OnayEkrani cevaplar={cevaplar} eksikAlanlar={eksikAlanlar} gizliAlanlar={gizliAlanlar} onOnay={onayla} onDuzelt={() => setEkran("sorular")} />
      )}
    </Kabuk>
  );
}
