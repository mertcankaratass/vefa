# 👥 Vefa: Üç Kişiyle Eşzamanlı Çalışma Planı

> Bu dosya, Vefa'yı üç kişinin **aynı anda, birbirini beklemeden ve birbirinin kodunu bozmadan** yazması için hazırlandı. Ürünün kendisi için bkz. [VEFA_PROJE.md](VEFA_PROJE.md).

---

## 0. Özet: üç kural

1. **Önce sözleşme, sonra kod.** İlk 45 dakikada üçünüz birlikte ortak tipleri (`lib/tipler.ts`) ve örnek verileri (`lib/ornekler.ts`) yazarsınız. Herkes bundan sonra bu sözleşmeye göre çalışır.
2. **Her dosyanın tek bir sahibi var.** İki kişi aynı dosyayı değiştirmez. Başkasının dosyasında bir şey gerekiyorsa sahibine söylenir.
3. **Kimse kimseyi beklemez.** Herkes başta sahte (örnek) veriyle çalışır. Gerçek parçalar hazır oldukça sahteler tek satırla değiştirilir.

---

## 1. Roller

| Rol | Kim? | Ne yapar | Kime yatkın |
|---|---|---|---|
| **A: Beyin** | **Mahmut** | Mirasçı hesabı, adım koşulları, son tarihler, testler, demo tarihi | Mantık kurmayı ve TypeScript'i seven |
| **B: Ekranlar** | **Mert Can** | Repo, Next.js ve Vercel kurulumu, başlangıç, onay ve liste ekranları, QR kart, WhatsApp paylaşımı, tasarım, deploy | Arayüz ve tasarım seven |
| **C: Yapay zekâ + içerik** | **Akif** | İki yapay zekâ özelliği, 24 adımın metinleri, gizlilik (maskeleme, loglamama), avukat teyidi, müşteri görüşmeleri, sunum | Yazmayı ve insanlarla konuşmayı seven |

**Neden böyle:** Repoyu Mert Can açıyor ve kurulum işleri zaten B'nin ilk görevi. Mahmut ile Akif'in rolleri şimdilik öneri: ilk 45 dakikada kim mantığa, kim içeriğe ve insanlarla konuşmaya daha yatkınsa ona göre yer değiştirebilirsiniz. Değiştirirseniz bu tabloyu ve bölüm 7, 9 ve 11'deki isimleri güncelleyin.

C'nin işinin bir kısmı kodsuz (metinler, görüşmeler, sunum), bu yüzden Akif cumartesi öğleden sonra sahaya çıkabilir. Sunumu Akif hazırlar ama ürünü en iyi bilen Mert Can sunumun provasına mutlaka katılır.

---

## 2. İlk 45 dakika: üçünüz birlikte

| # | İş | Kim |
|---|---|---|
| 1 | GitHub'da repo açılır, Mahmut ve Akif eklenir. | Mert Can |
| 2 | Next.js projesi kurulur (`npx create-next-app@latest vefa --typescript --tailwind --app --eslint`), `date-fns`, `qrcode.react` ve `vitest` eklenir, `main`'e gönderilir. | Mert Can |
| 3 | Vercel'e bağlanır. Her branch için otomatik önizleme linki çıkar. | Mert Can |
| 4 | **Önce sadece sözleşme: `lib/tipler.ts`** (bkz. bölüm 3). İlk 15 dakikada yazılır, **tek başına `main`'e gönderilir ve dondurulur.** Başka hiçbir dosyayla aynı anda gönderilmez, böylece sonradan çakışma çıkmaz. | Üçü birlikte |
| 5 | **Sonra örnek veriler: `lib/ornekler.ts`** (bkz. bölüm 4), ayrı bir gönderimle. | Üçü birlikte |
| 6 | `lib/demo.ts` yazılır: `DEMO_TARIHI = 29 Kasım 2026`. | Mahmut |
| 7 | Sahte parçalar (bölüm 6) eklenir, proje çalışıyor mu bakılır, `main`'e gönderilir. | Herkes kendi parçasını |
| 8 | Herkes kendi branch'ini açar ve dağılır. | Herkes |

