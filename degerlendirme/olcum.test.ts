// Sahibi: Akif (C: Yapay zekâ + içerik)
// GERÇEK MODELLE ölçüm. Normal testlerle (npx vitest run) ÇALIŞMAZ; ayrı yapılandırmayla çalıştırılır:
//
//   npx vitest run --config degerlendirme/vitest.config.mts
//
// .env.local'daki LLM_API_KEY kullanılır. Groq'un dakikalık sınırı için istekler arasında beklenir
// (23 hikâye ~8 dakika). ⚠️ Bir tam ölçüm ~85 bin token harcar; Groq ücretsiz katmanında ana modelin
// GÜNLÜK sınırı 200 bin token. Günde en fazla bir kez, sunumdan önceki gün ÇALIŞTIRMAYIN.
// Yalnızca bazı hikâyeler için: OLCUM_SADECE="17,22" (PowerShell: $env:OLCUM_SADECE="17,22").
// Not: OLCUM_SADECE ile çalıştırınca SONUC.md yalnızca o hikâyeleri gösterir.
// Sonuçlar degerlendirme/SONUC.md dosyasına yazılır.

import { existsSync, writeFileSync } from "node:fs";
import path from "node:path";
import { test } from "vitest";
import { hikayedenCikar } from "../app/api/cikar/cikar";
import { HIKAYELER } from "./hikayeler";
import { puanla, type AlanSonucu } from "./puanla";

const ENV = path.resolve(".env.local");
if (existsSync(ENV)) process.loadEnvFile(ENV);
// Talimat ~3 bin token; Groq ücretsiz katmanı model başına dakikada 8 bin token. 20 sn aralık güvenli.
const BEKLEME_MS = Number(process.env.OLCUM_BEKLEME_MS ?? 20000);
const ADET = Number(process.env.OLCUM_ADET ?? HIKAYELER.length);
// Yalnızca bazı hikâyeler: OLCUM_SADECE="17,21,22" (ad başındaki numaralar)
const SADECE = process.env.OLCUM_SADECE?.split(",").map((s) => s.trim().padStart(2, "0"));

const yuzde = (a: number, b: number) => (b === 0 ? "-" : `%${Math.round((100 * a) / b)}`);

test.skipIf(!process.env.LLM_API_KEY)("ölçüm seti (gerçek model)", async () => {
  const satirlar: { ad: string; kaynak: string; sonuclar: AlanSonucu[]; ms: number }[] = [];

  const secilen = SADECE ? HIKAYELER.filter((h) => SADECE.includes(h.ad.slice(0, 2))) : HIKAYELER.slice(0, ADET);
  for (const [i, h] of secilen.entries()) {
    if (i > 0) await new Promise((r) => setTimeout(r, BEKLEME_MS));
    const t0 = Date.now();
    const sonuc = await hikayedenCikar(h.metin);
    const ms = Date.now() - t0;
    const sonuclar = puanla(h.beklenen, sonuc);
    satirlar.push({ ad: h.ad, kaynak: h.kaynak, sonuclar, ms });
    const d = sonuclar.filter((s) => s.dogru).length;
    const m = sonuclar.find((s) => s.alan === "MIRASCILAR")?.dogru ? "✓" : "✗";
    console.log(`${h.ad}: alan ${d}/${sonuclar.length}, mirasçılar ${m}, ${ms} ms`);
  }

  // Toplamlar
  const hepsi = satirlar.flatMap((s) => s.sonuclar);
  const alanlar = hepsi.filter((s) => s.alan !== "MIRASCILAR");
  const mirasci = satirlar.filter((s) => s.sonuclar.find((x) => x.alan === "MIRASCILAR")?.dogru).length;
  const ortMs = Math.round(satirlar.reduce((t, s) => t + s.ms, 0) / satirlar.length);

  const alanBazli = new Map<string, { d: number; t: number }>();
  for (const s of alanlar) {
    const x = alanBazli.get(s.alan) ?? { d: 0, t: 0 };
    x.t++;
    if (s.dogru) x.d++;
    alanBazli.set(s.alan, x);
  }

  const hatalar = satirlar.flatMap((s) =>
    s.sonuclar
      .filter((x) => !x.dogru)
      .map((x) => `| ${s.ad} | ${x.alan} | \`${JSON.stringify(x.beklenen)}\` | \`${JSON.stringify(x.gelen)}\` |`),
  );

  const md = [
    `# Ölçüm sonucu: "Anlatarak başla"`,
    ``,
    `Tarih: ${new Date().toISOString().slice(0, 16).replace("T", " ")} · Model: ${process.env.LLM_MODEL || "openai/gpt-oss-120b (yedek gpt-oss-20b)"} · Hikâye: ${satirlar.length}`,
    ``,
    `| Ölçüt | Sonuç |`,
    `|---|---|`,
    `| **Mirasçılar doğru** (kişi + pay) | **${mirasci}/${satirlar.length} (${yuzde(mirasci, satirlar.length)})** |`,
    `| Alan doğruluğu | ${alanlar.filter((s) => s.dogru).length}/${alanlar.length} (${yuzde(alanlar.filter((s) => s.dogru).length, alanlar.length)}) |`,
    `| Ortalama süre | ${ortMs} ms |`,
    ``,
    `## Alan bazında`,
    ``,
    `| Alan | Doğru |`,
    `|---|---|`,
    ...[...alanBazli.entries()].map(([a, x]) => `| ${a} | ${x.d}/${x.t} (${yuzde(x.d, x.t)}) |`),
    ``,
    `## Hikâye bazında`,
    ``,
    `| Hikâye | Kaynak | Alan | Mirasçılar |`,
    `|---|---|---|---|`,
    ...satirlar.map((s) => {
      const d = s.sonuclar.filter((x) => x.dogru && x.alan !== "MIRASCILAR").length;
      const t = s.sonuclar.filter((x) => x.alan !== "MIRASCILAR").length;
      return `| ${s.ad} | ${s.kaynak} | ${d}/${t} | ${s.sonuclar.find((x) => x.alan === "MIRASCILAR")?.dogru ? "✓" : "✗"} |`;
    }),
    ``,
    `## Hatalar`,
    ``,
    hatalar.length ? `| Hikâye | Alan | Beklenen | Gelen |\n|---|---|---|---|\n${hatalar.join("\n")}` : "Hata yok.",
    ``,
    `Not: Yapay zekânın çıkardığı her bilgi, liste oluşmadan önce onay ekranında kullanıcıya gösterilir ve düzeltilebilir.`,
    ``,
  ].join("\n");

  writeFileSync(path.resolve("degerlendirme/SONUC.md"), md, "utf8");
  console.log(`\nMirasçılar ${mirasci}/${satirlar.length}, alan ${yuzde(alanlar.filter((s) => s.dogru).length, alanlar.length)} → degerlendirme/SONUC.md`);
}, 20 * 60 * 1000);
