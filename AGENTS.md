<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Vefa ekip kuralları

Ayrıntılar: `docs/EKIP.md` ve `docs/VEFA_PROJE.md`.

- **Dosya sahipliği:** Her dosyanın tek sahibi var (EKIP.md bölüm 5). Sadece kendi alanındaki dosyaları değiştir.
  - Mert Can (B: Ekranlar): `app/page.tsx`, `app/liste/`, `app/kart/`, `app/layout.tsx`, `app/globals.css`, `components/`, `lib/agacKur.ts`, `lib/ozet.ts`, `lib/paylas.ts`, `lib/kaynak.ts`, `lib/saklama.ts`, `lib/useIstemcide.ts`
  - Mahmut (A: Beyin): `lib/mirascilar.ts`, `lib/adimlar.ts`, `lib/listeOlustur.ts`, `lib/demo.ts`, kural testleri
  - Akif (C: Yapay zekâ + içerik): `lib/metinler.ts`, `lib/llm.ts`, `lib/maske.ts`, `app/api/cikar/`, `app/api/sor/`
  - Ortak (üç kişinin onayıyla): `lib/tipler.ts`, `lib/ornekler.ts`
- **Yapay zekâ karar vermez:** Mirasçıları, payları, süreleri ve hangi adımın çıkacağını yalnızca kurallar belirler.
- **`/api/sor`:** Modele kuralların hesapladığı mirasçı listesi verilir; model pay hesaplamaz, listeden aktarır.
- **Gizlilik:** Kullanıcı metni ve soruları asla loglanmaz. İsim istenmez; isimler onay ekranında sorulur ve cihazda kalır.
- **Tarayıcı değerleri:** localStorage, URL ve "bugün" yalnızca `useIstemcide()` true iken okunur (Cache Components açık).
- **Demo:** `?demo=1` tarihi 29 Kasım 2026'ya sabitler; `/liste?ornek=kaya&demo=1` akıştan geçmeden Kaya Dayı listesini açar.
