# 🕊️ Vefa: Kaybın Ardından Yapılacakları Sıraya Koyan Asistan

> **Fountain Hackathon 2026 · Tema: Fountain of Life**
> *"Kimse yakınının ardından vergi dairesinde sıra beklemek istemez. Vefa, ailelere yas tutacak zamanı geri veriyor."*

---

## İçindekiler

1. [Özet](#1-özet)
2. [Problem](#2-problem)
3. [Çözüm: Vefa ne yapar?](#3-çözüm-vefa-ne-yapar)
4. [Kullanıcılar](#4-kullanıcılar)
5. [Gerçek hayattaki süreç](#5-gerçek-hayattaki-süreç)
6. [Senaryolar](#6-senaryolar)
7. [Ürün akışı ve ekranlar](#7-ürün-akışı-ve-ekranlar)
8. [Sorular](#8-sorular)
9. [Mirasçı hesabı](#9-mirasçı-hesabı)
10. [Adım kataloğu](#10-adım-kataloğu)
11. [Teknik mimari](#11-teknik-mimari)
12. [Yapay zekânın rolü](#12-yapay-zekânın-rolü)
13. [Proje yapısı ve kod](#13-proje-yapısı-ve-kod)
14. [Testler](#14-testler)
15. [İş modeli](#15-iş-modeli)
16. [Rakipler ve fark](#16-rakipler-ve-fark)
17. [Müşteri doğrulaması planı](#17-müşteri-doğrulaması-planı)
18. [Ekip, iş bölümü ve zaman planı](#18-ekip-iş-bölümü-ve-zaman-planı)
19. [Demo senaryosu](#19-demo-senaryosu)
20. [Sunum akışı](#20-sunum-akışı)
21. [Jüriden gelebilecek sorular](#21-jüriden-gelebilecek-sorular)
22. [Riskler](#22-riskler)
23. [Kapsam dışı](#23-kapsam-dışı)
24. [Doğrulanması gereken bilgiler](#24-doğrulanması-gereken-bilgiler)
25. [Kontrol listesi](#25-kontrol-listesi)

---

## 1. Özet

| | |
|---|---|
| **Ne?** | Yakınını kaybeden ailelere, kendi durumlarına uygun, sıralı ve son tarihli bir yapılacaklar listesi veren web uygulaması |
| **Kime?** | Vefat sonrası işleri üstlenen aile üyesine (çoğunlukla çocuk, kardeş ya da yeğen) |
| **Nasıl?** | Kullanıcı durumunu anlatır ya da 13 soruyu cevaplar → Vefa mirasçıları belirler → kişisel bir liste çıkarır → liste WhatsApp'tan aileyle paylaşılır |
| **Yapay zekâ?** | Model eğitimi **yok**. Hazır bir dil modeli API üzerinden yalnızca (a) kullanıcının anlattığı hikâyeden cevapları çıkarmak ve (b) adımları sade Türkçeyle açıklamak için kullanılıyor. **Kararları ve süreleri test edilmiş kurallar veriyor.** |
| **Neden şimdi?** | e-Devlet mirasçılara yönelik hizmetleri artırıyor (Risk Merkezi raporu, mirasçı banka sorgusu), ama bunları kişiye özel bir sıraya koyan, tek yerden yönetilen bir araç yok |
| **İş modeli** | Kullanıcıya ücretsiz. Gelir, aileye bu süreçte zaten dokunan kurumlardan: belediye cenaze hizmetleri, bankalar, sigorta/BES şirketleri |

---

## 2. Problem

### 2.1 Rakamlar
- Türkiye'de yılda yaklaşık **500 bin kişi** vefat ediyor (TÜİK). Her vefat arkasında ortalama 2–4 mirasçı bırakıyor.
- Bu, her yıl **yüz binlerce ailenin** aynı bürokratik süreçten geçmesi demek.

### 2.2 Ailenin yaşadığı
Aile yas tutarken aynı anda şunlarla uğraşmak zorunda:

| Alan | Yapılacak | Kritik nokta |
|---|---|---|
| Mirasçılık | Mirasçılık belgesi (noter) | Bütün işlemlerin anahtarı |
| Borçlar | Borç durumunu öğrenmek, gerekirse reddi miras | **3 ay** içinde. Kaçırılırsa borçlar mirasçılara geçebilir |
| Vergi | Veraset ve intikal vergisi beyannamesi | **4 ay** içinde |
| Bankalar | Hesaptaki paranın mirasçılara geçmesi | Vergi dairesinden **ilişik kesme yazısı** gerekir. Çoğu aile bunu bankada öğreniyor |
| SGK | Dul/yetim aylığı, cenaze ödeneği, anne-babaya aylık | **Başvuru yapılmazsa bağlanmaz** |
| İşveren | Kıdem tazminatı, son maaş, izin ücreti, ölüm yardımı | Aileler çoğu zaman haberdar değil |
| Yatırımlar | Hisse senetleri, BES | Varlığından bile habersiz kalınabiliyor |
| Tapu ve araç | İntikal, devir, satış | Tüm mirasçılar ya da vekalet gerekir |
| Abonelikler | Elektrik, su, doğalgaz, hat, dijital hesaplar | Evde biri yaşıyorsa kapatma değil **devir** |

### 2.3 Asıl acı nokta
Bilgi aslında var: e-Devlet sayfaları, banka rehberleri, avukat blogları. Ama:

1. **Kişiye özel değil.** "Babam emekliydi, annem hayatta, kardeşim Almanya'da. Ben ne yapacağım?" sorusuna cevap veren bir yer yok.
2. **Sıralı değil.** Banka "vergi dairesinden yazı getirin" diyor, vergi dairesi "önce beyanname" diyor. Doğru sıra kimsenin önüne konmuyor.
3. **Son tarihler görünmez.** 3 ay ve 4 ay süreleri genelde iş işten geçtikten sonra öğreniliyor.
4. **Paylaşılmıyor.** İşler ailedeki tek bir kişinin sırtına kalıyor, diğerleri ne yapacağını bilmiyor.
5. **Haklar kaçırılıyor.** Dul aylığı, cenaze ödeneği, kıdem tazminatı, krediye bağlı hayat sigortası...

### 2.4 Sunum için çarpıcı bir veri
10 yıl boyunca hareket görmeyen banka hesapları TMSF'ye devrediliyor. Yani her yıl mirasçıların hiç bilmediği paralar sahipsiz kalıyor. ⚠️ *Sunumdan önce güncel kuralı doğrulayın.*

---

## 3. Çözüm: Vefa ne yapar?

Vefa kullanıcıya **üç soruya** cevap verir:

1. **🧭 Mirasçılar kim?** Kanuna göre kim mirasçı ve işleri takip eden kişi bunlardan biri mi? Değilse vekalet gerektiğini söyler.
2. **📋 Benim durumumda ne yapmalıyım?** Herkese aynı genel liste değil, ailenin durumuna uyan **sıralı** bir liste.
3. **⏰ Ne zamana kadar?** Kritik son tarihler ve kalan gün sayısı.

### Temel ilkeler
- **Sade:** İki ekran, 13 soru, tek bir liste.
- **Doğru:** Kurallar ve süreler kodda sabit, test edilmiş ve avukatla doğrulanmış. Yapay zekâ karar vermiyor.
- **Sakin:** Yas dönemindeki birine uygun bir dil. Acele ettirmeyen, sıcak, kısa.
- **Paylaşılabilir:** Aileler zaten WhatsApp'ta konuşuyor. Liste tek tuşla oraya gidiyor.
- **Gizlilik:** Hiçbir veriyi saklamıyoruz: giriş yok, veritabanı yok, e-Devlet şifresi asla istenmiyor. "Anlatarak başla" kullanılırsa metin yalnızca cevapları çıkarmak için dil modeline gönderiliyor. İsteyen yapay zekâyı hiç kullanmadan soruları tek tek cevaplayabiliyor (bkz. 12.5).

---

## 4. Kullanıcılar

### 4.1 Birincil kullanıcı: "İşleri üstlenen kişi"
- 25–45 yaşında, ailede dijitali en iyi kullanan kişi
- Çoğunlukla çocuk, bazen kardeş, **yeğen** ya da torun
- Genelde çalışıyor, süreci izin günlerinde ya da uzaktan yürütmek zorunda
- **İhtiyacı:** "Ne yapmam gerekiyor, hangi sırayla, neyi kaçırmamalıyım?"

### 4.2 İkincil kullanıcı: Diğer mirasçılar
- Eşi kalan kişi (genelde yaşlı), yurt dışındaki kardeş
- Ürünü doğrudan kullanmayabilir, ama görevlerin bir kısmı onlara düşüyor (vekalet vermek, imza atmak)
- **İhtiyacı:** "Benden ne bekleniyor, ne zaman?" → WhatsApp mesajı yeterli

### 4.3 B2B alıcılar
- Belediye cenaze hizmetleri ve özel cenaze firmaları
- Bankalar
- Sigorta ve BES şirketleri

---

## 5. Gerçek hayattaki süreç

Vefa'nın sıralaması, ailelerin gerçekte izlediği şu akışa dayanıyor:

```
Defin
  (hastane ya da belediye halleder, ölüm kaydı nüfusa düşer)
        │
        ▼
Gerekirse vekaletname
  (işi takip eden mirasçı değilse ya da bir mirasçı gelemiyorsa)
        │
        ▼
Mirasçılık belgesi
  (mirasçılardan biri, herhangi bir noter, kimlikle; aynı gün çıkar)
        │
        ▼
Ne var, ne borç var?
  e-Devlet Risk Merkezi raporu · mirasçı banka sorgusu · hisse/BES sorgusu
        │
        ├── Borç varlıktan fazla ──► Reddi miras (3 ay içinde, avukatla)
        │
        ▼
Veraset ve intikal vergisi beyannamesi (4 ay içinde)
        │
        ▼
Vergi dairesinden ilişik kesme yazısı
        │
        ▼
Banka · aracı kurum · tapu · araç işlemleri

Paralel giden işler:
  • İşveren: kıdem tazminatı, son maaş, izin ücreti, ölüm yardımı
  • SGK: cenaze ödeneği, dul/yetim aylığı, anne-babaya aylık
  • Abonelikler: devir ya da kapatma
```

**Not:** Mirasçılık belgesini almak **kolay bir adım.** Mirasçılardan biri kimliğiyle herhangi bir notere gidiyor ve belge aynı gün çıkıyor. Vefa bunu zor bir iş gibi anlatmıyor. Asıl zorluk **sırayı bilmek, size hangi adımların uyduğunu bilmek ve son tarihleri kaçırmamak.**

### Ailelerin gerçekten takıldığı yerler
1. Bankanın "vergi dairesinden ilişik kesme yazısı getirin" demesi
2. Mirasçılardan biri gelemiyorsa vekalet gerekmesi (yurt dışındaysa konsolosluk, haftalar sürebilir)
3. **İşi takip edenin mirasçı olmaması** (yeğen, gelin, damat)
4. Reddi miras süresinin borç ortaya çıktıktan sonra fark edilmesi
5. Başvuru gerektiren hakların (dul aylığı, cenaze ödeneği, kıdem tazminatı) kaçırılması

---

## 6. Senaryolar

Ürün, testler ve demo bu dört senaryo üzerine kurulu.

### Senaryo 1: Emekli baba (en yaygın durum)

> **Ahmet Bey**, 71 yaşında, SSK emeklisi. Eşi **Gülsüm Hanım** hayatta, iki çocuğu (**Ayşe** ve **Murat**) İstanbul'da. Üzerine kayıtlı bir ev ve bir banka hesabı var, borcu yok. İşleri Ayşe takip ediyor.

- **Mirasçılar:** Gülsüm Hanım 1/4, Ayşe 3/8, Murat 3/8
- **Öne çıkan uyarı:** *"Annenizin dul aylığı, siz başvurmadan bağlanmaz."*
- **Çıkan adımlar:** Mirasçılık belgesi → Risk raporu → Banka sorgusu → Cenaze ödeneği → Dul aylığı → Abonelik devri (anne evde) → Veraset beyannamesi → İlişik kesme → Banka → Tapu → Hat ve dijital hesaplar

### Senaryo 2: Esnaf baba (borç riski)

> **Mehmet Bey**, 58 yaşında, Bağ-Kur'lu, bir dükkânı var. Kredi kartı borcu ve işletme kredisi var. Ailenin bilmediği borçlar da olabilir. Eşi hayatta, bir oğlu var.

- **Öne çıkan uyarı:** Reddi miras listenin **en üstüne** çıkıyor: *"73 gününüz kaldı. Önce Risk Merkezi raporunu alın. Borçlar varlıklardan fazlaysa bir avukatla görüşün."*
- **İkinci uyarı:** *"Krediye bağlı bir hayat sigortası varsa kalan borç kapanabilir. Bankaya sorun."*

### Senaryo 3: Uzaktaki kardeş

> Senaryo 1 ile aynı, ama oğul **Murat Almanya'da** yaşıyor.

- **Öne çıkan uyarı:** Vekaletname listenin **en başına** çıkıyor: *"Bankadaki para ve tapu işlemleri için tüm mirasçılar gerekiyor. Murat'ın Almanya'daki Türk konsolosluğundan vekalet vermesi haftalar sürebilir. Şimdi başlayın."*
- Kimsenin aklına gelmeyen ama süreci aylarca kilitleyebilen bir adım.

### Senaryo 4: Kaya Dayı ⭐ (demo senaryosu)

> **Kaya** 52 yaşında, bekâr, çocuğu yok. 22 yıldır **belediyede işçi** olarak çalışıyor (SGK 4/a). Babası yıllar önce vefat etmiş. **78 yaşındaki annesi Fatma Hanım** ile kendi dairesinde yaşıyor. Tek kardeşi **Ayten** evli. Ayten'in oğlu **Cem** 28 yaşında.
>
> Kaya'nın üzerinde bir **daire**, bir **araba** ve bankadaki yatırım hesabında **hisse senetleri** var. 22 yıllık çalışmasından doğan **kıdem tazminatı** hakkı da var.
>
> Kaya bir sabah evde kalp krizinden vefat ediyor. Bütün işler **Cem'e** kalıyor.

**Vefa'nın ilk söylediği:**

```
🧭 Kaya Bey'in yasal mirasçıları

   👵 Fatma Hanım (annesi)   →  1/2
   👩 Ayten Hanım (kardeşi)  →  1/2
      (vefat eden babanın payı onun çocuklarına geçer)

   ℹ️ Cem, siz yasal mirasçı değilsiniz.
      İşlemleri yürütebilmeniz için Fatma Hanım ve Ayten Hanım'ın
      size noterden vekalet vermesi gerekir.
      Fatma Hanım notere gidemiyorsa noter eve gelebilir.
```

**Cem'in listesi:**

```
📋 Kaya Bey için yapılacaklar

━━ İLK HAFTA ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⭐ Vekaletname
   Fatma Hanım ve Ayten Hanım → Cem (noter; ev ziyareti mümkün)
☐ Mirasçılık belgesi
   Herhangi bir noter. Ayten Hanım ya da vekaletle Cem gidebilir.
   Birkaç onaylı suret isteyin.
☐ Belediye İnsan Kaynakları'na başvurun
   • Kıdem tazminatı (yasal mirasçılara ödenir)
   • Son maaş ve kullanılmamış yıllık izin ücreti
   • Toplu iş sözleşmesindeki ölüm yardımı (sendikaya da sorun)
☐ Ne var, ne borç var?
   • e-Devlet: Risk Merkezi raporu
   • e-Devlet: mirasçı banka hesap sorgusu
   • Hisse senetleri: aracı kurum / MKK varlık sorgusu

━━ İLK 3 AY ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
☐ Reddi miras gerekiyor mu? Son tarih: 20 Şubat 2027
   Daire, araç ve hisseler borçlardan fazla görünüyorsa büyük
   ihtimalle gerekmez. Risk raporunu görünce karar verin.
☐ SGK: Cenaze ödeneği başvurusu
☐ SGK: Fatma Hanım'a ölüm aylığı bağlanabilir mi?
   Anne-babaya, gelirleri belli bir sınırın altındaysa bağlanabiliyor.
☐ Abonelikleri Fatma Hanım'a DEVREDİN (kapatmayın, evde yaşıyor)
☐ Telefon hattı ve dijital hesaplar

━━ 4. AYA KADAR ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚠️ Veraset ve intikal vergisi beyannamesi. Son tarih: 20 Mart 2027
   Daire + araç + hisseler + banka hesapları beyan edilir.
   ℹ️ Mirasçılar anne ve kardeş olduğunda vergi istisnası eş ve
      çocuklara göre daha sınırlı. Vergi çıkabilir, bir mali
      müşavirle hesaplayın.

━━ SONRA (ilişik kesme yazısından sonra) ━━━━━━━━━━━━━━━━━━━━
☐ Banka: hesaptaki para mirasçılara
☐ Aracı kurum: hisseler mirasçıların hesabına aktarılır ya da satılır
☐ Tapu: daire Fatma Hanım ve Ayten Hanım adına (tapu e-randevu)
☐ Araç: mirasçılar adına tescil ya da satış (noter), sigortaları güncelleyin
```

**Varyasyon (demoda canlı gösterilecek):** *"Ayten Hanım da vefat etmiş"* denirse Ayten'in 1/2 payı onun çocuğu Cem'e geçer. **Cem mirasçı olur**, vekalet adımı yalnızca Fatma Hanım için kalır.

### Senaryoların karşılaştırması

| | 1. Emekli baba | 2. Esnaf baba | 3. Uzaktaki kardeş | 4. Kaya Dayı |
|---|---|---|---|---|
| Takip eden | Çocuk | Çocuk | Çocuk | **Yeğen (mirasçı değil)** |
| Mirasçılar | Eş + çocuklar | Eş + çocuk | Eş + çocuklar | **Anne + kardeş** |
| Çalışma durumu | Emekli (4/a) | Esnaf (4/b) | Emekli (4/a) | **Belediye işçisi (4/a)** |
| En kritik uyarı | Dul aylığı | **Reddi miras** | **Konsolosluktan vekalet** | **Vekalet + işveren hakları** |
| Özel adımlar | Dul aylığı, abonelik devri | Risk raporu, hayat sigortası | Vekaletname | Kıdem tazminatı, hisseler, anneye aylık, abonelik devri |

---

## 7. Ürün akışı ve ekranlar

Toplam **iki ekran** var. Bunlara ek olarak, yazdırılıp aileye verilen bir **QR kart** var.

### Giriş noktası: QR kart

Aileler Vefa'yı internette aramaz. Vefa'ya, bu süreçte onlara zaten dokunan bir kurumdan ulaşırlar. Örneğin defin işlemleri biterken belediye cenaze hizmetleri görevlisi aileye şu kartı verir:

```
┌───────────────────────────────────┐
│  🕊️ Başınız sağ olsun.             │
│                                   │
│  Önümüzdeki aylarda yapmanız      │
│  gereken işlemleri sizin için     │
│  sıraya koyduk.                   │
│                                   │
│          [ QR KOD ]               │
│                                   │
│     [Kurum adı] × Vefa            │
└───────────────────────────────────┘
```

- QR kod `vefa.app/?kaynak=belediye` gibi bir linke gider.
- `kaynak` parametresi, kullanıcının **hangi kurum üzerinden geldiğini** söyler. Kullanıcının kim olduğunu söylemez.
- Başlangıç ekranının üstünde kurumun adı görünür ("[Kurum adı] × Vefa"). Kaynak bilgisi tarayıcıda saklanır.
- Kaynak yoksa (doğrudan giriş) uygulama normal şekilde açılır.
- Kart `/kart?kaynak=...` sayfasından yazdırılır.

**Neden önemli:** Vefa'nın kullanıcıya **reklam harcamadan, ihtiyacın doğduğu anda** ulaştığını gösteriyor. Aynı kart bir bankanın vefat bildirim masasında ya da bir sigorta şirketinin yazısında da olabilir. Jürinin "Kullanıcıyı nasıl bulacaksınız?" sorusunun cevabını demoda gösteriyor.

> ⚠️ Demoda gerçek bir belediyenin adını ya da logosunu, izin almadan kullanmayın. Kartta "Örnek Belediye" gibi bir isim kullanın ve sunumda bunun bir örnek olduğunu söyleyin. Gerçek bir kurumla ortaklık varmış gibi görünmemeli.

### Ekran 1: Başlangıç

```
┌─────────────────────────────────────────────┐
│ 🕊️ Başınız sağ olsun.                        │
│                                             │
│ Önümüzdeki süreçte yapılacakları sizin için │
│ sıraya koyalım. İstediğiniz zaman ara       │
│ verebilirsiniz.                             │
│                                             │
│ ┌─────────────────────────────────────────┐ │
│ │ Durumu kendi cümlelerinizle anlatın...  │ │
│ │                                         │ │
│ └─────────────────────────────────────────┘ │
│             [ Devam et ]                    │
│                                             │
│   ya da  → Soruları tek tek cevaplayın      │
└─────────────────────────────────────────────┘
```

- **"Anlatarak başla":** Kullanıcı serbestçe yazar, yapay zekâ cevapları çıkarır, **onay ekranı** gelir.
- **"Soruları tek tek cevapla":** Sabit sorular sohbet görünümünde, tek tek gösterilir. **Yapay zekâ gerektirmez.**

### Onay ekranı

```
Anladığım kadarıyla:
  • Dayınız Kaya Bey 20 Kasım 2026'da vefat etmiş
  • Bekârmış, çocuğu yokmuş
  • Annesi hayatta, babası vefat etmiş
  • Tek kardeşi anneniz
  • Belediyede işçi olarak çalışıyormuş
  • Daire, araç ve hisse senetleri var
  • Annesi evde yaşamaya devam ediyor

  Listede kullanmak için isimler (cihazınızda kalır):
  Vefat edenin adı: [ Kaya ]   Annesinin adı: [ Fatma ]   Annenizin adı: [ Ayten ]

  [ ✓ Doğru ]   [ ✎ Düzelt ]
```

### Ekran 2: Liste

1. **Mirasçılar kartı** (en üstte)
2. **Haklar kartı:** "Size ait olabilecek haklar" (dul aylığı, cenaze ödeneği, kıdem tazminatı, hayat sigortası...)
3. **Aşamalara bölünmüş adımlar:** İlk hafta → İlk 3 ay → 4. aya kadar → Sonra
4. Her adımda:
   - Başlık ve sade bir açıklama
   - 📍 Nereye · 📄 Ne götürmeli · 🌐 Online mı?
   - ⏰ Kalan gün (varsa)
   - ☐ Tamamlandı kutusu
   - 💬 "Bu ne demek?" kutusu (yapay zekâ)
5. **"WhatsApp'ta paylaş"** butonu (en altta, sabit)

### WhatsApp mesajı örneği

```
📋 Kaya dayımızın işlemleri (Vefa)

⭐ Anneannem + annem: Noterde Cem'e vekalet (bu hafta)
☐ Mirasçılık belgesi – noter
☐ Belediye İK: kıdem tazminatı + ölüm yardımı
☐ Risk raporu + banka + hisse sorgusu – e-Devlet
⚠️ Reddi miras kararı – 83 gün kaldı
⚠️ Veraset beyannamesi – 111 gün kaldı
...
```

---

## 8. Sorular

| # | Soru | Cevap tipi | Neyi etkiler |
|---|---|---|---|
| 1 | Vefat tarihi | Tarih | Tüm son tarihler |
| 2 | Vefat edenin size yakınlığı | Eş / çocuk / kardeş / yeğen / torun / diğer | İşi takip eden mirasçı mı? |
| 3 | Eşi hayatta mı? | Evet / hayır / hiç evlenmedi | Mirasçılar, dul aylığı |
| 4 | Çocukları (sayı + vefat etmiş olan var mı, onun çocukları) | Liste | Mirasçılar |
| 5 | Annesi / babası hayatta mı? | İki ayrı evet/hayır | Mirasçılar, anne-babaya aylık |
| 6 | Kardeşleri (sayı + vefat etmiş olan var mı, onun çocukları) | Liste | Mirasçılar |
| 7 | Çalışma durumu | İşçi (4/a) / memur (4/c) / esnaf (4/b) / emekli / çalışmıyor | İşveren adımları, SGK hakları |
| 8 | Vefat şekli | Hastalık / iş kazası / trafik kazası / diğer | Kaza → avukat uyarısı |
| 9 | Varlıklar | Ev/arsa · araç · hisse/yatırım · BES (var/yok/bilmiyorum) | Tapu, araç, aracı kurum, BES adımları |
| 10 | Borçlar | Konut kredisi · ihtiyaç kredisi · kredi kartı · bilmiyorum | Reddi miras önceliği, hayat sigortası |
| 11 | Evde yaşamaya devam eden biri var mı? | Evet / hayır | Abonelik devri ya da kapatma |
| 12 | İşlemlere gelemeyecek bir mirasçı var mı? (yurt dışı, yaşlı, hasta) | Evet (yurt dışı / yurt içi) / hayır | Vekaletname |
| 13 | 18 yaş altı ya da okuyan çocuk var mı? | Evet / hayır | Yetim aylığı |

---

## 9. Mirasçı hesabı

Türk Medeni Kanunu'ndaki yasal mirasçılık sırasının **basitleştirilmiş** hali. Yaygın aile yapılarını kapsıyor. Karmaşık bir durumda Vefa *"Bu durumu noter mirasçılık belgesinde netleştirecek"* diyor.

### 9.1 Kurallar

**1. sıra: Altsoy (çocuklar, torunlar)**
- Çocuklar eşit pay alır.
- Vefat etmiş bir çocuğun payı onun çocuklarına geçer.
- Eş varsa: **eş 1/4**, altsoy **3/4**.

**2. sıra: Anne-baba tarafı** (altsoy yoksa)
- Anne ve baba eşit pay alır.
- Vefat etmiş anne ya da babanın payı **onun altsoyuna** (yani kardeşlere, onlar da vefat etmişse yeğenlere) geçer.
- Bir tarafta hiç mirasçı yoksa, o pay diğer tarafa geçer.
- Eş varsa: **eş 1/2**, anne-baba tarafı **1/2**.

**Kapsam dışı (→ "karmaşık"):**
- Altsoy ve anne-baba tarafında hiç kimse yoksa (büyükanne/büyükbaba tarafı)
- Üvey kardeşler (yalnızca anne ya da yalnızca baba bir)
- Evlatlıklar, vasiyetname, mirastan feragat

### 9.2 Kaya Dayı'ya uygulanışı

```
Kaya'nın altsoyu yok, eşi yok → 2. sıra
├── Anne Fatma (hayatta)   → 1/2
└── Baba (vefat etmiş)     → 1/2, babanın altsoyuna geçer
     └── Kaya dışındaki çocuğu: Ayten (hayatta) → 1/2

Sonuç: Fatma 1/2, Ayten 1/2. Cem mirasçı değil.

Varyasyon: Ayten vefat etmişse → Ayten'in 1/2'si onun çocuklarına
     └── Cem (tek çocuk) → 1/2
```

---

## 10. Adım kataloğu

Ürünün beyni bu tablo. **Avukata ve mali müşavire doğrulatılacak olan şey tam olarak bu.**

### İlk hafta

| Kod | Adım | Kime çıkar | Nereye | Online |
|---|---|---|---|---|
| `VEKALET` | Vekaletname | Takip eden mirasçı değilse **ya da** gelemeyen bir mirasçı varsa | Noter (yurt dışındaysa konsolosluk) | ✗ |
| `MIRASCILIK` | Mirasçılık belgesi | Herkes | Herhangi bir noter | ✗ |
| `RISK` | Borç durumu: Risk Merkezi raporu | Herkes | e-Devlet | ✓ |
| `BANKA_SORGU` | Hangi bankada hesap var | Herkes | e-Devlet | ✓ |
| `YATIRIM_SORGU` | Hisse ve yatırım varlıkları | Hisse = var / bilmiyorum | Aracı kurum / MKK | ✓/✗ |
| `ISVEREN_ISCI` | Kıdem tazminatı, son maaş, izin ücreti, TİS ölüm yardımı | Çalışma = işçi | İşverenin İK birimi | ✗ |
| `ISVEREN_MEMUR` | Ölüm yardımı ve ikramiye işlemleri | Çalışma = memur | Kurumun personel birimi | ✗ |
| `KAZA_AVUKAT` | Kaza kaynaklı ek haklar için avukat görüşmesi | Vefat şekli = iş ya da trafik kazası | Avukat | — |

### İlk 3 ay

| Kod | Adım | Kime çıkar | Son tarih |
|---|---|---|---|
| `REDDI_MIRAS` | Reddi miras kararı (avukata danışın) | Herkes. Borç varsa ya da "bilmiyorum" ise **kritik** ve en üstte | **Vefat + 3 ay** |
| `CENAZE_ODENEGI` | SGK cenaze ödeneği | Çalışan ya da emekli (SGK'lı) | — |
| `DUL_AYLIGI` | Dul aylığı başvurusu | Eş hayatta + SGK'lı ya da emekli | — |
| `YETIM_AYLIGI` | Yetim aylığı başvurusu | 18 yaş altı ya da okuyan çocuk var | — |
| `ANNE_BABA_AYLIGI` | Anne-babaya ölüm aylığı kontrolü | Anne ya da baba hayatta + SGK'lı + eş ve çocuk yok | — |
| `HAYAT_SIGORTASI` | Krediye bağlı hayat sigortası var mı? | Konut ya da ihtiyaç kredisi var | — |
| `BES` | BES birikimi | BES = var / bilmiyorum | — |
| `ABONELIK_DEVIR` | Abonelikleri devir | Evde yaşayan var | — |
| `ABONELIK_KAPAT` | Abonelikleri kapatma | Evde yaşayan yok | — |
| `HAT_DIJITAL` | Telefon hattı ve dijital hesaplar | Herkes | — |

### 4. aya kadar

| Kod | Adım | Kime çıkar | Son tarih |
|---|---|---|---|
| `VERASET_BEYANNAMESI` | Veraset ve intikal vergisi beyannamesi | Herkes | **Vefat + 4 ay** (Türkiye'deki vefatlarda) |

### Sonra (ilişik kesme yazısından sonra)

| Kod | Adım | Kime çıkar |
|---|---|---|
| `ILISIK_KESME` | Vergi dairesinden ilişik kesme yazısı | Herkes |
| `BANKA_PARA` | Banka hesaplarının mirasçılara aktarılması | Herkes |
| `ARACI_KURUM` | Hisselerin aktarılması ya da satışı | Hisse var |
| `TAPU` | Tapu intikali (tapu e-randevu) | Ev/arsa var |
| `ARAC` | Araç tescil/satış, sigortaların güncellenmesi | Araç var |

### Sıralama kuralları
1. Önce aşamaya göre (ilk hafta → 3 ay → 4 ay → sonra)
2. Aşama içinde: **kritik** olanlar üstte (vekalet, borç varsa reddi miras)
3. Sonra son tarihe göre (yakın olan üstte)
4. Bağımlılıklar korunur (ilişik kesme → banka/tapu/aracı kurum)

---

## 11. Teknik mimari

### 11.1 Genel yapı

```
┌──────────────────────────────────────────────────────────────┐
│  📚 1. BİLGİ: "Kitap"                                        │
│  ~24 adımın metni: nereye, ne götür, ne zaman, kime çıkar    │
│  → Biz yazıyoruz (resmi kaynaklar + avukat teyidi)           │
│  → lib/adimlar.ts                                            │
└───────────────────────────┬──────────────────────────────────┘
                            ▼
┌──────────────────────────────────────────────────────────────┐
│  🧠 2. KURALLAR: "Avukatın aklı"                             │
│  Mirasçılar · hangi adımlar · son tarihler · sıralama        │
│  → Normal kod. Yapay zekâ YOK. Test edilmiş, hep aynı sonuç. │
│  → lib/mirascilar.ts, lib/listeOlustur.ts                    │
└───────────────────────────┬──────────────────────────────────┘
                            ▼
┌──────────────────────────────────────────────────────────────┐
│  💬 3. YAPAY ZEKÂ: "Sekreter / tercüman"                     │
│  a) Anlatılan hikâyeden cevapları çıkarır (kullanıcı onaylar)│
│  b) "Bu ne demek?" sorularını sade Türkçeyle açıklar         │
│  → Hazır dil modeli, API ile. Karar vermez, sadece anlatır.  │
│  → app/api/cikar, app/api/sor                                │
└──────────────────────────────────────────────────────────────┘
```

### 11.2 Teknolojiler

| Katman | Seçim | Neden |
|---|---|---|
| Uygulama | **Next.js (App Router) + TypeScript** | Önyüz ve API tek projede |
| Arayüz | **Tailwind CSS** (+ isteğe bağlı shadcn/ui) | Hızlı ve temiz tasarım |
| Tarih | **date-fns** | Ay ekleme, kalan gün hesabı |
| Yapay zekâ | **Groq API, ücretsiz katman** (yedek: Gemini API ücretsiz katmanı) | Model eğitimi yok, ücret yok. Ayrıntı: 12.6 |
| Saklama | **localStorage** | Veritabanı yok. Cevaplar, isimler ve işaretler kullanıcının tarayıcısında |
| Test | **Vitest** | Kural testleri |
| Deploy | **Vercel** | Jüriye canlı link |

### 11.3 Bilerek yapmadıklarımız
- ❌ **Model eğitmek:** Veri yok, zaman yok, gereksiz. Kurallar zaten biliniyor.
- ❌ **Veritabanı ve kullanıcı hesabı:** Paylaşım WhatsApp ile yapılıyor.
- ❌ **e-Devlet entegrasyonu:** Sadece doğru sayfaya bağlantı veriliyor.
- ❌ **PDF/dilekçe üretimi:** Yapılmıyor, sunumda da yok.
- ❌ **SMS/bildirim sistemi:** Yapılmıyor, sunumda da yok.
- ❌ **Vektör veritabanı / RAG altyapısı:** Bilgi küçük (~24 adım), ilgili adım doğrudan talimata ekleniyor.

---

## 12. Yapay zekânın rolü

### 12.1 Altın kural
> **Yapay zekâ hiçbir zaman karar vermez.** Mirasçıyı, süreleri ve hangi adımın çıkacağını kurallar belirler. Yapay zekâ yalnızca **dinler** (cevapları çıkarır) ve **anlatır** (açıklama yapar).

Ürün **yapay zekâ olmadan da baştan sona çalışır.** Yapay zekâ servisi çökerse kullanıcı soruları elle cevaplar ve aynı listeyi alır.

### 12.2 Özellik A: "Anlatarak başla"

**Girdi (kullanıcı):**
> *"Dayım geçen hafta kalp krizinden vefat etti. Anneannemle beraber kendi dairesinde yaşıyordu. Belediyede işçiydi, 22 yıldır çalışıyordu. Arabası var, bankada da hisseleri vardı. Dedem yıllar önce vefat etti. Annem dayımın tek kardeşi."*

**Çıktı (yapay zekâ → JSON):**
```json
{
  "vefatTarihi": "bilinmiyor",
  "yakinlik": "yegen",
  "es": "hic_evlenmedi_veya_yok",
  "cocuklar": [],
  "anne": { "hayatta": true },
  "baba": { "hayatta": false },
  "kardesler": [
    { "id": "k1", "hayatta": true,
      "cocuklar": [{ "id": "k1-c1", "hayatta": true, "cocuklar": [] }] }
  ],
  "takipEden": { "kisiId": "k1-c1", "yakinlik": "yegen" },
  "calismaDurumu": "isci",
  "vefatSekli": "hastalik",
  "varliklar": { "ev": true, "arac": true, "hisse": true, "bes": "bilinmiyor" },
  "borclar": "bilinmiyor",
  "evdeKalanVar": true,
  "gelemeyenMirasci": "bilinmiyor",
  "yetimAyligiCocuk": false
}
```

"bilinmiyor" olan alanlar onay ekranında **kullanıcıya sorulur** (örneğin vefat tarihi). **İsimler de onay ekranında sorulur** ("Annenizin adı?") ve cihazda kalır. Liste ve WhatsApp mesajı isimleri buradan alır, yapay zekâdan değil.

**Talimat (prompt) taslağı:**
```
Sen bir bilgi çıkarma asistanısın. Kullanıcı, yakınının vefatını anlatıyor.
Metinden aşağıdaki alanları çıkar ve SADECE geçerli JSON döndür.

Kurallar:
- Metinde açıkça geçmeyen hiçbir bilgiyi tahmin etme; "bilinmiyor" yaz.
- Akrabalık ilişkilerini vefat eden kişiye göre kur
  (ör. "anneannem" = vefat edenin annesi, "annem" = vefat edenin kardeşi).
- Metindeki [KİŞİ_1] gibi yer tutucuları olduğu gibi bırak, isim tahmin etme.
- Kullanıcıyı (anlatan kişiyi) aile ağacına yerleştir: "dayım/teyzem/amcam/halam"
  diyorsa kullanıcı, vefat edenin bir kardeşinin çocuğudur; o kardeşin
  "cocuklar" listesine ekle ve "takipEden.kisiId" olarak onun id'sini yaz.
  "babam/annem" diyorsa vefat edenin çocuğudur.
- Yorum, açıklama ya da tavsiye ekleme.

Alanlar ve izin verilen değerler:
{ ...şema... }
```

**Güvenlik:**
- Çıktı şemaya göre doğrulanır. Geçersizse kullanıcı soru akışına yönlendirilir.
- Kullanıcı onaylamadan liste oluşturulmaz.
- Gizlilik adımları (isim istememe, maskeleme, loglamama) için bkz. 12.5.

### 12.3 Özellik B: "Bu ne demek?"

Her adımın altında bir soru kutusu var. Yapay zekâya **o adımın bilgisi**, **kuralların hesapladığı mirasçı listesi** ve kullanıcının sorusu gönderilir.

**Neden mirasçı listesi de gidiyor:** Cem "Tazminatı kim alacak?" diye sorduğunda model mirasçıları bilmezse ya "bilmiyorum" der ya da kendi kafasından pay uydurur. Listeyi kurallar hesaplar, model sadece **aktarır**. "Yapay zekâ karar vermez" ilkesi böylece kodda da uygulanmış olur.

**Örnek doğru cevap:**
> *"Mirasçılara, mirasçılık belgesindeki paylarına göre ödenir. Listenizde Fatma Hanım ve Ayten Hanım 1/2'şer. Kesin tutar için İK birimine danışın."*

**Yanlış cevap (olmamalı):** *"İkisine yarı yarıya ödenir."* Pay hesabı modelden geliyormuş gibi görünür.

**Talimat (prompt) taslağı:**
```
Sen Vefa'sın. Yakınını kaybetmiş birine bürokratik süreçte yardım ediyorsun.

Üslup:
- Sakin, sıcak ve kısa yaz (en fazla 5-6 cümle). Acele ettirme.
- Sade Türkçe kullan, hukuki terimleri açıkla.

Sınırlar:
- YALNIZCA aşağıdaki adım bilgisini kullan.
- Yeni süre, tarih, tutar ya da kural UYDURMA.
- Bilgide olmayan bir şey sorulursa "Bunu ilgili kuruma ya da bir avukata
  sormanızı öneririm" de.
- Kişiye özel hukuki ya da vergisel karar gerektiren sorularda (reddi miras
  yapmalı mıyım, ne kadar vergi öderim) mutlaka avukata ya da mali müşavire
  yönlendir.
- Pay ve mirasçı bilgisini YALNIZCA aşağıdaki MİRASÇILAR listesinden aktar.
  Kendin hesaplama, listede olmayan birini mirasçı sayma.
- Payı söylerken kaynağını belirt ("listenizde ... görünüyor").

[MİRASÇILAR (kurallar tarafından hesaplandı, değiştirme)]
Fatma Hanım: 1/2
Ayten Hanım: 1/2
Not: Cem mirasçı değil.

[ADIM BİLGİSİ]
{adim JSON}

[KULLANICININ SORUSU]
{soru}
```

Mirasçı listesi "karmaşık" çıktıysa (kurallar hesaplayamadıysa) bu bölüme *"Mirasçılar noterde netleşecek"* yazılır. Model de pay söylemez.

### 12.4 Neden model eğitmiyoruz? (jüriye cevap)
1. Hukuki kurallar **tahmin edilmez, bilinir.** Koda yazılan kural %100 doğrudur.
2. Bu alanda %5 hata, birinin borç mirasına kalması demek.
3. Eğitim için binlerce gerçek vaka gerekir. Bu veri yok ve kişisel veri içerir.
4. Hazır dil modelleri, dili anlamak ve anlatmak için zaten yeterli.

### 12.5 Gizlilik kodda nasıl uygulanıyor

**Dürüst cümle (arayüzde, sunumda ve jüriye aynı):**
> *"Hiçbir veriyi saklamıyoruz. Anlattığınız metin yalnızca cevapları çıkarmak için yapay zekâya gönderilir. İsterseniz soruları tek tek cevaplayıp yapay zekâyı hiç kullanmadan listeyi alabilirsiniz."*

"Verileriniz telefonunuzda kalır" **denmez**. "Anlatarak başla" ve "Bu ne demek?" kullanıldığında metin üçüncü taraf bir dil modeli servisine gidiyor. Teknik bir jüri üyesi bunu hemen yakalar.

**Kodda yapılanlar:**

1. **İsim istemiyoruz.** Metin kutusunun altında *"İsim yazmanıza gerek yok, 'dayım', 'annem' gibi yazın"* yazar. İsimler onay ekranında sorulur ve cihazda kalır (12.2).
2. **Yazılan isimleri maskeliyoruz (ek koruma).** `api/cikar`, metni modele göndermeden önce olası isimleri yer tutucuyla değiştirir:
   ```ts
   // lib/maske.ts — dar ve güvenli: sadece "Ad Hanım" / "Ad Bey" kalıbı
   // Cümle ortasındaki her büyük harfli kelimeyi maskelemek "20 Kasım'da",
   // "Almanya'da", "Bağ-Kur" gibi ifadeleri de yer tutucuya çevirir ve
   // vefatTarihi, gelemeyenMirasci, calismaDurumu alanlarını boşa düşürür.
   // Bu yüzden yalnızca unvanlı isimler maskelenir.
   export function maskele(metin: string) {
     const harita = new Map<string, string>();
     let n = 0;
     const yeni = metin.replace(
       /\b([A-ZÇĞİÖŞÜ][a-zçğıöşü]+)\s(Hanım|Bey)\b/g,
       (tam) => {
         if (!harita.has(tam)) harita.set(tam, `[KİŞİ_${++n}]`);
         return harita.get(tam)!;
       }
     );
     return { yeni, harita };   // harita yalnızca bu istekte bellekte, saklanmaz
   }
   ```
   Model cevabı geldikten sonra JSON'daki yer tutucular haritadan geri çevrilir.

   **Neden dar tutuldu:** Geniş bir maskeleme tarihleri, ülkeleri ve kurum adlarını da bozar. O alanlar kaybolursa uygulamanın asıl işi (liste) bozulur. Sınırı dürüstçe söyleyin: Unvansız yazılmış bir isim ("Ayten'le konuştum") maskelenmez. Asıl koruma 1. madde, yani isim istememek.

   **Testleri:** `"Ayten Hanım evde"` maskelenir. `"20 Kasım'da vefat etti"`, `"Almanya'da yaşıyor"`, `"Bağ-Kur'luydu"`, `"SGK emeklisi"` **değişmeden** kalır.
3. **Loglama yok.** `api/cikar` ve `api/sor` içinde kullanıcının metni ya da sorusu `console.log` ile yazdırılmaz, hata mesajlarına eklenmez. Vercel logları da bir çeşit saklamadır. Hata olursa sadece hata tipi loglanır (`"cikar: model zaman aşımı"`).
4. **Veritabanı yok.** Cevaplar ve işaretlenen adımlar kullanıcının tarayıcısında (localStorage) durur.
5. **Dil modeli sağlayıcısı:** Biz saklamıyoruz, ama sağlayıcının API verisini ne kadar tuttuğu kendi politikasına bağlı. Kullandığınız sağlayıcının API veri politikasını okuyun ve jüriye sadece doğrulanmış olanı söyleyin. "Kimse saklamıyor" demeyin, "biz saklamıyoruz" deyin. Seçilen sağlayıcı için bkz. 12.6.

### 12.6 Ücretsiz yapay zekâ API'si

**Karar: Groq API, ücretsiz katman.** Yedek: Gemini API ücretsiz katmanı.

| Seçenek | Ücret | Kullanım sınırı | Veri kullanımı | Karar |
|---|---|---|---|---|
| **Groq** | Ücretsiz katman. Sınır aşılırsa para kesilmez, istek reddedilir (429) | Model başına günlük ve dakikalık sınır; hackathon için yeterli | Üçüncü taraf kaynaklara göre girdiler eğitimde kullanılmıyor, varsayılan olarak saklanmıyor, "Zero Data Retention" açılabiliyor | ✅ **Seçildi** |
| **Gemini** (Google) | Ücretsiz katman | Sınırlar zaman zaman değişiyor, AI Studio'da görünüyor | Google'ın fiyat sayfasına göre ücretsiz katmandaki veri **ürün geliştirmede kullanılabiliyor** | Yedek. Kullanılırsa jüriye söylenmeli |
| **OpenRouter** (ücretsiz modeller) | Ücretsiz | Kredi almadan günlük çok düşük sınır | Modele göre değişiyor, bazı sağlayıcılar eğitimde kullanıyor; ücretsiz yönlendirici rastgele model seçiyor | ❌ Demo için güvenilmez |

**Akif'in yapacakları:**
1. console.groq.com'da hesap aç, API anahtarı al. Kredi kartı istenirse dur, haber ver.
2. **Data Controls** ayarlarında veri saklamayı kapat (Zero Data Retention) ve Groq'un güncel hizmet sözleşmesinden eğitim/saklama maddesini kendin teyit et. Yukarıdaki veri kullanımı bilgileri üçüncü taraf kaynaklardan; jüriye ancak resmi sayfada gördüğünü söyle.
3. Konsoldaki **Limits** sayfasından seçtiğin modelin günlük sınırına bak.
4. Türkçeyi iyi anlayan bir model seç ve "Anlatarak başla" için Kaya Dayı hikâyesiyle dene. Türkçe akrabalık ilişkilerini (dayım, anneannem) doğru kuramıyorsa Gemini'yi dene.
5. Anahtarı `.env.local`'a `LLM_API_KEY` olarak koy, Vercel'de **Settings → Environment Variables**'a da ekle (Vercel projesi Mert Can'ın hesabında, gerekirse ona eklet).

**Ücretsiz katman sınırı demoda dolarsa:** Uygulama yapay zekâsız da çalışır. "Soruları tek tek cevaplayın" yolundan devam edilir, liste aynı çıkar.

**Jüriye cümle:** *"Demo için Groq'un ücretsiz katmanını, veri saklama kapalı olarak kullanıyoruz. Metinde isim istemiyoruz, kendimiz de hiçbir veriyi saklamıyoruz."* (2. adımda teyit edildiyse.)

**Jüri "Veri gizliliği?" diye sorarsa:**
> *"Hiçbir veriyi saklamıyoruz, veritabanımız yok. Metinde isim istemiyoruz, yazılırsa göndermeden önce maskelemeye çalışıyoruz. İsimleri onay ekranında soruyoruz ve cihazda kalıyorlar. İsteyen yapay zekâyı hiç kullanmadan soruları tek tek cevaplayabilir."*

---

## 13. Proje yapısı ve kod

### 13.1 Klasör yapısı

```
vefa/
├── app/
│   ├── page.tsx                 # Başlangıç: anlat ya da soru akışı + onay
│   ├── kart/page.tsx            # Yazdırılabilir QR kart
│   ├── liste/page.tsx           # Mirasçılar + haklar + adımlar + paylaş
│   └── api/
│       ├── cikar/route.ts       # Yapay zekâ A: hikâye → JSON
│       └── sor/route.ts         # Yapay zekâ B: adım hakkında soru
├── components/
│   ├── SoruAkisi.tsx            # Sohbet görünümünde sabit sorular
│   ├── OnayKarti.tsx            # "Anladığım kadarıyla..."
│   ├── MirascilarKarti.tsx
│   ├── HaklarKarti.tsx
│   ├── AdimKarti.tsx            # Açıklama, nereye, ne götür, kalan gün, Sor
│   └── PaylasButonu.tsx         # WhatsApp
├── lib/
│   ├── tipler.ts                # Cevaplar, Adim, Mirasci tipleri
│   ├── adimlar.ts               # ⭐ Adım kataloğu (ürünün beyni)
│   ├── mirascilar.ts            # Mirasçı hesabı
│   ├── listeOlustur.ts          # Cevaplar → sıralı liste + son tarihler
│   ├── paylas.ts                # Liste → WhatsApp metni
│   ├── kaynak.ts                # ?kaynak= → kurum adı (kartla gelen kullanıcı)
│   └── llm.ts                   # Dil modeli çağrısı
├── tests/
│   ├── mirascilar.test.ts
│   └── listeOlustur.test.ts     # 4 senaryo
└── .env.local                   # LLM API anahtarı (git'e EKLENMEZ)
```

### 13.2 Tipler

> **Geçerli sözleşme [EKIP.md](EKIP.md) bölüm 3'teki `lib/tipler.ts`.** Burada sadece önemli kararlar özetleniyor. İkisi çelişirse EKIP.md geçerli.

- **Aile bir ağaç:** `Kisi = { id, ad?, hayatta, cocuklar: Kisi[] }`. Kardeşlerin çocukları (yeğenler) kardeşin `cocuklar` listesinde durur.
- **Kullanıcı da ağaçta:** `takipEden.kisiId`, kullanıcının ağaçtaki yerini gösterir. Cem, Ayten'in çocuğu olarak `k1-c1` id'siyle ağaçtadır ve `takipEden.kisiId = "k1-c1"`.
- **"Takip eden mirasçı mı?" isimden değil id'den bulunur:** Mirasçı listesinde `kisiId === takipEden.kisiId` olan biri varsa mirasçıdır. İsim eşleştirmek kırılgan olurdu (iki "Mehmet", yazım farkı). Ayrı bir `kullaniciMi` alanına gerek yok.
- **Canlı değişiklik bu yüzden çalışır:** Ayten `hayatta: false` yapılınca onun 1/2 payı `cocuklar` listesindeki Cem'e (`k1-c1`) geçer. Cem'in id'si mirasçı listesinde görünür ve `takipEdenMirasciMi` kendiliğinden `true` olur.
- **Yeğen ya da torun ise kullanıcı otomatik yerleştirilir:** Soru akışında "Dayınız/teyzeniz" seçilirse onay ekranı "Hangi kardeşin çocuğusunuz?" diye sorar (tek kardeş varsa sormaz) ve kullanıcıyı o kardeşin `cocuklar` listesine ekler. Yapay zekâ yolunda bunu talimattaki kural yapar (12.2), kullanıcı onay ekranında kontrol eder.
- **Pay kesir olarak tutulur:** `{ pay: 1, payda: 2 }`. Metin olarak değil, çünkü paylar çarpılıp toplanıyor.
- **Mantık ve metin ayrı:** Adımın kuralı (`lib/adimlar.ts`) ve metni (`lib/metinler.ts`) aynı `AdimKodu` ile bağlanır.

### 13.3 Adım örneği

```ts
// lib/adimlar.ts
export const ADIMLAR: Adim[] = [
  {
    kod: "VEKALET",
    tur: "gorev",
    baslik: "Vekaletname alın",
    aciklama:
      "İşlemleri yürütecek kişi mirasçı değilse ya da mirasçılardan biri gelemiyorsa, " +
      "mirasçıların noterden vekalet vermesi gerekir.",
    nereye: "Noter (yurt dışındaysa Türk konsolosluğu)",
    neGotur: ["Vekalet verenin kimliği", "Vekil olacak kişinin kimlik bilgileri"],
    online: false,
    asama: "ilk_hafta",
    ipucu: "Notere gidemeyecek kadar yaşlı ya da hasta biri için noter eve gelebilir.",
    kritik: () => true,
    kimeCikar: (c, ctx) => !ctx.takipEdenMirasciMi || c.gelemeyenMirasci !== "yok",
  },
  {
    kod: "ISVEREN_ISCI",
    tur: "hak",
    baslik: "Kıdem tazminatı ve son maaş için işverene başvurun",
    aciklama:
      "İşçi olarak çalışan biri vefat ettiğinde kıdem tazminatı, son maaş ve " +
      "kullanılmamış izin ücreti yasal mirasçılara ödenir.",
    nereye: "İşverenin insan kaynakları birimi",
    neGotur: ["Mirasçılık belgesi", "Mirasçıların kimlikleri", "IBAN bilgileri"],
    online: false,
    asama: "ilk_hafta",
    ipucu: "Toplu iş sözleşmesinde ayrıca 'ölüm yardımı' olabilir, sendikaya da sorun.",
    kimeCikar: (c) => c.calismaDurumu === "isci",
  },
  {
    kod: "REDDI_MIRAS",
    tur: "gorev",
    baslik: "Reddi miras gerekiyor mu, karar verin",
    aciklama:
      "Borçlar mirastaki varlıklardan fazlaysa mirası reddetmek gerekebilir. " +
      "Bu kararı bir avukatla birlikte verin.",
    nereye: "Sulh hukuk mahkemesi",
    neGotur: ["Dilekçe", "Kimlik"],
    online: false,
    asama: "ilk_3_ay",
    sure: { ay: 3 },
    kritik: (c) => c.borclar.bilinmiyor || c.borclar.krediKarti || c.borclar.ihtiyacKredisi,
    kimeCikar: () => true,
  },
  // ... diğer adımlar (bkz. Bölüm 10)
];
```

### 13.4 Mirasçı hesabı (taslak)

```ts
// lib/mirascilar.ts
export function mirascilariBul(c: Cevaplar): MirasciSonucu {
  // 1. sıra: altsoy
  const altsoy = zumreDagit(c.cocuklar);           // vefat eden çocuğun yerine onun çocukları
  if (altsoy.length > 0) {
    return tamam(c.es.hayatta
      ? [{ kisiId: "es", ad: c.es.ad ?? "Eş", pay: k(1, 4) }, ...carp(altsoy, k(3, 4))]
      : altsoy);
  }

  // 2. sıra: anne-baba tarafı
  // Not: MVP'de tüm kardeşler öz kardeş varsayılır.
  const anneTarafi = c.anne.hayatta ? [{ kisiId: "anne", ad: c.anne.ad ?? "Anne", pay: k(1, 1) }] : zumreDagit(c.kardesler);
  const babaTarafi = c.baba.hayatta ? [{ kisiId: "baba", ad: c.baba.ad ?? "Baba", pay: k(1, 1) }] : zumreDagit(c.kardesler);

  const taraflar = [anneTarafi, babaTarafi].filter((t) => t.length > 0);
  if (taraflar.length === 0) return { durum: "karmasik", neden: "Noter netleştirecek" };

  const anneBabaPayi = taraflar.length === 2
    ? [...carp(anneTarafi, k(1, 2)), ...carp(babaTarafi, k(1, 2))]
    : taraflar[0];                                  // bir taraf boşsa hepsi diğerine

  return tamam(c.es.hayatta
    ? [{ kisiId: "es", ad: c.es.ad ?? "Eş", pay: k(1, 2) }, ...carp(birlestir(anneBabaPayi), k(1, 2))]
    : birlestir(anneBabaPayi));
}
// zumreDagit: hayatta olanlara eşit pay; vefat edenin payını onun "cocuklar" listesine böler.
//   Kaya Dayı'da Ayten vefat ederse 1/2 payı k1-c1'e (Cem) geçer.
// carp: payları bir kesirle çarpar. birlestir: aynı kisiId'nin paylarını toplar.
// takipEdenMirasciMi = mirascilar.some(m => m.kisiId === c.takipEden.kisiId)
```

### 13.5 Liste oluşturma

```ts
// lib/listeOlustur.ts
import { addMonths, differenceInCalendarDays } from "date-fns";

export function listeOlustur(c: Cevaplar, bugun = new Date()) {
  const mirascilar = mirascilariBul(c);
  const ctx: Baglam = {
    mirascilar: mirascilar === "karmasik" ? [] : mirascilar,
    takipEdenMirasciMi: takipEdenMirasciMi(c, mirascilar),
  };
  const vefat = new Date(c.vefatTarihi);

  const adimlar = ADIMLAR
    .filter((a) => a.kimeCikar(c, ctx))
    .map((a) => {
      const sonTarih = a.sure ? addMonths(vefat, a.sure.ay) : null;
      return {
        ...a,
        kritikMi: a.kritik?.(c, ctx) ?? false,
        sonTarih,
        kalanGun: sonTarih ? differenceInCalendarDays(sonTarih, bugun) : null,
      };
    })
    .sort(siralama);   // aşama → kritik → son tarih

  return { mirascilar, adimlar };
}
```

### 13.6 WhatsApp paylaşımı

```ts
// lib/paylas.ts
export function whatsappMetni(baslik: string, adimlar: ListeAdimi[]) {
  const satirlar = adimlar.map((a) =>
    a.kalanGun != null
      ? `⚠️ ${a.baslik} – ${a.kalanGun} gün kaldı`
      : `${a.kritikMi ? "⭐" : "☐"} ${a.baslik}`
  );
  return `📋 ${baslik} (Vefa)\n\n${satirlar.join("\n")}`;
}
// Buton: window.open(`https://wa.me/?text=${encodeURIComponent(metin)}`)
```

### 13.7 QR kart ve kaynak

```ts
// lib/kaynak.ts
const KURUMLAR: Record<string, string> = {
  belediye: "Örnek Belediye Cenaze Hizmetleri",
  banka: "Örnek Banka",
};

export function kaynagiOku(params: URLSearchParams): string | null {
  const k = params.get("kaynak");
  if (k && KURUMLAR[k]) localStorage.setItem("vefa_kaynak", k);
  return localStorage.getItem("vefa_kaynak");
}

export const kurumAdi = (k: string | null) => (k ? KURUMLAR[k] ?? null : null);
```

```tsx
// app/kart/page.tsx  (yazdırılabilir kart)
import { QRCodeSVG } from "qrcode.react";

// URL: /kart?kaynak=belediye
// Kart: "Başınız sağ olsun" metni + QR (https://<site>/?kaynak=belediye) + "[Kurum adı] × Vefa"
// Yazdırma için: @media print ile sadece kart görünür, sayfa kartvizit boyutunda.
```

Başlangıç ekranı `kaynagiOku()` ile kaynağı okur. Kaynak varsa üstte "[Kurum adı] × Vefa" yazısı görünür.

### 13.8 Kurulum

```powershell
npx create-next-app@latest vefa --typescript --tailwind --app --eslint
```

```powershell
cd vefa; npm i date-fns qrcode.react
```

```powershell
npm i -D vitest
```

`.env.local` dosyasına LLM API anahtarı eklenir. **Bu dosya git'e eklenmez** (`.gitignore`'da olmalı).

---

## 14. Testler

Kural katmanı testlerle korunuyor. Testler aynı zamanda **senaryoların çalıştığının kanıtı.**

```ts
// tests/mirascilar.test.ts
test("Senaryo 1: eş 1/4, iki çocuk 3/8'er", ...);
test("Senaryo 4: Kaya Dayı → anne 1/2, kardeş Ayten 1/2", ...);
test("Senaryo 4 varyasyonu: Ayten vefat etmişse Cem 1/2 alır", ...);
test("Altsoy ve anne-baba tarafı yoksa 'karmaşık' döner", ...);

// tests/listeOlustur.test.ts
test("Senaryo 1: dul aylığı ve abonelik devri çıkar, vekalet çıkmaz", ...);
test("Senaryo 2: borç varsa reddi miras kritik ve ilk 3 ay aşamasında en üstte", ...);
test("Senaryo 2: konut/ihtiyaç kredisi varsa hayat sigortası adımı çıkar", ...);
test("Senaryo 3: yurt dışında mirasçı varsa vekalet ilk adım", ...);
test("Senaryo 4: Cem mirasçı değil → vekalet çıkar", ...);
test("Senaryo 4: işçi → kıdem tazminatı adımı çıkar", ...);
test("Senaryo 4: hisse var → yatırım sorgusu ve aracı kurum adımları çıkar", ...);
test("Senaryo 4: anne hayatta, eş ve çocuk yok → anne-babaya aylık kontrolü çıkar", ...);
test("Reddi miras son tarihi vefattan tam 3 ay sonra", ...);
test("Veraset beyannamesi son tarihi vefattan tam 4 ay sonra", ...);
test("Banka/tapu/aracı kurum adımları ilişik kesmeden sonra sıralanır", ...);
test("Demo tarihi 29 Kasım 2026: Kaya Dayı 83/111 gün, esnaf baba 73 gün", ...);

// tests/maske.test.ts
test("'Ayten Hanım' ve 'Mehmet Bey' [KİŞİ_n] olur", ...);
test("'20 Kasım'da', 'Almanya'da', 'Bağ-Kur', 'SGK' değişmeden kalır", ...);
test("Yer tutucular cevaptan sonra gerçek isimlere geri çevrilir", ...);

// tests/sorTalimati.test.ts
test("api/sor talimatı kuralların hesapladığı mirasçı listesini içerir", ...);
test("Mirasçılar 'karmaşık' ise talimatta pay yerine 'noterde netleşecek' yazar", ...);
```

Jüriye gösterilebilecek cümle: *"Hukuki kurallarımız test altında. Kod değiştikçe dört senaryonun hâlâ doğru çalıştığını otomatik kontrol ediyoruz."*

---

## 15. İş modeli

### 15.1 İlke
Aileden yas döneminde para istemek zor bir satış. Bu yüzden **kullanıcıya ücretsiz**, gelir ise **aileye bu süreçte zaten dokunan kurumlardan.**

### 15.2 Kanallar

| Kanal | Nasıl çalışır | Kurum için değeri |
|---|---|---|
| **🏛️ Belediye cenaze hizmetleri** | Defin sonrası aileye QR'lı bir kart verilir. Belediyeye "vatandaşa yas sonrası destek hizmeti" olarak lisanslanır | Vatandaş memnuniyeti. **Vefa için kullanıcı edinme maliyeti sıfıra yakın.** İstanbul'da cenaze hizmetlerini İBB yürütüyor, hackathon da İBB'ye bağlı Tech Istanbul'da |
| **🏦 Bankalar** | Vefat bildirimi yapan mirasçıya aynı QR kart (`?kaynak=banka`) verilir | Mirasçılar doğru belgeyle tek seferde gelir, şube yükü ve şikâyet azalır. Mirasçıyı müşteri olarak tutma fırsatı |
| **🛡️ Sigorta ve BES şirketleri** | Hak sahibine gönderilen yazıya QR kart eklenir | Ödenemeyen poliçe ve birikimler hem operasyonel yük hem itibar riski |
| **🏢 Özel cenaze firmaları** | Aileye QR kart verilir | Rakiplerinden ayrışma |

> ⚠️ **Avukat yönlendirmesinden komisyon alınmamalı.** Avukatlık meslek kuralları, iş getirene ücret ödenmesini kısıtlıyor. Gerekirse avukatlara sabit ücretli listeleme düşünülebilir.

### 15.3 Pazar (kaba hesap)
- Yılda ~500 bin vefat × ortalama 2–4 mirasçı
- Yalnızca belediye kanalıyla bile her yıl büyük bir organik kullanıcı akışı

---

## 16. Rakipler ve fark

| Alternatif | Ne sunuyor | Eksik olan |
|---|---|---|
| **e-Devlet** | Risk Merkezi raporu, mirasçı banka sorgusu gibi tekil hizmetler | Kişiye özel sıra, son tarih takibi, aile koordinasyonu |
| **Banka rehberleri** | Kendi bankalarındaki süreç | Bütün resim |
| **Avukat blogları** | Genel bilgi | Kişiye özel değil, çoğu zaman çelişkili |
| **Avukat** | Kişiye özel ve güvenilir | Pahalı, her aile gitmiyor, gitse de çoğu zaman sadece hukuki kısma bakıyor |
| **Yurt dışı örnekleri** | ABD ve İngiltere'de vefat sonrası işlem asistanları var (ör. Empathy, Atticus) | Türkiye'de yok, Türk bürokrasisine uygun değil |

⚠️ *Yurt dışı şirketlerin isimlerini ve güncel durumlarını sunumdan önce kontrol edin.*

**Vefa'nın farkı:** Türkiye'nin süreçlerine özel, **kişiye göre şekillenen** ve **aileyle paylaşılan** tek liste. Yanında "Mirasçı kim?" hesabı.

**Sunum cümlesi:** *"Batı'da çalışan bir modeli Türkiye'nin bürokrasisine göre yeniden kurguladık."*

---

## 17. Müşteri doğrulaması planı

Jürinin dört kriterinden biri bu ve çoğu ekip burada zayıf kalıyor.

### 17.1 Hedefler (Pazar 12.00'ye kadar)

| Kiminle | Hedef | Nasıl |
|---|---|---|
| Süreci yaşamış aileler | **10+ görüşme** | Salondaki katılımcılar, kendi aileleriniz, arkadaşlar (telefonda) |
| Avukat | **2 kişi** | Telefonda: adım kataloğunu ve senaryoları teyit ettirin |
| Mali müşavir | **1 kişi** | Veraset vergisi ve ilişik kesme kısmı |
| B2B ilgisi | **1–2 kişi** | Cenaze hizmetleri, bir bankacı ya da sigortacı tanıdık. Ağ kurma saatinde TEB'den gelen jüri üyesi ve mentörler |

### 17.2 Görüşme soruları

Görüşmeyi nazikçe açın: *"Zor bir konu, istemediğiniz soruyu geçebiliriz."*

1. Son yıllarda bir yakınınızın vefatından sonraki işlemlerle siz mi uğraştınız?
2. Kaç kuruma gitmeniz gerekti? Toplam ne kadar sürdü?
3. En çok neyi bilmiyordunuz? Nerede takıldınız?
4. Geç fark ettiğiniz ya da kaçırdığınız bir hak ya da süre oldu mu?
5. Kimden yardım aldınız (avukat, banka, akraba, internet)?
6. İşler ailede nasıl paylaşıldı? Biri her şeyi tek başına mı yaptı?
7. *(Ekranı gösterin)* O zaman bu olsaydı kullanır mıydınız?
8. Sizce bunun parasını kim ödemeli: siz mi, belediye mi, banka mı?

### 17.3 Sunumda gösterilecek çıktı

```
X aileyle konuştuk:
• Ortalama ___ kuruma gittiler, süreç ortalama ___ hafta sürdü
• ___ / X aile, bankada "ilişik kesme yazısı" istendiğinde ilk kez duydu
• ___ / X aile bir hakkı ya da süreyi geç fark etti ya da kaçırdı
• ___ / X ailede işlerin tamamı tek bir kişiye kaldı
• ___ / X kişi bu ürünü kullanacağını söyledi

Senaryolarımızı ___ avukat ve ___ mali müşavirle doğruladık.
```

**Bir gerçek hikâye**, onlarca grafikten daha etkilidir. İzin alarak, anonim şekilde anlatın.

### 17.4 Görüşme notu şablonu

| # | Yakınlık | Kurum sayısı | Süre | En zor nokta | Kaçırılan hak/süre | Kullanır mı? | Kim ödemeli? |
|---|---|---|---|---|---|---|---|
| 1 | | | | | | | |
| 2 | | | | | | | |

---

## 18. Ekip, iş bölümü ve zaman planı

> **Üç kişinin eşzamanlı çalışma planının güncel ve ayrıntılı hali [EKIP.md](EKIP.md)'de:** ortak sözleşme, dosya sahipliği, sahte verilerle başlangıç, git düzeni ve buluşma saatleri. Bu bölüm özet. İkisi çelişirse EKIP.md geçerli.

### 18.1 Roller (3 kişilik ekip)

| Kişi | Sorumluluk |
|---|---|
| **Kişi 1: İçerik ve doğrulama** | Adım kataloğunun metinleri, avukat ve mali müşavir telefonları, aile görüşmeleri, sunum |
| **Kişi 2: Ekranlar** | Proje kurulumu, başlangıç ekranı, soru akışı, onay ekranı, liste ekranı, WhatsApp paylaşımı, mobil uyum |
| **Kişi 3: Kurallar ve yapay zekâ** | Tipler, mirasçı hesabı, liste oluşturma, testler, iki yapay zekâ özelliği, demo verisi |

### 18.2 Zaman planı

| Saat | Kişi 1 | Kişi 2 | Kişi 3 |
|---|---|---|---|
| **Cmt 14–16** | İlk 10 adımın metni | Proje kurulumu, Vercel'e boş sayfa | Tipler + mirasçı hesabı + testleri |
| **Cmt 16–20** | Kalan adımlar + **saha/telefon görüşmeleri** | Soru akışı + liste ekranı | Liste oluşturma + son tarihler + senaryo testleri |
| **Cmt 20–24** | Avukat ve mali müşavir telefonları | Liste tasarımı, WhatsApp paylaşımı, **QR kart + `?kaynak=`** (15 dk) | **Yapay zekâ A: "Anlatarak başla"** |
| **Paz 00–04** | Görüşme notlarını derle | Onay ekranı, mobil uyum | **Yapay zekâ B: "Bu ne demek?"** |
| **Paz 04–08** | 💤 | 💤 | 💤 |
| **Paz 08–11** | Avukat düzeltmelerini kataloğa işle, 2–3 görüşme daha, **QR kartı yazdır** | Cilalama, boş/hata durumları | Kaya Dayı demo metni, testler yeşil |
| **Paz 11–12** | Sunum dosyası | Hata düzeltme | Demo provası |
| **Paz 12.00** | 🔒 **Kod donar** | | |
| **Paz 12–14** | Prova | Prova | GitHub reposu, README, son deploy |
| **Paz 14.00** | 📦 **Teslim** | | |

### 18.3 Kilometre taşları

| Saat | Bitmiş olması gereken |
|---|---|
| Cmt 16.00 | Proje ayakta, Vercel'de yayında |
| Cmt 20.00 | Sorular → liste akışı çalışıyor, 4 senaryo testi geçiyor |
| Paz 00.00 | Liste tasarımı, WhatsApp paylaşımı, tamamlandı işaretleme, QR kart |
| Paz 04.00 | İki yapay zekâ özelliği çalışıyor |
| Paz 11.00 | Avukat düzeltmeleri işlendi, görüşme rakamları hazır |
| Paz 12.00 | Kod donar |

### 18.4 Kurallar
- Yapay zekâ özellikleri **en sona** bırakılır. Ürün önce yapay zekâsız çalışmalı.
- Her kilometre taşından sonra Vercel'e deploy edilir.
- 12.00'den sonra yeni özellik yok.

---

## 19. Demo senaryosu

**Süre:** 80 saniye (9 adım, adım başına ~9 saniye) · **Senaryo:** Kaya Dayı

Hikâyeyi metin kutusuna yazmayın, panodan yapıştırın. Yapay zekânın cevabını beklerken konuşmaya devam edin. Süre sıkışırsa ilk atlanacak adım 5 (haklar kartı).

| # | Ekranda | Söylenecek |
|---|---|---|
| 1 | **Basılı QR kartı telefonla okut** → başlangıç ekranı, üstte "Örnek Belediye × Vefa" | *"Cem'in dayısı Kaya geçen hafta aniden vefat etti. Cenazeden sonra belediye görevlisi Cem'e bu kartı verdi. Cem akşam kartı okutuyor. Aileler Vefa'yı aramıyor, Vefa onlara ihtiyaç anında ulaşıyor."* |
| 2 | Hikâyeyi metin kutusuna yapıştır → **Devam** | *"Formla uğraşmıyor, durumu anlatıyor."* |
| 3 | Onay ekranı | *"Yapay zekâ anlatılanı anladı. Cem kontrol edip onaylıyor."* |
| 4 | **Mirasçılar kartı** | *"Vefa'nın ilk söylediği şey: Cem, sen mirasçı değilsin. Anneannen ve annen sana vekalet vermeli. Bunu bilmeden notere ya da bankaya gitseydi geri çevrilecekti."* |
| 5 | Haklar kartı | *"Kıdem tazminatı, ölüm yardımı, anneanneye bağlanabilecek aylık. Aileler bunları çoğu zaman bilmiyor."* |
| 6 | Liste + son tarihler | *"Her şey sırayla. Reddi miras için 83, veraset beyannamesi için 111 gün kaldı."* |
| 7 | **Canlı değişiklik:** "Ayten Hanım da vefat etmiş" | *"Durum değişince liste anında değişiyor. Cem artık mirasçı."* |
| 8 | "Bu ne demek?" kutusuna bir soru | *"Takıldığı yeri soruyor, sade bir cevap alıyor. Gerekiyorsa avukata yönlendiriliyor."* |
| 9 | **WhatsApp'ta paylaş** | *"Ve tek tuşla bütün aile ne yapacağını biliyor."* |

### Demo güvenliği
- Kaya Dayı hikâyesi panoya kopyalanmış halde hazır olsun.
- QR kart basılı olsun. Kamera okumazsa `?kaynak=belediye` linki telefonda yer imi olarak hazır dursun.
- Yapay zekâ çökerse: "Soruları tek tek cevapla" yolundan devam edin. Liste aynı çıkar.
- İnternet çökerse: yerel sürüm (`npm run dev`) açık bekletilsin.
- Demo telefon görünümünde (mobil boyut) yapılsın.
- **Demo modu:** `?demo=1` ile açıldığında "bugün" 29 Kasım 2026'ya sabitlenir (`listeOlustur(c, DEMO_TARIHI)`). Böylece kalan günler slaytlardakiyle aynı çıkar (Kaya Dayı: 83 ve 111, esnaf baba: 73). Demo modu dışında her zaman gerçek tarih kullanılır.

---

## 20. Sunum akışı

**Toplam 3 dakika 50 saniye** (230 sn). Kapanış cümlesi kesilmesin diye 4 dakikanın altında, 10 saniye pay bırakıldı.

> ⚠️ Sitede sunum süresi açıkça yazmıyor. Etkinlikte organizatörlere sorun. Süre daha kısaysa ilk kısalacak yer "Nasıl çalışıyor" bölümü (jüri sorarsa cevaplanır), ikincisi demodaki 5. adım (haklar kartı).

| # | Bölüm | Süre | İçerik |
|---|---|---|---|
| 1 | **Açılış + hikâye + problem** | 45 sn | **İlk 10 saniye:** *"Biz Vefa'yız, Fountain of Life temasında yarışıyoruz: gündelik hayatın en zor anlarından birini kolaylaştırıyoruz."* Sonra hikâye: *"Cem'in dayısı Kaya bir sabah aniden vefat etti. Cem'in önünde 15 kurum, 2 kritik son tarih vardı ve mirasçı bile değildi."* Sonra tek cümle problem: yılda ~500 bin vefat, bilgi var ama kişiye özel değil, sıralı değil, haklar kaçırılıyor. |
| 2 | **Doğrulama** | 45 sn | Görüşme rakamları + bir gerçek hikâye + avukat/mali müşavir teyidi |
| 3 | **Demo** | 80 sn | Bölüm 19 |
| 4 | **Nasıl çalışıyor** | 20 sn | "Kararları test edilmiş kurallar veriyor, yapay zekâ dinliyor ve anlatıyor." |
| 5 | **İş modeli** | 30 sn | Kullanıcıya ücretsiz. Belediye cenaze hizmetleri, bankalar, sigorta/BES. Demonun başındaki QR karta geri dönün: *"Kullanıcı bize bu kartla, reklam harcamadan geliyor."* |
| 6 | **Kapanış** | 10 sn | *"Kimse yakınının ardından vergi dairesinde sıra beklemek istemez. Vefa, ailelere yas tutacak zamanı geri veriyor."* |

**Prova kuralı:** Kronometreyle en az 3 kez prova edin. 3:50'yi geçen her provadan sonra bir cümle silin, hız artırmayın.

---

## 21. Jüriden gelebilecek sorular

| Soru | Cevap |
|---|---|
| **"Neden model eğitmediniz?"** | Hukuki kurallar tahmin edilmez, bilinir. Koda yazılan kural %100 doğru olur. Bu alanda küçük bir hata, birinin borç mirasına kalması demek. Yapay zekâyı dili anlamak ve anlatmak için kullanıyoruz. |
| **"Yapay zekâ yanlış bir şey söylerse?"** | Süreleri ve kararları yapay zekâ vermiyor. Yapay zekâ sadece verilen adım bilgisini anlatıyor ve yeni bilgi uydurmaması söyleniyor. Anlatılan hikâyeden çıkardığı bilgileri de kullanıcı onaylıyor. |
| **"Bu hukuki danışmanlık değil mi?"** | Hayır. Bilgilendirme ve süreç yönetimi yapıyoruz. Kişiye özel hukuki karar gereken yerlerde (reddi miras, dava, vergi hesabı) avukata ya da mali müşavire yönlendiriyoruz. |
| **"Tek seferlik kullanım. Sadakat nasıl olacak?"** | Süreç 6–12 ay sürüyor. Kullanıcıyı B2B kanal (QR kart) getiriyor, bu yüzden tekrar kullanıma ihtiyacımız yok. Her yeni vefatta kurum yeni bir aileye kartı veriyor. |
| **"Neden belediye ya da banka bunu kendisi yapmasın?"** | Her kurum sadece kendi parçasını görüyor. Aile ise bütün resme ihtiyaç duyuyor. Vefa kurumlar üstü, tarafsız bir rehber. |
| **"Veri gizliliği?"** | Hiçbir veriyi saklamıyoruz, veritabanımız yok. Anlatılan metin yalnızca cevapları çıkarmak için dil modeline gönderiliyor ve loglanmıyor. Metinde isim istemiyoruz, yazılırsa göndermeden önce maskelemeye çalışıyoruz; isimler onay ekranında soruluyor ve cihazda kalıyor. İsteyen yapay zekâyı hiç kullanmadan soruları tek tek cevaplayabilir. QR karttan gelen kaynak bilgisi sadece kurumu gösteriyor, kişiyi değil. |
| **"Bilgiler değişirse?"** | Bütün kurallar tek bir dosyada. Değişiklik bir satırlık güncelleme ve testler bozulan bir şey olup olmadığını hemen gösteriyor. |
| **"Neden siz?"** | *(Ekibin kendi hikâyesi. Ekipten biri bu süreci yaşadıysa burada anlatılmalı.)* |

---

## 22. Riskler

| Risk | Etki | Önlem |
|---|---|---|
| Hukuki bilgi hatası | Yüksek | Avukat ve mali müşavir teyidi, testler, her adımda "kesin bilgi için ilgili kuruma danışın" notu |
| Yapay zekâ halüsinasyonu | Orta | Yapay zekâ karar vermiyor, sadece verilen bilgiyi anlatıyor; çıkarılan bilgiyi kullanıcı onaylıyor |
| Mirasçı hesabında karmaşık durumlar | Orta | Kapsam dışı durumlarda "noter netleştirecek" uyarısı |
| Duygusal hassasiyet | Orta | Sakin dil ve tasarım, acele ettirmeyen üslup |
| Demo sırasında servis çökmesi | Orta | Yapay zekâsız yol, yerel sürüm, hazır demo verisi |
| Zaman yetmemesi | Orta | Yapay zekâ özellikleri en sonda, 12.00'de kod dondurma |
| Görüşmelerin hassasiyeti | Düşük | Nazik açılış, soru atlama hakkı, anonimlik |

---

## 23. Kapsam dışı

**Kural:** Sunumda gösterilen her şey demoda çalışır. Aşağıdakiler yapılmıyor, bu yüzden **sunumda da bahsedilmiyor.**

- Dilekçe ve yazı üretimi (PDF)
- Kullanıcı hesapları ve ortak aile panosu
- SMS/WhatsApp hatırlatmaları
- Kurum analitiği paneli
- e-Devlet ya da banka entegrasyonları
- Vasiyetname, evlatlık, üvey kardeş, yabancı uyruklu mirasçı gibi karmaşık durumlar (uygulama bunlarda "noter netleştirecek" der)

---

## 24. Doğrulanması gereken bilgiler

Aşağıdaki bilgiler genel bilgiye dayanıyor. **Sunumdan önce bir avukat ve bir mali müşavire teyit ettirilmeli.** Bu teyit aynı zamanda müşteri doğrulaması puanına yazılır.

| # | Bilgi | Kime sorulacak |
|---|---|---|
| 1 | Reddi miras süresi: 3 ay (TMK 606), ne zamandan başladığı | Avukat |
| 2 | Mirasçı payları: eş + altsoy (1/4 – 3/4), eş + anne-baba tarafı (1/2 – 1/2) | Avukat |
| 3 | Vefat etmiş ebeveynin payının kardeşlere, onların yerine de yeğenlere geçmesi | Avukat |
| 4 | Kaya Dayı: anne 1/2, kardeş 1/2; kardeş vefat etmişse yeğen 1/2 | Avukat |
| 5 | Mirasçılık belgesini mirasçı olmayan birinin vekaletle alabilmesi | Avukat / noter |
| 6 | Noterin evde vekalet işlemi yapabilmesi | Noter |
| 7 | Veraset ve intikal vergisi beyannamesi süresi: 4 ay (Türkiye'deki vefatlarda) | Mali müşavir |
| 8 | Bankaların parayı mirasçılara aktarmak için ilişik kesme yazısı istemesi | Mali müşavir / bankacı |
| 9 | Mirasçılar anne ve kardeş olduğunda vergi istisnasının durumu | Mali müşavir |
| 10 | İşçinin vefatında kıdem tazminatının yasal mirasçılara ödenmesi | Avukat |
| 11 | Memurlar için ölüm yardımı ve ikramiye işleyişi | Avukat / İK |
| 12 | Anne-babaya ölüm aylığı bağlanma şartları | SGK / avukat |
| 13 | Dul ve yetim aylığı ile cenaze ödeneğinin başvuru gerektirmesi | SGK |
| 14 | Mirasçıların hisse senedi varlıklarını nereden sorgulayabileceği (aracı kurum / MKK / e-Devlet) | Bankacı / aracı kurum |
| 15 | e-Devlet'teki mirasçı hizmetlerinin güncel adları (Risk Merkezi raporu, banka sorgusu) | e-Devlet'te kontrol |
| 16 | 10 yıl hareketsiz hesapların TMSF'ye devri | Bankacı |

---

## 25. Kontrol listesi

### Cumartesi
- [ ] Proje kuruldu, Vercel'de yayında
- [ ] GitHub reposu açıldı, ekip eklendi
- [ ] Adım kataloğu yazıldı (~24 adım)
- [ ] Mirasçı hesabı + testleri
- [ ] Liste oluşturma + 4 senaryo testi
- [ ] Soru akışı ve liste ekranı
- [ ] QR kart sayfası + `?kaynak=` çalışıyor
- [ ] En az 5 görüşme yapıldı
- [ ] Avukata ulaşıldı

### Pazar
- [ ] "Anlatarak başla" çalışıyor
- [ ] "Bu ne demek?" çalışıyor, mirasçı listesi talimata ekleniyor
- [ ] API'lerde kullanıcı metni loglanmıyor, maskeleme çalışıyor
- [ ] Arayüzdeki gizlilik cümlesi 12.5'teki dürüst cümleyle aynı
- [ ] `?demo=1` ile tarih 29 Kasım'a sabit, sayılar slaytlarla aynı
- [ ] WhatsApp paylaşımı çalışıyor
- [ ] Avukat ve mali müşavir düzeltmeleri işlendi
- [ ] 10+ görüşme, rakamlar sunuma girdi
- [ ] QR kart yazdırıldı ("Örnek Belediye", gerçek kurum adı yok)
- [ ] Demo 3 kez prova edildi
- [ ] Yedek yollar hazır (yapay zekâsız akış, yerel sürüm)
- [ ] 12.00'de kod donduruldu
- [ ] GitHub reposu paylaşıldı, README yazıldı
- [ ] 14.00'te teslim edildi

---

*Vefa · Fountain Hackathon 2026 · Fountain of Life*
