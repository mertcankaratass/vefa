// Sahibi: Mert Can (B: Ekranlar)
// Tarayıcıda (localStorage) saklama. Sunucuya hiçbir şey gitmez.
// Sadece tarayıcıda çalışır: useEffect içinden ya da olay işleyicilerinden çağırın.

import type { Cevaplar } from "./tipler";
import { kaynakCoz, type Kaynak } from "./kaynak";

const A = {
  cevaplar: "vefa_cevaplar",
  tamamlanan: "vefa_tamamlanan",
  kaynak: "vefa_kaynak",
} as const;

function oku<T>(anahtar: string): T | null {
  try {
    const v = window.localStorage.getItem(anahtar);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
}

function yaz(anahtar: string, deger: unknown) {
  try {
    window.localStorage.setItem(anahtar, JSON.stringify(deger));
  } catch {
    // Gizli sekme ya da dolu depolama: sessizce geç, uygulama yine çalışır.
  }
}

export const cevaplariOku = () => oku<Cevaplar>(A.cevaplar);
export const cevaplariKaydet = (c: Cevaplar) => {
  yaz(A.cevaplar, c);
  yaz(A.tamamlanan, []); // yeni liste, işaretler sıfırlanır
};

export const tamamlananlariOku = () => new Set(oku<string[]>(A.tamamlanan) ?? []);
export const tamamlananlariKaydet = (s: Set<string>) => yaz(A.tamamlanan, [...s]);

export const kaynagiOku = (): Kaynak | null => kaynakCoz(oku<string>(A.kaynak));
export const kaynagiKaydet = (k: Kaynak) => yaz(A.kaynak, k);

// URL'deki ?kaynak=, ?demo=1 ve ?ornek= değerlerini okur (yan etkisiz).
export function urlParametreleri(): { kaynak: Kaynak | null; demo: boolean; ornek: string | null } {
  const p = new URLSearchParams(window.location.search);
  return {
    kaynak: kaynakCoz(p.get("kaynak")) ?? kaynagiOku(),
    demo: p.get("demo") === "1",
    ornek: p.get("ornek"),
  };
}

// URL'de kaynak varsa saklar (QR'dan gelen kullanıcı sonraki sayfalarda da tanınsın).
export function urlKaynaginiSakla() {
  const k = kaynakCoz(new URLSearchParams(window.location.search).get("kaynak"));
  if (k) kaynagiKaydet(k);
}
