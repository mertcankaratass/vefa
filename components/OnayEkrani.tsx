"use client";
// Sahibi: Mert Can (B: Ekranlar) — "Anladığım kadarıyla" onay ekranı
// Yapay zekânın ya da soruların çıkardığı her bilgi liste oluşmadan önce burada onaylanır.
// Yapay zekânın bulamadığı alanlar (eksikAlanlar) burada sorulur; cevaplanmadan liste oluşmaz.
// İsimler burada sorulur ve cihazda kalır (yapay zekâya gitmez).

import { useState, type ReactNode } from "react";
import { isimleriUygula, kisiListesi } from "@/lib/agacKur";
import { eksikleriUygula, sorulacakAlanlar, tumuCevaplandiMi, type EksikCevaplar, type SorulabilenAlan } from "@/lib/eksikler";
import { ozetSatirlari } from "@/lib/ozet";
import type { Cevaplar, EvetHayirBilinmiyor } from "@/lib/tipler";
import { Dugme, Kart } from "./ui";

function Soru({ etiket, children }: { etiket: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-bold text-murekkep">{etiket}</legend>
      {children}
    </fieldset>
  );
}

function Secim<T extends string | boolean | number>({
  deger,
  secenekler,
  onSec,
}: {
  deger: T | undefined;
  secenekler: [T, string][];
  onSec: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {secenekler.map(([v, e]) => (
        <button
          key={String(v)}
          type="button"
          aria-pressed={deger === v}
          onClick={() => onSec(v)}
          className={`rounded-xl border-2 px-3 py-2 text-sm transition ${
            deger === v ? "border-vurgu bg-vurgu-acik font-bold" : "border-cizgi bg-kart hover:border-vurgu"
          }`}
        >
          {e}
        </button>
      ))}
    </div>
  );
}

const EVET_HAYIR: [boolean, string][] = [[true, "Evet"], [false, "Hayır"]];
const VAR_YOK_BILMIYORUM: [EvetHayirBilinmiyor, string][] = [["evet", "Var"], ["hayir", "Yok"], ["bilinmiyor", "Bilmiyorum"]];
const SAYILAR: [number, string][] = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => [n, String(n)]);

