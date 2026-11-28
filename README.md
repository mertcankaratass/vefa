# Vefa

**Kaybın ardından yapılacakları sıraya koyan asistan.** Fountain Hackathon 2026 · Fountain of Life

Bir yakınını kaybeden aile durumunu anlatır ya da birkaç soruyu cevaplar. Vefa mirasçıları belirler, aileye uyan adımları sıraya koyar, kritik son tarihleri gösterir ve listeyi WhatsApp'tan aileyle paylaşır.

## Ekip

| Kim | Rol | Branch |
|---|---|---|
| Mahmut | A: Beyin (mirasçı hesabı, kurallar, testler) | `beyin` |
| Mert Can | B: Ekranlar (arayüz, QR kart, paylaşım, kurulum) | `ekranlar` |
| Akif | C: Yapay zekâ + içerik (API'ler, metinler, gizlilik, sunum) | `yapay-zeka` |

Çalışma planı: [docs/EKIP.md](docs/EKIP.md) · Ürün dokümanı: [docs/VEFA_PROJE.md](docs/VEFA_PROJE.md)

## Kurulum

Node.js (LTS) gerekir.

```bash
npm install
cp .env.example .env.local   # LLM_API_KEY (Groq), yapay zekâ özellikleri için
npm run dev                  # http://localhost:3000
npm test                     # testler
```

## Denemek için

| Adres | Ne gösterir |
|---|---|
| `/?kaynak=belediye&demo=1` | QR karttan gelmiş gibi başlangıç ekranı, demo tarihiyle |
| `/liste?ornek=kaya&demo=1` | Akıştan geçmeden Kaya Dayı listesi (83 ve 111 gün) |
| `/kart?kaynak=belediye` | Yazdırılabilir QR kart |

Canlı site: https://vefa-iota.vercel.app

## Nasıl çalışıyor

1. **Anlatarak başla ya da soruları cevapla.** Kullanıcı durumu kendi cümleleriyle yazar (`/api/cikar`) ya da soruları tek tek cevaplar. Yapay zekâyı hiç kullanmadan da liste çıkar.
2. **Onay ekranı.** Yapay zekânın anladıkları gösterilir. Bulamadığı her alan ayrıca sorulur, tahmin edilmez. Hepsi cevaplanmadan liste oluşmaz.
3. **Kişiye özel liste.** Mirasçılar ve payları, 24 adımlık kural setinden aileye uyan adımlar (ilk hafta → 3 ay → 4 ay → sonra), son tarihler ve kalan gün sayıları.
4. **"Bu ne demek?"** Her adım için soru sorulabilir (`/api/sor`). Model, kuralların hesapladığı mirasçı listesini görür ve ona göre açıklar.
5. **Paylaşım.** Liste WhatsApp'tan aileye gönderilir.

**Yapay zekâ karar vermez.** Mirasçıları, payları ve süreleri kurallar belirler (`lib/mirascilar.ts`, `lib/adimlar.ts`, `lib/listeOlustur.ts`). Model yalnızca metni yapılandırır ve açıklama yapar. Reddi miras gibi hassas sorularda model kullanılmaz, sabit ve teyitli metin gösterilir.

## Gizlilik

- Veritabanı yok, hesap yok. Cevaplar yalnızca kullanıcının tarayıcısında (localStorage) tutulur.
- İsim istenmez. Yazılırsa "Ad Hanım/Bey" kalıbındaki isimler, T.C. kimlik no, IBAN, telefon ve e-posta modele gitmeden silinir (`lib/maske.ts`).
- Kullanıcı metni ve sorular loglanmaz.

## Teknik yapı

- Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Vitest
- Yapay zekâ: Groq ücretsiz katmanı (`openai/gpt-oss-120b`, yedek `openai/gpt-oss-20b`), bağlantı `lib/llm.ts`'te. Yapay zekâ cevap vermezse kullanıcı soruları tek tek cevaplayarak devam eder.
- Testler `tests/` klasöründe: mirasçı hesabı, adım kuralları, süreler, maskeleme ve API'ler.

## Şu anki durum

- **Ekranlar (B):** Başlangıç, soru akışı, onay ekranı (eksik alanları soran), liste, adım ayrıntısı, "Bu ne demek?", WhatsApp paylaşımı ve QR kart çalışıyor.
- **Kurallar (A):** Mirasçı hesabı (1. ve 2. zümre, eşin payı, vefat etmiş mirasçının yerine çocuklarının geçmesi) ve 24 adımlık kural motoru çalışıyor, testlerle korunuyor. 3. zümre (büyükanne/büyükbaba) şimdilik kapsam dışı.
- **Yapay zekâ (C):** `/api/cikar` ve `/api/sor` Groq'a bağlı. Yedek model, kişisel bilgi maskeleme ve konu dışı istek koruması var. Bazı metinler hukukçu teyidi bekliyor (`lib/metinler.ts` içindeki `TEYIT` işaretleri).

## Kurallar

- Her dosyanın tek sahibi var (bkz. `AGENTS.md` ve EKIP.md bölüm 5).
- `lib/tipler.ts` ortak sözleşme: üç kişinin onayı olmadan değişmez.
- Herkes kendi branch'inde çalışır, 1–2 saatte bir `main`'e küçük birleştirmeler yapar.
- `.env.local` ve API anahtarları repoya girmez.