**Node.js:** Projeyi çalıştıracak herkesin bilgisayarında Node.js (LTS) kurulu olmalı. Kurulu değilse ilk iş bu.

**API anahtarı:** Ücretsiz yapay zekâ API'si kullanılıyor: **Groq ücretsiz katmanı** (yedek: Gemini ücretsiz katmanı; ayrıntı VEFA_PROJE.md 12.6). Anahtarı Akif (C) alır, `.env.local` dosyasına koyar ve Vercel ayarlarına ekler. `.env.local` **asla** repoya girmez.

---

## 3. Sözleşme: `lib/tipler.ts`

Üç kişinin ortak dili bu dosya. **Üçünüzün onayı olmadan değiştirilmez.** Biri yeni bir alan isterse önce grupta söyler, üçü kabul edince eklenir.

İçinde olması gerekenler:

```ts
// 24 adım kodu: A'nın kurallarını ve C'nin metinlerini birbirine bağlar
export const ADIM_KODLARI = [
  "VEKALET", "MIRASCILIK", "RISK", "BANKA_SORGU", "YATIRIM_SORGU",
  "ISVEREN_ISCI", "ISVEREN_MEMUR", "KAZA_AVUKAT",
  "REDDI_MIRAS", "CENAZE_ODENEGI", "DUL_AYLIGI", "YETIM_AYLIGI", "ANNE_BABA_AYLIGI",
  "HAYAT_SIGORTASI", "BES", "ABONELIK_DEVIR", "ABONELIK_KAPAT", "HAT_DIJITAL",
  "VERASET_BEYANNAMESI", "ILISIK_KESME", "BANKA_PARA", "ARACI_KURUM", "TAPU", "ARAC",
] as const;
export type AdimKodu = (typeof ADIM_KODLARI)[number];

// Aile ağacındaki bir kişi (çocuk, kardeş, onların çocukları)
export type Kisi = { id: string; ad?: string; hayatta: boolean; cocuklar: Kisi[] };

// Kullanıcının cevapları (sorulardan ya da yapay zekâdan gelir, kullanıcı onaylar)
export type Cevaplar = {
  vefatTarihi: string;                                  // "YYYY-MM-DD"
  vefatEdenAdi?: string;
  es: { var: boolean; hayatta: boolean; ad?: string };
  cocuklar: Kisi[];
  anne: { hayatta: boolean; ad?: string };
  baba: { hayatta: boolean; ad?: string };
  kardesler: Kisi[];                                    // MVP: hepsi öz kardeş
  // Kullanıcının ağaçtaki yeri: "es", "anne", "baba" ya da bir Kisi.id (ör. "k1-c1").
  // Yeğen/torun ise kullanıcı ilgili kişinin "cocuklar" listesine eklenir.
  // Ağaçta değilse (gelin, damat, arkadaş) null.
  takipEden: { kisiId: string | null; yakinlik: "es" | "cocuk" | "kardes" | "yegen" | "torun" | "diger"; ad?: string };
  calismaDurumu: "isci" | "memur" | "esnaf" | "emekli" | "calismiyor";
  vefatSekli: "hastalik" | "is_kazasi" | "trafik_kazasi" | "diger";
  varliklar: { ev: boolean; arac: boolean; hisse: "evet" | "hayir" | "bilinmiyor"; bes: "evet" | "hayir" | "bilinmiyor" };
  borclar: { konutKredisi: boolean; ihtiyacKredisi: boolean; krediKarti: boolean; bilinmiyor: boolean };
  evdeKalanVar: boolean;
  gelemeyenMirasci: "yok" | "yurt_ici" | "yurt_disi";
  yetimAyligiCocuk: boolean;
};

// Mirasçı hesabının sonucu (A üretir)
export type Kesir = { pay: number; payda: number };     // 1/2 → { pay: 1, payda: 2 }
export type Mirasci = { kisiId: string; ad: string; pay: Kesir };
export type MirasciSonucu =
  | { durum: "tamam"; mirascilar: Mirasci[] }
  | { durum: "karmasik"; neden: string };               // "Noter netleştirecek"

// Bir adımın kuralı (A yazar) ve metni (C yazar): aynı kodla bağlanır
export type Asama = "ilk_hafta" | "ilk_3_ay" | "ilk_4_ay" | "sonra";
export type AdimMetni = {
  baslik: string; aciklama: string; nereye: string; neGotur: string[];
  online: boolean; link?: string; ipucu?: string;
};

// Listedeki bir adım (A üretir, B ekranda METINLER[kod] ile birleştirir)
export type ListeAdimi = {
  kod: AdimKodu; tur: "gorev" | "hak"; asama: Asama;
  kritik: boolean; sonTarih: string | null; kalanGun: number | null;
};
export type ListeSonucu = {
  mirasciSonucu: MirasciSonucu;
  takipEdenMirasciMi: boolean;
  adimlar: ListeAdimi[];
};

// API sözleşmeleri (C yazar, B çağırır)
export type CikarIstek = { metin: string };
export type CikarCevap = { cevaplar: Partial<Cevaplar>; eksikAlanlar: string[] } | { hata: string };
export type SorIstek = { adimKodu: AdimKodu; soru: string; mirasciSonucu: MirasciSonucu; takipEdenMirasciMi: boolean };
export type SorCevap = { cevap: string } | { hata: string };
```

