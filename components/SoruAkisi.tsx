"use client";
// Sahibi: Mert Can (B: Ekranlar) — soruları tek tek soran akış (yapay zekâsız yol)

import { useState, type ReactNode } from "react";
import { BOS_FORM, formdanCevaplar, type FormCevaplari } from "@/lib/agacKur";
import type { Cevaplar, EvetHayirBilinmiyor, Yakinlik } from "@/lib/tipler";
import { Dugme, Secenek } from "./ui";

type Adim = { soru: string; aciklama?: string; gorunur?: (f: FormCevaplari) => boolean; gecerli?: (f: FormCevaplari) => boolean; icerik: ReactNode };

const YAKINLIK: [Yakinlik, string][] = [
  ["cocuk", "Annem ya da babam"],
  ["es", "Eşim"],
  ["kardes", "Kardeşim"],
  ["yegen", "Dayım, teyzem, amcam ya da halam"],
  ["torun", "Dedem, anneannem ya da babaannem"],
  ["diger", "Başka bir yakınım"],
];

export function SoruAkisi({ onBitti, onVazgec }: { onBitti: (c: Cevaplar) => void; onVazgec: () => void }) {
  const [f, setF] = useState<FormCevaplari>(BOS_FORM);
  const [sira, setSira] = useState(0);
  const g = (degisim: Partial<FormCevaplari>) => setF((o) => ({ ...o, ...degisim }));

  const sayilar = (alan: "cocukSayisi" | "kardesSayisi", en = 0) => (
    <div className="grid grid-cols-4 gap-2">
      {[0, 1, 2, 3, 4, 5, 6, 7].filter((n) => n >= en).map((n) => (
        <Secenek key={n} secili={f[alan] === n} onClick={() => g({ [alan]: n })}>
          {n === 7 ? "7+" : n}
        </Secenek>
      ))}
    </div>
  );

  const ebh = (deger: EvetHayirBilinmiyor, ayarla: (v: EvetHayirBilinmiyor) => void) => (
    <div className="grid grid-cols-3 gap-2">
      {(["evet", "hayir", "bilinmiyor"] as const).map((v) => (
        <Secenek key={v} secili={deger === v} onClick={() => ayarla(v)}>
          {{ evet: "Var", hayir: "Yok", bilinmiyor: "Bilmiyorum" }[v]}
        </Secenek>
      ))}
    </div>
  );

  const evetHayir = (deger: boolean, ayarla: (v: boolean) => void) => (
    <div className="grid grid-cols-2 gap-2">
      <Secenek secili={deger} onClick={() => ayarla(true)}>Evet</Secenek>
      <Secenek secili={!deger} onClick={() => ayarla(false)}>Hayır</Secenek>
    </div>
  );

  const kutu = (etiket: string, deger: boolean, ayarla: (v: boolean) => void) => (
    <label className="flex items-center gap-3 rounded-2xl border-2 border-cizgi bg-kart px-4 py-3">
      <input type="checkbox" className="size-5 accent-vurgu" checked={deger} onChange={(e) => ayarla(e.target.checked)} />
      {etiket}
    </label>
  );

  const adimlar: Adim[] = [
    {
      soru: "Vefat tarihi nedir?",
      gecerli: (x) => x.vefatTarihi !== "",
      icerik: (
        <input
          type="date"
          value={f.vefatTarihi}
          onChange={(e) => g({ vefatTarihi: e.target.value })}
          className="w-full rounded-2xl border-2 border-cizgi bg-kart px-4 py-3"
        />
      ),
    },
    {
      soru: "Vefat eden sizin neyiniz?",
      icerik: (
        <div className="flex flex-col gap-2">
          {YAKINLIK.map(([v, e]) => (
            <Secenek key={v} secili={f.yakinlik === v} onClick={() => g({ yakinlik: v })}>{e}</Secenek>
          ))}
        </div>
      ),
    },
    {
      soru: "Eşi var mıydı?",
      gorunur: (x) => x.yakinlik !== "es",
      icerik: (
        <div className="grid grid-cols-3 gap-2">
          <Secenek secili={f.es === "yok"} onClick={() => g({ es: "yok" })}>Yoktu</Secenek>
          <Secenek secili={f.es === "hayatta"} onClick={() => g({ es: "hayatta" })}>Hayatta</Secenek>
          <Secenek secili={f.es === "vefat"} onClick={() => g({ es: "vefat" })}>Vefat etmiş</Secenek>
        </div>
      ),
    },
    {
      soru: f.yakinlik === "yegen" ? "Sizin anneniz ya da babanız (vefat edenin kardeşi) hayatta mı?" : "Sizin anneniz ya da babanız (vefat edenin çocuğu) hayatta mı?",
      gorunur: (x) => x.yakinlik === "yegen" || x.yakinlik === "torun",
      icerik: evetHayir(f.ebeveynHayatta, (v) => g({ ebeveynHayatta: v })),
    },
    {
      soru:
        f.yakinlik === "cocuk" ? "Sizinle birlikte hayatta kaç çocuğu var?"
        : f.yakinlik === "torun" ? "Sizin anne ya da babanız dışında hayatta kaç çocuğu var?"
        : "Hayatta kaç çocuğu var?",
      icerik: sayilar("cocukSayisi", f.yakinlik === "cocuk" ? 1 : 0),
    },
    {
      soru: "Annesi ve babası hayatta mı?",
      icerik: (
        <div className="flex flex-col gap-2">
          {kutu("Annesi hayatta", f.anneHayatta, (v) => g({ anneHayatta: v }))}
          {kutu("Babası hayatta", f.babaHayatta, (v) => g({ babaHayatta: v }))}
        </div>
      ),
    },
    {
      soru:
        f.yakinlik === "kardes" ? "Sizinle birlikte hayatta kaç kardeşi var?"
        : f.yakinlik === "yegen" ? "Sizin anne ya da babanız dışında hayatta kaç kardeşi var?"
        : "Hayatta kaç kardeşi var?",
      aciklama: "Vefat etmiş ama çocuğu olan bir kardeşi varsa mirasçılar değişebilir; bunu noter mirasçılık belgesinde netleştirir.",
      gorunur: (x) => x.yakinlik === "kardes" || x.yakinlik === "yegen" || (x.cocukSayisi === 0 && x.yakinlik !== "cocuk" && x.yakinlik !== "torun"),
      icerik: sayilar("kardesSayisi", f.yakinlik === "kardes" ? 1 : 0),
    },
    {
      soru: "Çalışıyor muydu?",
      icerik: (
        <div className="flex flex-col gap-2">
          {([["isci", "İşçiydi (SGK)"], ["memur", "Memurdu"], ["esnaf", "Kendi işi vardı (Bağ-Kur)"], ["emekli", "Emekliydi"], ["calismiyor", "Çalışmıyordu"]] as const).map(([v, e]) => (
            <Secenek key={v} secili={f.calismaDurumu === v} onClick={() => g({ calismaDurumu: v })}>{e}</Secenek>
          ))}
        </div>
      ),
    },
    {
      soru: "Vefat nasıl oldu?",
      aciklama: "Kaza sonucu olduysa ek haklar olabilir.",
      icerik: (
        <div className="flex flex-col gap-2">
          {([["hastalik", "Hastalık ya da doğal sebepler"], ["is_kazasi", "İş kazası"], ["trafik_kazasi", "Trafik kazası"], ["diger", "Diğer"]] as const).map(([v, e]) => (
            <Secenek key={v} secili={f.vefatSekli === v} onClick={() => g({ vefatSekli: v })}>{e}</Secenek>
          ))}
        </div>
      ),
    },
    {
      soru: "Üzerine kayıtlı neler var?",
      icerik: (
        <div className="flex flex-col gap-3">
          {kutu("Ev ya da arsa", f.varliklar.ev, (v) => g({ varliklar: { ...f.varliklar, ev: v } }))}
          {kutu("Araç", f.varliklar.arac, (v) => g({ varliklar: { ...f.varliklar, arac: v } }))}
          <p className="text-sm font-bold text-soluk">Hisse senedi ya da yatırım hesabı</p>
          {ebh(f.varliklar.hisse, (v) => g({ varliklar: { ...f.varliklar, hisse: v } }))}
          <p className="text-sm font-bold text-soluk">Bireysel emeklilik (BES)</p>
          {ebh(f.varliklar.bes, (v) => g({ varliklar: { ...f.varliklar, bes: v } }))}
        </div>
      ),
    },
    {
      soru: "Bildiğiniz borçları var mıydı?",
      icerik: (
        <div className="flex flex-col gap-2">
          {kutu("Konut kredisi", f.borclar.konutKredisi, (v) => g({ borclar: { ...f.borclar, konutKredisi: v } }))}
          {kutu("İhtiyaç ya da işletme kredisi", f.borclar.ihtiyacKredisi, (v) => g({ borclar: { ...f.borclar, ihtiyacKredisi: v } }))}
          {kutu("Kredi kartı borcu", f.borclar.krediKarti, (v) => g({ borclar: { ...f.borclar, krediKarti: v } }))}
          {kutu("Emin değilim, bilmediğim borçlar olabilir", f.borclar.bilinmiyor, (v) => g({ borclar: { ...f.borclar, bilinmiyor: v } }))}
        </div>
      ),
    },
    {
      soru: "Evinde yaşamaya devam eden biri var mı?",
      aciklama: "Varsa abonelikler kapatılmaz, devredilir.",
      icerik: evetHayir(f.evdeKalanVar, (v) => g({ evdeKalanVar: v })),
    },
    {
      soru: "Mirasçılardan işlemlere gelemeyecek biri var mı?",
      icerik: (
        <div className="flex flex-col gap-2">
          <Secenek secili={f.gelemeyenMirasci === "yok"} onClick={() => g({ gelemeyenMirasci: "yok" })}>Hayır, herkes gelebilir</Secenek>
          <Secenek secili={f.gelemeyenMirasci === "yurt_ici"} onClick={() => g({ gelemeyenMirasci: "yurt_ici" })}>Evet, yaşlı, hasta ya da başka şehirde</Secenek>
          <Secenek secili={f.gelemeyenMirasci === "yurt_disi"} onClick={() => g({ gelemeyenMirasci: "yurt_disi" })}>Evet, yurt dışında</Secenek>
        </div>
      ),
    },
    {
      soru: "18 yaşından küçük ya da okuyan çocuğu var mı?",
      gorunur: (x) => x.cocukSayisi > 0 || x.yakinlik === "torun",
      icerik: evetHayir(f.yetimAyligiCocuk, (v) => g({ yetimAyligiCocuk: v })),
    },
  ];

  const gorunenler = adimlar.filter((a) => !a.gorunur || a.gorunur(f));
  const i = Math.min(sira, gorunenler.length - 1);
  const adim = gorunenler[i];
  const sonMu = i === gorunenler.length - 1;
  const gecerli = !adim.gecerli || adim.gecerli(f);

  return (
    <div className="flex flex-col gap-5">
      <div className="h-2 w-full overflow-hidden rounded-full bg-zemin2" aria-hidden>
        <div className="h-full bg-vurgu transition-all" style={{ width: `${((i + 1) / gorunenler.length) * 100}%` }} />
      </div>
      <p className="text-sm text-soluk">Soru {i + 1} / {gorunenler.length}</p>
      <h1 className="text-2xl font-bold">{adim.soru}</h1>
      {adim.aciklama && <p className="text-soluk">{adim.aciklama}</p>}
      {adim.icerik}
      <div className="flex gap-3 pt-2">
        <Dugme tur="ikincil" onClick={() => (i === 0 ? onVazgec() : setSira(i - 1))}>Geri</Dugme>
        <Dugme className="flex-1" disabled={!gecerli} onClick={() => (sonMu ? onBitti(formdanCevaplar(f)) : setSira(i + 1))}>
          {sonMu ? "Bitir" : "İleri"}
        </Dugme>
      </div>
    </div>
  );
}
