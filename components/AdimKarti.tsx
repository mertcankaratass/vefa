"use client";
// Sahibi: Mert Can (B: Ekranlar) — listedeki tek bir adım + "Bu ne demek?" kutusu

import { useState } from "react";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";
import { kalanGunMetni } from "@/lib/sure";
import type { AdimMetni, ListeAdimi, ListeSonucu, SorCevap } from "@/lib/tipler";
import { Dugme } from "./ui";

export function AdimKarti({
  adim,
  metin,
  tamam,
  onTamam,
  sonuc,
}: {
  adim: ListeAdimi;
  metin: AdimMetni;
  tamam: boolean;
  onTamam: (v: boolean) => void;
  sonuc: ListeSonucu;
}) {
  const [acik, setAcik] = useState(false);
  const acil = adim.kalanGun !== null;

  return (
    <li className={`rounded-2xl border-2 bg-kart ${adim.kritik ? "border-vurgu" : "border-cizgi"}`}>
      <div className="flex items-start gap-3 p-4">
        <input
          type="checkbox"
          aria-label={`${metin.baslik}: tamamlandı`}
          className="mt-1 size-5 shrink-0 accent-vurgu"
          checked={tamam}
          onChange={(e) => onTamam(e.target.checked)}
        />
        <button type="button" className="flex flex-1 flex-col items-start gap-1 text-left" onClick={() => setAcik(!acik)} aria-expanded={acik}>
          <span className={`font-bold ${tamam ? "text-soluk line-through" : ""}`}>
            {adim.kritik && !tamam && <span aria-label="Öncelikli">⭐ </span>}
            {metin.baslik}
          </span>
          {acil && !tamam && (
            <span className="rounded-full bg-uyari-acik px-3 py-1 text-sm font-bold text-uyari">
              {kalanGunMetni(adim.kalanGun!)}
              {adim.sonTarih && ` · son gün ${format(parseISO(adim.sonTarih), "d MMMM yyyy", { locale: tr })}`}
            </span>
          )}
          {adim.tur === "hak" && !tamam && <span className="text-sm font-bold text-vurgu">Size ait olabilecek bir hak</span>}
        </button>
        <span aria-hidden className="text-soluk">{acik ? "▴" : "▾"}</span>
      </div>

      {acik && (
        <div className="flex flex-col gap-3 border-t-2 border-zemin2 p-4">
          <p>{metin.aciklama}</p>
          <p><span className="font-bold">Nereye: </span>{metin.nereye}</p>
          {metin.neGotur.length > 0 && <p><span className="font-bold">Ne götürmeli: </span>{metin.neGotur.join(", ")}</p>}
          <p className="text-sm text-soluk">{metin.online ? "Online yapılabilir." : "Yüz yüze yapılır."}</p>
          {metin.ipucu && <p className="rounded-xl bg-vurgu-acik p-3 text-sm">💡 {metin.ipucu}</p>}
          {metin.link && (
            <a href={metin.link} target="_blank" rel="noreferrer" className="font-bold text-vurgu underline">İlgili sayfaya git</a>
          )}
          <SorKutusu adim={adim} sonuc={sonuc} />
        </div>
      )}
    </li>
  );
}

function SorKutusu({ adim, sonuc }: { adim: ListeAdimi; sonuc: ListeSonucu }) {
  const [soru, setSoru] = useState("");
  const [cevap, setCevap] = useState<string | null>(null);
  const [bekliyor, setBekliyor] = useState(false);

  async function sor() {
    setBekliyor(true);
    setCevap(null);
    try {
      const yanit = await fetch("/api/sor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adimKodu: adim.kod,
          soru,
          mirasciSonucu: sonuc.mirasciSonucu,
          takipEdenMirasciMi: sonuc.takipEdenMirasciMi,
        }),
      });
      const veri = (await yanit.json()) as SorCevap;
      setCevap("hata" in veri ? "Şu an cevap veremedik. Lütfen ilgili kuruma danışın." : veri.cevap);
    } catch {
      setCevap("Şu an cevap veremedik. Lütfen ilgili kuruma danışın.");
    } finally {
      setBekliyor(false);
    }
  }

  return (
    <div className="flex flex-col gap-2 rounded-xl bg-zemin2 p-3">
      <p className="text-sm font-bold text-vurgu">BU NE DEMEK?</p>
      <textarea
        value={soru}
        onChange={(e) => setSoru(e.target.value)}
        rows={2}
        placeholder="Takıldığınız yeri sorun"
        className="rounded-xl border-2 border-cizgi bg-kart p-2"
      />
      <Dugme tur="ikincil" disabled={bekliyor || !soru.trim()} onClick={sor}>
        {bekliyor ? "Cevaplanıyor…" : "Sor"}
      </Dugme>
      {cevap && <p className="rounded-xl bg-kart p-3">{cevap}</p>}
    </div>
  );
}