**İki önemli karar:**
- **"Takip eden mirasçı mı?" isimden değil id'den bulunur:** `takipEdenMirasciMi = mirascilar.some(m => m.kisiId === c.takipEden.kisiId)`. İsim eşleştirmek kırılgan olur. Ayrı bir `kullaniciMi` alanına gerek yok.
- **Canlı değişiklik bu sayede çalışır:** Kaya Dayı'da Cem, Ayten'in `cocuklar` listesinde `k1-c1` id'siyle durur. Ayten `hayatta: false` yapılınca onun payı Cem'e geçer, Cem'in id'si mirasçı listesine girer ve `takipEdenMirasciMi` kendiliğinden `true` olur. Bu yüzden `ornekler.ts`'te Cem mutlaka Ayten'in çocuğu olarak yazılmalı.

**Fonksiyon imzaları (herkes bunlara göre çağırır):**

| Fonksiyon | Dosya | Sahibi | Kim kullanır |
|---|---|---|---|
| `mirascilariBul(c: Cevaplar): MirasciSonucu` | `lib/mirascilar.ts` | A | A, (C'nin testleri) |
| `listeOlustur(c: Cevaplar, bugun?: Date): ListeSonucu` | `lib/listeOlustur.ts` | A | B |
| `METINLER: Record<AdimKodu, AdimMetni>` | `lib/metinler.ts` | C | B |
| `POST /api/cikar` → `CikarCevap` | `app/api/cikar/route.ts` | C | B |
| `POST /api/sor` → `SorCevap` | `app/api/sor/route.ts` | C | B |
| `whatsappMetni(sonuc, isimler): string` | `lib/paylas.ts` | B | B |
| `DEMO_TARIHI` | `lib/demo.ts` | A | A, B |

---

## 4. Örnek veriler: `lib/ornekler.ts`

Herkesin test ettiği ortak senaryolar. Hem A'nın testleri hem B'nin ekranları hem C'nin sahte API cevapları bunları kullanır.

| Senaryo | Cevaplardaki önemli noktalar | Beklenen sonuç (demo tarihi 29 Kasım 2026) |
|---|---|---|
| **Kaya Dayı** | Vefat 20.11.2026, eşi ve çocuğu yok, anne Fatma hayatta, baba vefat etmiş, tek kardeş Ayten (`k1`) hayatta, **Cem Ayten'in `cocuklar` listesinde (`k1-c1`)**, `takipEden.kisiId = "k1-c1"`, işçi, daire + araç + hisse, evde annesi kalıyor | Fatma 1/2, Ayten 1/2, **Cem mirasçı değil**. Olmalı: `VEKALET`, `ISVEREN_ISCI`, `YATIRIM_SORGU`, `ANNE_BABA_AYLIGI`, `ABONELIK_DEVIR`, `ARACI_KURUM`, `TAPU`, `ARAC`. Olmamalı: `DUL_AYLIGI`, `ABONELIK_KAPAT`, `ISVEREN_MEMUR`. Reddi miras **83**, veraset **111** gün. |
| **Kaya Dayı, Ayten de vefat etmiş** | Aynı, ama Ayten `hayatta: false` | Fatma 1/2, **Cem 1/2**, takip eden mirasçı. Vekalet yalnızca Fatma için. |
| **Esnaf baba** | Vefat 10.11.2026, eşi Selma hayatta, oğlu Emre, takip eden Emre, esnaf, kredi kartı + işletme kredisi + bilinmeyen borç, evde eşi kalıyor | Selma 1/4, Emre 3/4. `REDDI_MIRAS` **kritik**, en üstte, **73** gün. Olmalı: `RISK`, `HAYAT_SIGORTASI`, `DUL_AYLIGI`. Olmamalı: `VEKALET`, `ISVEREN_ISCI`. |
| **Emekli baba** | Eşi hayatta, iki çocuk, SSK emeklisi, ev + banka, borç yok | Eş 1/4, çocuklar 3/8'er. `DUL_AYLIGI` çıkar, `VEKALET` çıkmaz. |
| **Uzaktaki kardeş** | Emekli baba + bir çocuk yurt dışında | `VEKALET` ilk adım. |

Ayrıca B için bir **sahte liste** (`SAHTE_KAYA_SONUCU`): Kaya Dayı'nın beklenen `ListeSonucu`'nun elle yazılmış hali. A'nın gerçek fonksiyonu hazır olana kadar ekranlar bununla çalışır.

---

## 5. Dosya sahipliği

| Dosya / klasör | Sahibi | Not |
|---|---|---|
| `lib/tipler.ts` | **Ortak** | Sadece üçünüzün onayıyla değişir |
| `lib/ornekler.ts` | **Ortak** | Yeni senaryo eklemek serbest, var olanı değiştirmek onayla |
| `lib/demo.ts` | A | |
| `lib/mirascilar.ts` | A | |
| `lib/adimlar.ts` | A | Sadece **mantık**: kod, aşama, süre, kime çıkar, kritik mi |
| `lib/listeOlustur.ts` | A | |
| `tests/` | A | C kendi testlerini `tests/maske.test.ts` ve `tests/sor.test.ts` olarak ekler |
| `app/page.tsx` (başlangıç + onay) | B | |
| `app/liste/page.tsx` | B | |
| `app/kart/page.tsx` | B | |
| `components/` | B | |
| `lib/paylas.ts`, `lib/kaynak.ts` | B | |
| `app/layout.tsx`, `app/globals.css` | B | |
| `lib/metinler.ts` | C | Sadece **metin**: başlık, açıklama, nereye, ne götür, ipucu |
| `lib/llm.ts`, `lib/maske.ts` | C | |
| `app/api/cikar/`, `app/api/sor/` | C | |

### En önemli ayrım: mantık A'da, metin C'de

```ts
// A yazar: lib/adimlar.ts
{ kod: "ISVEREN_ISCI", tur: "hak", asama: "ilk_hafta",
  kimeCikar: (c) => c.calismaDurumu === "isci" }

// C yazar: lib/metinler.ts
ISVEREN_ISCI: {
  baslik: "Belediye İK’ya başvurun",
  aciklama: "Kıdem tazminatı, son maaş ve izin ücreti mirasçılara ödenir.",
  nereye: "İşverenin insan kaynakları birimi",
  neGotur: ["Mirasçılık belgesi", "Mirasçıların kimlikleri", "IBAN"],
  online: false,
}
```

A ve C aynı adım üzerinde aynı anda çalışabilir, hiç çakışmaz. Avukat bir süreyi ya da koşulu düzeltirse A'ya, bir cümleyi düzeltirse C'ye gider.

---

## 6. Kimse kimseyi beklemesin: sahte parçalarla başlangıç

| Kim | Neyi beklemeden başlar | Nasıl |
|---|---|---|
| **B** | A'nın kurallarını | `listeOlustur` ilk saatlerde `SAHTE_KAYA_SONUCU` döndürür. A gerçeğini yazınca B'nin hiçbir şeyi değiştirmesi gerekmez. |
| **B** | C'nin yapay zekâsını | `/api/cikar` ilk saatlerde Kaya Dayı cevaplarını sabit olarak döndürür, `/api/sor` sabit bir cümle döndürür. |
| **B** | C'nin metinlerini | `METINLER`'de eksik bir adımın başlığı geçici olarak kodu gösterir ("ISVEREN_ISCI"). Ekran bozulmaz. |
| **A** | Ekranları | Testlerle çalışır: "Kaya Dayı cevapları verilince Cem mirasçı çıkmamalı." Başta kırmızı olan testler A'nın yapılacaklar listesidir. |
| **C** | Ekranları | API'leri ve metinleri tek başına deneyebilir. Metinlerin bir kısmı kodsuz iş, görüşme aralarında yazılabilir. |

---

## 7. Git düzeni

**Branch'ler:**

| Kim | Rol | Branch |
|---|---|---|
| Mahmut | A: Beyin | `beyin` |
| Mert Can | B: Ekranlar | `ekranlar` |
| Akif | C: Yapay zekâ + içerik | `yapay-zeka` |

**Kurallar:**
- Herkes kendi branch'inde çalışır, **her 1–2 saatte bir** `main`'e küçük birleştirmeler yapar. Büyük, tek seferlik birleştirme kesin sorun çıkarır.
- Biri `main`'e birleştirdiğinde gruba yazar. Diğerleri `main`'i kendi branch'ine çeker.
- `main` her zaman çalışır durumda kalır. Kırık kod `main`'e girmez.
- `.env.local` ve API anahtarı repoya girmez.

**Günlük döngü (örnek: Mahmut, `beyin` branch'i):**

Çalışmaya başlamadan önce `main`'deki yenilikleri al:
```powershell
git checkout beyin; git pull origin main
```

İşini kaydet:
```powershell
git add -A; git commit -m "Mirasçı hesabı: anne-baba sırası"
```

`main`'e birleştir (GitHub'da pull request açarak ya da doğrudan):
```powershell
git checkout main; git pull; git merge beyin; git push
```

---

## 8. Buluşma noktaları (her biri en fazla 10 dakika)

| Saat | Ne birleşiyor | O saatte bitmiş olması gereken |
|---|---|---|
| **Cmt 15.00** | Sözleşme + örnek veri + sahte parçalar | Herkes kendi branch'inde çalışıyor |
| **Cmt 20.00** | **1. birleşme:** gerçek kurallar ekrana bağlanır | Kaya Dayı ve esnaf baba testleri geçiyor, ekranda gerçek liste var, QR kart çalışıyor |
| **Paz 00.00** | **2. birleşme:** yapay zekâ + metinler + paylaşım | "Anlatarak başla" ve "Bu ne demek?" çalışıyor, 24 adımın metni yazılmış, WhatsApp paylaşımı çalışıyor |
| **Paz 04.00–08.00** | 💤 Uyku | |
| **Paz 09.00** | Avukat düzeltmeleri | C'nin topladığı düzeltmeler A'nın kurallarına ve C'nin metinlerine işlendi |
| **Paz 12.00** | 🔒 **Kod dondurma** | Sadece hata düzeltme |
| **Paz 12.00–14.00** | Prova + teslim | Demo 3 kez prova edildi, GitHub reposu paylaşıldı |

**Her buluşmada üç soru:** Ne bitti? Ne takıldı? Sonraki adım ne?

**Kesme kuralı:** Paz 00.00'da bir özellik yarım kaldıysa demodan ve sunumdan çıkar. Yarım üç özellik yerine çalışan iki özellik.

---

## 9. Saat saat kim ne yapıyor

| Saat | Mahmut (A: Beyin) | Mert Can (B: Ekranlar) | Akif (C: Yapay zekâ + içerik) |
|---|---|---|---|
| **Cmt 14–15** | Sözleşme + örnek veri (birlikte) | Repo, Next.js, Vercel kurulumu | Sözleşme + örnek veri (birlikte) |
| **Cmt 15–18** | Mirasçı hesabı + testleri | Başlangıç ekranı, soru akışı | **Sahada:** aile görüşmeleri, avukat telefonu |
| **Cmt 18–20** | Adım kuralları + son tarihler | Liste ekranı (sahte veriyle) | İlk 12 adımın metni |
| **Cmt 20.00** | 🔗 **1. birleşme** | 🔗 | 🔗 |
| **Cmt 20–24** | Kalan kurallar, 5 senaryonun testi | Onay ekranı, QR kart, `?kaynak=` | `/api/cikar` (maskeleme + gerçek yapay zekâ) |
| **Paz 00.00** | 🔗 **2. birleşme** | 🔗 | 🔗 |
| **Paz 00–04** | Sıralama, bağımlılıklar, demo modu | WhatsApp paylaşımı, mobil uyum | `/api/sor` (mirasçı listesiyle), kalan 12 metin |
| **Paz 08–11** | Avukat düzeltmeleri (mantık) | Cilalama, boş ve hata durumları | Avukat düzeltmeleri (metin), 2–3 görüşme daha, rakamlar |
| **Paz 11–12** | Testler yeşil, demo verisi | Demo provası | Sunum son hali |
| **Paz 12–14** | Prova | Prova, son deploy | Prova, repo + README |

**Görüşmeler tek kişiye kalmasın:** Akif ana görüşmeleri yapar, Mahmut ve Mert Can da cumartesi akşamı salondaki katılımcılarla 1–2'şer kısa görüşme yapar ("Son yıllarda bu süreci yaşadınız mı?").

---

## 10. Herkesin uyacağı ürün kuralları

Bunlar [VEFA_PROJE.md](VEFA_PROJE.md)'deki kararların kısa hali. Kod yazarken herkes uyar:

1. **Yapay zekâ karar vermez.** Mirasçıları, payları, süreleri ve hangi adımın çıkacağını sadece A'nın kuralları belirler.
2. **`/api/sor`'a mirasçı listesi de gönderilir.** Talimatta şu kural olur: "Pay ve mirasçı bilgisini yalnızca bu listeden aktar, kendin hesaplama." (VEFA_PROJE.md 12.3)
3. **Kullanıcı metni loglanmaz.** `/api/cikar` ve `/api/sor` içinde `console.log(metin)` yok. Hata olursa sadece hata tipi loglanır.
4. **İsim istenmez.** Metin kutusunda "İsim yazmanıza gerek yok" yazar. İsimler onay ekranında sorulur ve cihazda kalır. Yazılırsa `lib/maske.ts` maskelemeye çalışır. (VEFA_PROJE.md 12.5)
5. **Gizlilik cümlesi her yerde aynıdır:** "Hiçbir veriyi saklamıyoruz. Anlattığınız metin yalnızca cevapları çıkarmak için yapay zekâya gönderilir."
6. **Uygulama yapay zekâsız da baştan sona çalışır.** Sorular tek tek cevaplanabilir.
7. **Demo modu:** `?demo=1` ile tarih 29 Kasım 2026'ya sabitlenir. Sayılar slaytlarla aynı çıkar.
8. **Sunumda gösterilen her şey demoda çalışır.** Çalışmayan bir şey sunuma girmez.

---

## 11. Kodlama asistanıyla çalışırken

Her biriniz kendi bilgisayarında bir yapay zekâ kodlama asistanı kullanabilir. Oturumun başında rolünüzü ve dosyalarınızı söyleyin:

**Mert Can (B: Ekranlar):**
> *"Ben bu projede B'yim (Ekranlar). EKIP.md'deki dosya sahipliğine uy. Sadece `app/page.tsx`, `app/liste/`, `app/kart/`, `app/layout.tsx`, `app/globals.css`, `components/`, `lib/paylas.ts`, `lib/kaynak.ts` dosyalarını değiştir. `lib/tipler.ts` ve `lib/ornekler.ts` dosyalarına dokunma."*

**Mahmut (A: Beyin):**
> *"Ben bu projede A'yım (Beyin). EKIP.md'deki dosya sahipliğine uy. Sadece `lib/mirascilar.ts`, `lib/adimlar.ts`, `lib/listeOlustur.ts`, `lib/demo.ts` ve `tests/` dosyalarını değiştir. `lib/tipler.ts` ve `lib/ornekler.ts` dosyalarına dokunma. Kuralları önce testle yaz."*

**Akif (C: Yapay zekâ + içerik):**
> *"Ben bu projede C'yim (Yapay zekâ + içerik). EKIP.md'deki dosya sahipliğine uy. Sadece `lib/metinler.ts`, `lib/llm.ts`, `lib/maske.ts`, `app/api/cikar/`, `app/api/sor/`, `tests/maske.test.ts` ve `tests/sor.test.ts` dosyalarını değiştir. Kullanıcı metnini asla loglama. `/api/sor`'a mirasçı listesini ver, model pay hesaplamasın. VEFA_PROJE.md 12.3 ve 12.5'e uy."*

Böylece yapay zekâ da başkasının alanına girmez. Repodaki `AGENTS.md` dosyasında dosya sahipliği kuralları da yazılı; çoğu kodlama asistanı bu dosyayı oturum başında okur.

---

## 12. Kontrol listesi

### Başlangıç (Cmt 15.00'e kadar)
- [ ] Roller kesinleşti: Mahmut A, Mert Can B, Akif C (değiştiyse bölüm 1, 7, 9 ve 11 güncellendi)
- [ ] Herkesin bilgisayarında Node.js var
- [ ] GitHub reposu açık, üç kişi ekli
- [ ] Vercel bağlı, `main` yayında
- [ ] `lib/tipler.ts` ve `lib/ornekler.ts` `main`'de
- [ ] Sahte `listeOlustur`, sahte `/api/cikar` ve `/api/sor` `main`'de
- [ ] Herkes kendi branch'inde
- [ ] API anahtarı C'de, `.env.local`'da ve Vercel'de; repoda değil

### 1. birleşme (Cmt 20.00)
- [ ] Mirasçı testleri geçiyor (Kaya Dayı, Ayten vefat varyasyonu, esnaf baba)
- [ ] Ekranda gerçek liste var
- [ ] İlk 12 adımın metni yazılmış

### 2. birleşme (Paz 00.00)
- [ ] "Anlatarak başla" gerçek yapay zekâyla çalışıyor, metin loglanmıyor
- [ ] "Bu ne demek?" mirasçı listesiyle çalışıyor
- [ ] 24 adımın metni yazılmış
- [ ] WhatsApp paylaşımı ve QR kart çalışıyor

### Teslim (Paz 14.00)
- [ ] Avukat düzeltmeleri işlendi
- [ ] `?demo=1` sayıları slaytlarla aynı (83 / 111 / 73)
- [ ] Demo 3 kez prova edildi
- [ ] GitHub reposu paylaşıldı
