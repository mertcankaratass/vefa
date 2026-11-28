// Sahibi: Akif (C: Yapay zekâ + içerik)
// Dil modeli çağrısı tek yerde. /api/cikar ve /api/sor yalnızca llmCagir() kullanır.
//
// Sağlayıcılar (ikisi de OpenAI uyumlu "chat completions" arayüzü, aynı kodla çalışır):
//   groq  (varsayılan): Groq ücretsiz katmanı (VEFA_PROJE.md 12.6). LLM_API_KEY gerekir.
//   yerel             : Kendi bilgisayarımızda Ollama ile çalışan, ince ayar yapılmış model.
//                       Veri hiçbir üçüncü tarafa gitmez. Anahtar gerekmez.
//
// Demo dayanıklılığı: Groq'ta ana model kota (429), sunucu hatası ya da zaman aşımı verirse
// aynı istek yedek modelle bir kez daha denenir. Ücretsiz katmanın sınırları model başına
// ayrı olduğu için ana modelin dakikalık sınırı dolsa bile yedek model cevap verir.
//
// Ortam değişkenleri (.env.local, repoya GİRMEZ):
//   LLM_API_KEY    Groq anahtarı (zorunlu, groq için)
//   LLM_SAGLAYICI  "groq" | "yerel" (isteğe bağlı, varsayılan "groq")
//   LLM_MODEL      Model adını sabitlemek için (isteğe bağlı; verilirse yedek model denenmez)
//   LLM_URL        Yerel sunucunun adresi farklıysa (isteğe bağlı)
//
// ⚠️ Gizlilik: Mesaj içerikleri ve model cevapları ASLA loglanmaz. Hata olursa yalnızca
// hata türü loglanır ("llm: zaman_asimi").

type Saglayici = "groq" | "yerel";

const AYARLAR: Record<Saglayici, { url: string; modeller: string[] }> = {
  groq: {
    url: "https://api.groq.com/openai/v1/chat/completions",
    // ana, yedek, ikinci yedek. Ücretsiz katmanda her modelin dakikalık (8 bin) ve GÜNLÜK (200 bin)
    // token sınırı ayrı; biri dolunca sıradaki cevap verir.
    modeller: ["openai/gpt-oss-120b", "openai/gpt-oss-20b", "qwen/qwen3.8-27b"],
  },
  yerel: { url: "http://localhost:11434/v1/chat/completions", modeller: ["vefa-cikar"] },
};

const VARSAYILAN_ZAMAN_ASIMI_MS = 20_000; // tüm denemeler için toplam süre
const VARSAYILAN_MAKS_TOKEN = 2_000;

export type LlmMesaj = { role: "system" | "user" | "assistant"; content: string };

export type LlmSecenek = {
  /** Cevabın geçerli bir JSON nesnesi olmasını iste. */
  json?: boolean;
  maksToken?: number;
  /** Tüm denemeler için toplam süre (ms). */
  zamanAsimiMs?: number;
  /** Ortam değişkenini ezmek için (ör. /api/sor her zaman groq kullansın). */
  saglayici?: Saglayici;
};

export type LlmHataTuru =
  | "anahtar_yok" // LLM_API_KEY tanımlı değil
  | "zaman_asimi"
  | "kota" // 429: ücretsiz katman sınırı doldu
  | "yetki" // 401/403: anahtar geçersiz
  | "istek" // 400: istek reddedildi
  | "sunucu" // 5xx ya da beklenmeyen cevap
  | "ag" // bağlantı kurulamadı
  | "bos_cevap";

export class LlmHatasi extends Error {
  readonly tur: LlmHataTuru;
  constructor(tur: LlmHataTuru) {
    super(`llm: ${tur}`); // mesajda içerik YOK, sadece tür
    this.name = "LlmHatasi";
    this.tur = tur;
  }
}

function hata(tur: LlmHataTuru): LlmHatasi {
  console.error(`llm: ${tur}`);
  return new LlmHatasi(tur);
}

// Yedek modelle tekrar denemeye değer hatalar. Anahtar/yetki hatası yedekle de düzelmez.
const YEDEKLE_DENE: ReadonlySet<LlmHataTuru> = new Set(["kota", "sunucu", "zaman_asimi", "istek", "bos_cevap", "ag"]);

function saglayiciSec(secenek?: Saglayici): Saglayici {
  if (secenek) return secenek;
  return process.env.LLM_SAGLAYICI === "yerel" ? "yerel" : "groq";
}

