"use client";
// Sahibi: Mert Can (B: Ekranlar) — "Anladığım kadarıyla" onay ekranı
// Yapay zekânın ya da soruların çıkardığı her bilgi liste oluşmadan önce burada onaylanır.
// İsimler burada sorulur ve cihazda kalır (yapay zekâya gitmez).

import { useState } from "react";
import { isimleriUygula, kisiListesi } from "@/lib/agacKur";
import { ozetSatirlari } from "@/lib/ozet";
import type { Cevaplar } from "@/lib/tipler";
import { Dugme, Kart } from "./ui";

type BorcSecimi = "yok" | "var" | "bilinmiyor";

export function OnayEkrani({
  cevaplar,
  eksikAlanlar,
  onOnay,
  onDuzelt,
}: {
  cevaplar: Cevaplar;
  eksikAlanlar: string[];
  onOnay: (c: Cevaplar) => void;
  onDuzelt: () => void;
}) {
  const [tarih, setTarih] = useState(cevaplar.vefatTarihi);
  const borcSoruluyor = eksikAlanlar.includes("borclar");
  const [borc, setBorc] = useState<BorcSecimi>("yok");
  const [isimler, setIsimler] = useState<Record<string, string>>({});

  const guncel: Cevaplar = {
    ...cevaplar,
    vefatTarihi: tarih,
    borclar: borcSoruluyor
      ? { konutKredisi: false, ihtiyacKredisi: borc === "var", krediKarti: false, bilinmiyor: borc === "bilinmiyor" }
      : cevaplar.borclar,
  };
  const ozet = ozetSatirlari(guncel).filter((s) => !(borcSoruluyor && s.startsWith("Bilinen borç")));

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl font-bold">Anladığım kadarıyla</h1>
      <ul className="flex flex-col gap-2">
        {ozet.map((s) => (
          <li key={s} className="flex gap-2">
            <span aria-hidden className="text-vurgu">✓</span>
            {s}
          </li>
        ))}
      </ul>

      <Kart className="flex flex-col gap-3 border-uyari-acik bg-uyari-acik">
        <p className="font-bold text-uyari">Birkaç bilgi daha</p>
        <label className="flex flex-col gap-1">
          <span className="text-sm text-soluk">Vefat tarihi</span>
          <input type="date" value={tarih} onChange={(e) => setTarih(e.target.value)} className="rounded-xl border-2 border-cizgi bg-kart px-3 py-2" />
        </label>
        {borcSoruluyor && (
          <label className="flex flex-col gap-1">
            <span className="text-sm text-soluk">Bildiğiniz bir borcu var mıydı?</span>
            <select value={borc} onChange={(e) => setBorc(e.target.value as BorcSecimi)} className="rounded-xl border-2 border-cizgi bg-kart px-3 py-2">
              <option value="yok">Bilinen borç yok</option>
              <option value="var">Evet, kredi ya da borç vardı</option>
              <option value="bilinmiyor">Emin değilim</option>
            </select>
          </label>
        )}
      </Kart>

      <Kart className="flex flex-col gap-3">
        <p className="font-bold">Listede kullanmak için isimler</p>
        <p className="text-sm text-soluk">İsteğe bağlı. İsimler cihazınızda kalır, yapay zekâya gönderilmez.</p>
        {kisiListesi(guncel).map((k) => (
          <label key={k.kisiId} className="flex flex-col gap-1">
            <span className="text-sm text-soluk">{k.etiket}</span>
            <input
              value={isimler[k.kisiId] ?? ""}
              onChange={(e) => setIsimler((o) => ({ ...o, [k.kisiId]: e.target.value }))}
              className="rounded-xl border-2 border-cizgi bg-kart px-3 py-2"
            />
          </label>
        ))}
      </Kart>

      <Dugme disabled={!tarih} onClick={() => onOnay(isimleriUygula(guncel, isimler))}>Doğru, listemi oluştur</Dugme>
      <Dugme tur="ikincil" onClick={onDuzelt}>Düzelt: soruları tek tek cevaplayacağım</Dugme>
    </div>
  );
}
