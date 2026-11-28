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
cp .env.example .env.local   # Akif API anahtarını ekler
npm run dev                  # http://localhost:3000
npm test                     # testler
```

## Denemek için

| Adres | Ne gösterir |
|---|---|
| `/?kaynak=belediye&demo=1` | QR karttan gelmiş gibi başlangıç ekranı, demo tarihiyle |
| `/liste?ornek=kaya&demo=1` | Akıştan geçmeden Kaya Dayı listesi (83 ve 111 gün) |
| `/kart?kaynak=belediye` | Yazdırılabilir QR kart |

## Şu anki durum

- **Ekranlar (B):** Başlangıç, soru akışı, onay, liste, adım ayrıntısı, "Bu ne demek?", WhatsApp paylaşımı ve QR kart çalışıyor.
- **Kurallar (A):** `lib/listeOlustur.ts` şimdilik her cevaba Kaya Dayı'nın sahte listesini döndürüyor. Mahmut gerçek kuralları yazacak; imza değişmeyecek.
- **Yapay zekâ (C):** `/api/cikar` ve `/api/sor` şimdilik sabit cevap döndürüyor. `lib/metinler.ts` taslak metinler içeriyor. Akif gerçek bağlantıyı ve metinleri yazacak.

## Kurallar

- Her dosyanın tek sahibi var (bkz. `AGENTS.md` ve EKIP.md bölüm 5).
- `lib/tipler.ts` ortak sözleşme: üç kişinin onayı olmadan değişmez.
- Herkes kendi branch'inde çalışır, 1–2 saatte bir `main`'e küçük birleştirmeler yapar.
- `.env.local` ve API anahtarları repoya girmez.