async function tekCagri(
  url: string,
  basliklar: Record<string, string>,
  govde: Record<string, unknown>,
  zamanAsimiMs: number,
): Promise<string> {
  const kontrol = new AbortController();
  const zamanlayici = setTimeout(() => kontrol.abort(), zamanAsimiMs);
  try {
    let cevap: Response;
    try {
      cevap = await fetch(url, {
        method: "POST",
        headers: basliklar,
        body: JSON.stringify(govde),
        signal: kontrol.signal,
        cache: "no-store",
      });
    } catch (e) {
      throw hata(e instanceof Error && e.name === "AbortError" ? "zaman_asimi" : "ag");
    }

    if (!cevap.ok) {
      if (cevap.status === 429) throw hata("kota");
      if (cevap.status === 401 || cevap.status === 403) throw hata("yetki");
      if (cevap.status === 400) throw hata("istek");
      throw hata("sunucu");
    }

    let veri: unknown;
    try {
      veri = await cevap.json();
    } catch (e) {
      throw hata(e instanceof Error && e.name === "AbortError" ? "zaman_asimi" : "sunucu");
    }
    const ham = (veri as { choices?: { message?: { content?: unknown } }[] })?.choices?.[0]?.message?.content;
    // Qwen3 gibi "düşünen" modeller düşüncesini <think>...</think> içinde metne katabiliyor;
    // JSON'ı ve ekrandaki cevabı bozmasın diye her durumda temizlenir.
    const icerik = typeof ham === "string" ? ham.replace(/<think>[\s\S]*?<\/think>/g, "").replace(/<\/?think>/g, "").trim() : "";
    if (icerik === "") throw hata("bos_cevap");
    return icerik;
  } finally {
    clearTimeout(zamanlayici);
  }
}

/**
 * Modele mesajları gönderir, cevabın metnini döndürür.
 * Hata durumunda LlmHatasi fırlatır; çağıran taraf { hata } dönüp ekranı soru akışına düşürür.
 */
export async function llmCagir(mesajlar: LlmMesaj[], secenek: LlmSecenek = {}): Promise<string> {
  const saglayici = saglayiciSec(secenek.saglayici);
  const ayar = AYARLAR[saglayici];
  const modeller = process.env.LLM_MODEL ? [process.env.LLM_MODEL] : ayar.modeller;
  const url = (saglayici === "yerel" && process.env.LLM_URL) || ayar.url;

  const basliklar: Record<string, string> = { "Content-Type": "application/json" };
  if (saglayici === "groq") {
    const anahtar = process.env.LLM_API_KEY;
    if (!anahtar) throw hata("anahtar_yok");
    basliklar.Authorization = `Bearer ${anahtar}`;
  }

  const bitis = Date.now() + (secenek.zamanAsimiMs ?? VARSAYILAN_ZAMAN_ASIMI_MS);
  let sonHata: LlmHatasi = new LlmHatasi("sunucu");

  for (const [i, model] of modeller.entries()) {
    const kalan = bitis - Date.now();
    if (kalan < 1_500) break; // yedek denemeye yetecek süre kalmadı
    const govde: Record<string, unknown> = {
      model,
      messages: mesajlar,
      temperature: 0,
      max_tokens: secenek.maksToken ?? VARSAYILAN_MAKS_TOKEN,
    };
    if (secenek.json) govde.response_format = { type: "json_object" };
    // gpt-oss bir "düşünen" model: kısa düşünsün, hızlı cevap versin.
    if (saglayici === "groq" && model.startsWith("openai/gpt-oss")) govde.reasoning_effort = "low";
    // Qwen3: düşünce metni cevaba karışmasın (Groq "reasoning_format"; 28.11.2026'da denendi, temiz çıktı).
    if (saglayici === "groq" && model.startsWith("qwen/")) govde.reasoning_format = "hidden";

    // Ana model süreyi bitirmesin: yedeğe en az birkaç saniye kalsın.
    const buDenemeIcin = i < modeller.length - 1 ? Math.min(kalan, Math.max(kalan - 6_000, kalan * 0.6)) : kalan;
    try {
      return await tekCagri(url, basliklar, govde, buDenemeIcin);
    } catch (e) {
      if (!(e instanceof LlmHatasi)) throw e;
      sonHata = e;
      if (!YEDEKLE_DENE.has(e.tur)) throw e;
    }
  }
  throw sonHata;
}
