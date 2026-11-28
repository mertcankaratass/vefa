# Ölçüm sonucu: "Anlatarak başla"

Tarih: 2026-11-28 15:20 · Model: openai/gpt-oss-120b (yedek gpt-oss-20b) · Hikâye: 20

| Ölçüt | Sonuç |
|---|---|
| **Mirasçılar doğru** (kişi + pay) | **20/20 (%100)** |
| Alan doğruluğu | 145/148 (%98) |
| Ortalama süre | 1835 ms |

## Alan bazında

| Alan | Doğru |
|---|---|
| es | 19/20 (%95) |
| anne | 6/6 (%100) |
| baba | 6/6 (%100) |
| calismaDurumu | 17/18 (%94) |
| vefatSekli | 6/6 (%100) |
| evdeKalanVar | 8/9 (%89) |
| gelemeyenMirasci | 6/6 (%100) |
| vefatTarihi | 10/10 (%100) |
| takipEden | 20/20 (%100) |
| kardesler | 6/6 (%100) |
| cocuklar | 19/19 (%100) |
| ev | 9/9 (%100) |
| arac | 3/3 (%100) |
| hisse | 1/1 (%100) |
| borc | 7/7 (%100) |
| bes | 2/2 (%100) |

## Hikâye bazında

| Hikâye | Kaynak | Alan | Mirasçılar |
|---|---|---|---|
| 01 Kaya Dayı (demo) | sentetik | 14/15 | ✓ |
| 02 Emekli baba | sentetik | 8/8 | ✓ |
| 03 Esnaf baba (borç) | sentetik | 7/7 | ✓ |
| 04 Uzaktaki kardeş | sentetik | 8/8 | ✓ |
| 05 Eş, trafik kazası | sentetik | 10/10 | ✓ |
| 06 Bekâr abla, memur | sentetik | 9/9 | ✓ |
| 07 Amca, baba tarafı | sentetik | 12/12 | ✓ |
| 08 Torun, dede | sentetik | 6/7 | ✓ |
| 09 Teyze, yeğen mirasçı | sentetik | 6/6 | ✓ |
| 10 Gelin, kayınpeder | sentetik | 4/4 | ✓ |
| 11 Türkçe karaktersiz, özensiz | sentetik | 7/7 | ✓ |
| 12 İsim ve TC no içeren | sentetik | 6/6 | ✓ |
| 13 Kardeş, iş kazası, eşi ve çocukları var | sentetik | 5/5 | ✓ |
| 14 Anne, baba önceden vefat | sentetik | 5/6 | ✓ |
| 15 Kardeş, vefat etmiş ablanın kızları (halefiyet) | sentetik | 7/7 | ✓ |
| 16 Tek cümle (tahmin etmemeli) | sentetik | 6/6 | ✓ |
| 17 Geçmişte yurt dışı (tuzak) | sentetik | 5/5 | ✓ |
| 18 Hala, eniştesi hayatta | sentetik | 8/8 | ✓ |
| 19 Anneanne, annem önceden vefat (torun mirasçı) | sentetik | 3/3 | ✓ |
| 20 Uzun ve dağınık anlatım | sentetik | 9/9 | ✓ |

## Hatalar

| Hikâye | Alan | Beklenen | Gelen |
|---|---|---|---|
| 01 Kaya Dayı (demo) | es | `"eksik"` | `{"var":false,"hayatta":false}` |
| 08 Torun, dede | evdeKalanVar | `true` | `"eksik"` |
| 14 Anne, baba önceden vefat | calismaDurumu | `"calismiyor"` | `"eksik"` |

## Ek: PR incelemesinden gelen kenar durumlar (2026-11-28 15:45, ayrı çalıştırma)

Ekip incelemesinde bulunan üç cümle 21-23 olarak sete eklendi ve kurallar düzeltildikten sonra çalıştırıldı:

| Hikâye | Alan | Mirasçılar |
|---|---|---|
| 17 Geçmişte yurt dışı (tuzak) | 5/5 | ✓ |
| 21 'Annem tek kardeşini kaybetti' (annem hayatta) | 6/6 | ✓ |
| 22 'Üç kardeştik, ablam vefat etti' | 2/2 | ✓ |
| 23 'Benim tek çocuğum' (kullanıcının çocuğu) | 3/3 | ✓ |

23 hikâyenin tamamı tek seferde yeniden çalıştırılamadı: Groq ücretsiz katmanında ana modelin
günlük token sınırı (200 bin) aynı gün yapılan ölçümlerle doldu.

Not: Yapay zekânın çıkardığı her bilgi, liste oluşmadan önce onay ekranında kullanıcıya gösterilir ve düzeltilebilir.
