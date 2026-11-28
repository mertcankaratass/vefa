// Sahibi: Mert Can (B: Ekranlar) — küçük, ortak arayüz parçaları
import type { ButtonHTMLAttributes, ReactNode } from "react";

export function Kabuk({ children }: { children: ReactNode }) {
  return <main className="mx-auto flex w-full max-w-md flex-col gap-5 px-5 pb-28 pt-8">{children}</main>;
}

export function MarkaSatiri({ kurum }: { kurum: string | null }) {
  return <p className="text-sm font-bold text-vurgu">{kurum ? `${kurum} × Vefa` : "Vefa"}</p>;
}

type DugmeProps = ButtonHTMLAttributes<HTMLButtonElement> & { tur?: "ana" | "ikincil" | "yalin" };

export function Dugme({ tur = "ana", className = "", ...p }: DugmeProps) {
  const stil = {
    ana: "bg-vurgu text-zemin hover:opacity-90 disabled:opacity-50",
    ikincil: "border-2 border-vurgu text-vurgu hover:bg-vurgu-acik disabled:opacity-50",
    yalin: "text-vurgu underline underline-offset-4",
  }[tur];
  return <button type="button" className={`rounded-full px-5 py-3 font-bold transition ${stil} ${className}`} {...p} />;
}

export function Secenek({ secili, onClick, children }: { secili: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={secili}
      className={`rounded-2xl border-2 px-4 py-3 text-left transition ${
        secili ? "border-vurgu bg-vurgu-acik font-bold" : "border-cizgi bg-kart hover:border-vurgu"
      }`}
    >
      {children}
    </button>
  );
}

export function Kart({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border-2 border-cizgi bg-kart p-4 ${className}`}>{children}</section>;
}

export const GIZLILIK_NOTU =
  "Hiçbir veriyi saklamıyoruz. Anlattığınız metin ve sorduğunuz sorular yalnızca cevap üretmek için yapay zekâya gönderilir. İsterseniz soruları tek tek cevaplayıp yapay zekâyı hiç kullanmadan listeyi alabilirsiniz.";