export function OnayEkrani({
  cevaplar,
  eksikAlanlar,
  gizliAlanlar = [],
  onOnay,
  onDuzelt,
}: {
  cevaplar: Cevaplar;
  eksikAlanlar: string[];
  // Yapay zekânın hiç bilgi vermediği ve sorulmayan alanlar: özette gösterilmez (lib/eksikler.ts)
  gizliAlanlar?: string[];
  onOnay: (c: Cevaplar) => void;
  onDuzelt: () => void;
}) {
  const sorulacak = sorulacakAlanlar(eksikAlanlar).filter((a) => a !== "vefatTarihi"); // tarih her zaman ayrıca soruluyor
  const [e, setE] = useState<EksikCevaplar>({ vefatTarihi: cevaplar.vefatTarihi || undefined });
  const [isimler, setIsimler] = useState<Record<string, string>>({});
  const g = (degisim: Partial<EksikCevaplar>) => setE((o) => ({ ...o, ...degisim }));

  const guncel = eksikleriUygula(cevaplar, e);
  const cevaplanmamis = new Set(sorulacak.filter((a) => !tumuCevaplandiMi([a], e)));
  const ozet = ozetSatirlari(guncel, new Set([...cevaplanmamis, ...gizliAlanlar]));
  const hazir = !!e.vefatTarihi && cevaplanmamis.size === 0;

  const yakinlik = cevaplar.takipEden.yakinlik;
  const sorular: Record<Exclude<SorulabilenAlan, "vefatTarihi">, ReactNode> = {
    es: (
      <Soru etiket="Eşi var mıydı?">
        <Secim deger={e.es} secenekler={[["yok", "Yoktu"], ["hayatta", "Hayatta"], ["vefat", "Vefat etmiş"]]} onSec={(v) => g({ es: v })} />
      </Soru>
    ),
    cocuklar: (
      <Soru
        etiket={
          yakinlik === "cocuk" ? "Sizinle birlikte hayatta kaç çocuğu var?"
          : yakinlik === "torun" ? "Sizin anne/babanız dışında hayatta kaç çocuğu var?"
          : "Hayatta kaç çocuğu var?"
        }
      >
        <Secim
          deger={e.cocukSayisi}
          secenekler={yakinlik === "cocuk" ? SAYILAR.filter(([n]) => n >= 1) : SAYILAR}
          onSec={(v) => g({ cocukSayisi: v })}
        />
      </Soru>
    ),
    anne: (
      <Soru etiket="Annesi hayatta mı?">
        <Secim deger={e.anne} secenekler={EVET_HAYIR} onSec={(v) => g({ anne: v })} />
      </Soru>
    ),
    baba: (
      <Soru etiket="Babası hayatta mı?">
        <Secim deger={e.baba} secenekler={EVET_HAYIR} onSec={(v) => g({ baba: v })} />
      </Soru>
    ),
    kardesler: (
      <Soru
        etiket={
          yakinlik === "yegen" ? "Sizin anne/babanız dışında hayatta kaç kardeşi var?"
          : yakinlik === "kardes" ? "Sizinle birlikte hayatta kaç kardeşi var?"
          : "Hayatta kaç kardeşi var?"
        }
      >
        <Secim
          deger={e.kardesSayisi}
          secenekler={yakinlik === "kardes" ? SAYILAR.filter(([n]) => n >= 1) : SAYILAR}
          onSec={(v) => g({ kardesSayisi: v })}
        />
      </Soru>
    ),
    calismaDurumu: (
      <Soru etiket="Çalışıyor muydu?">
        <Secim
          deger={e.calismaDurumu}
          secenekler={[["isci", "İşçiydi"], ["memur", "Memurdu"], ["esnaf", "Esnaftı (Bağ-Kur)"], ["emekli", "Emekliydi"], ["calismiyor", "Çalışmıyordu"]]}
          onSec={(v) => g({ calismaDurumu: v })}
        />
      </Soru>
    ),
    vefatSekli: (
      <Soru etiket="Vefat nasıl oldu?">
        <Secim
          deger={e.vefatSekli}
          secenekler={[["hastalik", "Hastalık / doğal"], ["is_kazasi", "İş kazası"], ["trafik_kazasi", "Trafik kazası"], ["diger", "Diğer"]]}
          onSec={(v) => g({ vefatSekli: v })}
        />
      </Soru>
    ),
    varliklar: (
      <>
        <Soru etiket="Üzerine kayıtlı ev ya da arsa var mı?">
          <Secim deger={e.ev} secenekler={EVET_HAYIR} onSec={(v) => g({ ev: v })} />
        </Soru>
        <Soru etiket="Üzerine kayıtlı araç var mı?">
          <Secim deger={e.arac} secenekler={EVET_HAYIR} onSec={(v) => g({ arac: v })} />
        </Soru>
        {cevaplar.varliklar.hisse === "bilinmiyor" && (
          <Soru etiket="Hisse senedi ya da yatırım hesabı var mı?">
            <Secim deger={e.hisse} secenekler={VAR_YOK_BILMIYORUM} onSec={(v) => g({ hisse: v })} />
          </Soru>
        )}
        {cevaplar.varliklar.bes === "bilinmiyor" && (
          <Soru etiket="Bireysel emeklilik (BES) var mı?">
            <Secim deger={e.bes} secenekler={VAR_YOK_BILMIYORUM} onSec={(v) => g({ bes: v })} />
          </Soru>
        )}
      </>
    ),
    borclar: (
      <Soru etiket="Bildiğiniz bir borcu var mıydı?">
        <Secim deger={e.borc} secenekler={[["yok", "Bilinen borç yok"], ["var", "Kredi ya da borç vardı"], ["bilinmiyor", "Emin değilim"]]} onSec={(v) => g({ borc: v })} />
      </Soru>
    ),
    evdeKalanVar: (
      <Soru etiket="Evinde yaşamaya devam eden biri var mı?">
        <Secim deger={e.evdeKalanVar} secenekler={EVET_HAYIR} onSec={(v) => g({ evdeKalanVar: v })} />
      </Soru>
    ),
    gelemeyenMirasci: (
      <Soru etiket="Mirasçılardan işlemlere gelemeyecek biri var mı?">
        <Secim
          deger={e.gelemeyenMirasci}
          secenekler={[["yok", "Hayır"], ["yurt_ici", "Evet, yaşlı / hasta / başka şehirde"], ["yurt_disi", "Evet, yurt dışında"]]}
          onSec={(v) => g({ gelemeyenMirasci: v })}
        />
      </Soru>
    ),
    yetimAyligiCocuk: (
      <Soru etiket="18 yaşından küçük ya da okuyan çocuğu var mı?">
        <Secim deger={e.yetimAyligiCocuk} secenekler={EVET_HAYIR} onSec={(v) => g({ yetimAyligiCocuk: v })} />
      </Soru>
    ),
  };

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

      <Kart className="flex flex-col gap-4 border-uyari-acik bg-uyari-acik">
        <div>
          <p className="font-bold text-uyari">Birkaç bilgi daha</p>
          {sorulacak.length > 0 && <p className="text-sm text-soluk">Bunları anlattıklarınızdan çıkaramadık.</p>}
        </div>
        <label className="flex flex-col gap-1">
          <span className="text-sm font-bold">Vefat tarihi</span>
          <input
            type="date"
            value={e.vefatTarihi ?? ""}
            onChange={(ev) => g({ vefatTarihi: ev.target.value || undefined })}
            className="rounded-xl border-2 border-cizgi bg-kart px-3 py-2"
          />
        </label>
        {sorulacak.map((a) => (
          <div key={a}>{sorular[a as Exclude<SorulabilenAlan, "vefatTarihi">]}</div>
        ))}
      </Kart>

      <Kart className="flex flex-col gap-3">
        <p className="font-bold">Listede kullanmak için isimler</p>
        <p className="text-sm text-soluk">İsteğe bağlı. İsimler cihazınızda kalır, yapay zekâya gönderilmez.</p>
        {kisiListesi(guncel).map((k) => (
          <label key={k.kisiId} className="flex flex-col gap-1">
            <span className="text-sm text-soluk">{k.etiket}</span>
            <input
              value={isimler[k.kisiId] ?? ""}
              onChange={(ev) => setIsimler((o) => ({ ...o, [k.kisiId]: ev.target.value }))}
              className="rounded-xl border-2 border-cizgi bg-kart px-3 py-2"
            />
          </label>
        ))}
      </Kart>

      {!hazir && <p className="text-sm text-uyari">Listeyi oluşturmak için yukarıdaki soruları cevaplayın.</p>}
      <Dugme disabled={!hazir} onClick={() => onOnay(isimleriUygula(guncel, isimler))}>Doğru, listemi oluştur</Dugme>
      <Dugme tur="ikincil" onClick={onDuzelt}>Düzelt: soruları tek tek cevaplayacağım</Dugme>
    </div>
  );
}
