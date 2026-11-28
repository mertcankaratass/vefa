// Sahibi: Akif (C: Yapay zekâ + içerik)
// Dil modeli çağrısı tek yerde. /api/cikar ve /api/sor yalnızca llmCagir() kullanır.
//
// Sağlayıcılar (ikisi de OpenAI uyumlu "chat completions" arayüzü, aynı kodla çalışır):
//   groq  (varsayılan): Groq ücretsiz katmanı (VEFA_PROJE.md 12.6). LLM_API_KEY gerekir.
//   yerel             : Kendi bilgisayarımızda Ollama ile çalışan, ince ayar yapılmış model.
//                       Veri hiçbir üçüncü tarafa gitmez. Anahtar gerekmez.
//
// Ortam değişkenleri (.env.local, repoya GİRMEZ):
//   LLM_API_KEY    Groq anahtarı (zorunlu, groq için)
//   LLM_SAGLAYICI  "groq" | "yerel" (isteğe bağlı, varsayılan "groq")
//   LLM_MODEL      Model adını değiştirmek için (isteğe bağlı)
//   LLM_URL        Yerel sunucunun adresi farklıysa (isteğe bağlı)
//
// ⚠️ Gizlilik: Mesaj içerikleri ve model cevapları ASLA loglanmaz. Hata olursa yalnızca
// hata türü loglanır ("llm: zaman_asimi").

type Saglayici = "groq" | "yerel";

const AYARLAR: Record<Saglayici, { url: string; model: string }> = {
  groq: { url: "https://api.groq.com/openai/v1/chat/completions", model: "openai/gpt-oss-120b" },
  yerel: { url: "http://localhost:11434/v1/chat/completions", model: "vefa-cikar" },
};

const VARSAYILAN_ZAMAN_ASIMI_MS = 20_000;
const VARSAYILAN_MAKS_TOKEN = 2_000;

export type LlmMesaj = { role: "system" | "user" | "assistant"; content: string };

export type LlmSecenek = {
  /** Cevabın geçerli bir JSON nesnesi olmasını iste. */
  json?: boolean;
  maksToken?: number;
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

function saglayiciSec(secenek?: Saglayici): Saglayici {
  if (secenek) return secenek;
  return process.env.LLM_SAGLAYICI === "yerel" ? "yerel" : "groq";
}

/**
 * Modele mesajları gönderir, cevabın metnini döndürür.
 * Hata durumunda LlmHatasi fırlatır; çağıran taraf { hata } dönüp ekranı soru akışına düşürür.
 */
export async function llmCagir(mesajlar: LlmMesaj[], secenek: LlmSecenek = {}): Promise<string> {
  const saglayici = saglayiciSec(secenek.saglayici);
  const ayar = AYARLAR[saglayici];
  const model = process.env.LLM_MODEL || ayar.model;
  const url = (saglayici === "yerel" && process.env.LLM_URL) || ayar.url;

  const basliklar: Record<string, string> = { "Content-Type": "application/json" };
  if (saglayici === "groq") {
    const anahtar = process.env.LLM_API_KEY;
    if (!anahtar) throw hata("anahtar_yok");
    basliklar.Authorization = `Bearer ${anahtar}`;
  }

  const govde: Record<string, unknown> = {
    model,
    messages: mesajlar,
    temperature: 0,
    max_tokens: secenek.maksToken ?? VARSAYILAN_MAKS_TOKEN,
  };
  if (secenek.json) govde.response_format = { type: "json_object" };
  // gpt-oss bir "düşünen" model: kısa düşünsün, hızlı cevap versin.
  if (saglayici === "groq" && model.startsWith("openai/gpt-oss")) govde.reasoning_effort = "low";

  const kontrol = new AbortController();
  const zamanlayici = setTimeout(() => kontrol.abort(), secenek.zamanAsimiMs ?? VARSAYILAN_ZAMAN_ASIMI_MS);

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
    clearTimeout(zamanlayici);
    throw hata(e instanceof Error && e.name === "AbortError" ? "zaman_asimi" : "ag");
  }

  try {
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
      if (e instanceof Error && e.name === "AbortError") throw hata("zaman_asimi");
      throw hata("sunucu");
    }

    const icerik = (veri as { choices?: { message?: { content?: unknown } }[] })?.choices?.[0]?.message
      ?.content;
    if (typeof icerik !== "string" || icerik.trim() === "") throw hata("bos_cevap");
    return icerik;
  } finally {
    clearTimeout(zamanlayici);
  }
}
