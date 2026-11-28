// Sahibi: Akif (C: Yapay zekâ + içerik)
// lib/llm.ts: yedek model ve hata türleri. Gerçek ağ çağrısı yok, fetch sahte.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { llmCagir, LlmHatasi } from "../lib/llm";

type Cagri = { model: string };
let cagrilar: Cagri[] = [];

function sahteFetch(cevaplar: (number | string)[]) {
  let i = 0;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init: { body: string }) => {
      cagrilar.push({ model: JSON.parse(init.body).model });
      const c = cevaplar[Math.min(i++, cevaplar.length - 1)];
      if (typeof c === "number") return new Response("{}", { status: c });
      return new Response(JSON.stringify({ choices: [{ message: { content: c } }] }), { status: 200 });
    }),
  );
}

beforeEach(() => {
  cagrilar = [];
  vi.stubEnv("LLM_API_KEY", "test-anahtari");
  vi.stubEnv("LLM_MODEL", "");
  vi.stubEnv("LLM_SAGLAYICI", "");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const mesaj = [{ role: "user" as const, content: "merhaba" }];

describe("llmCagir", () => {
  it("ana model cevap verirse yedeğe gitmez", async () => {
    sahteFetch(["tamam"]);
    expect(await llmCagir(mesaj)).toBe("tamam");
    expect(cagrilar.map((c) => c.model)).toEqual(["openai/gpt-oss-120b"]);
  });

  it("ana model kota (429) verirse yedek modelle tekrar dener", async () => {
    sahteFetch([429, "yedekten"]);
    expect(await llmCagir(mesaj)).toBe("yedekten");
    expect(cagrilar.map((c) => c.model)).toEqual(["openai/gpt-oss-120b", "openai/gpt-oss-20b"]);
  });

  it("sunucu hatasında da yedeğe geçer; hepsi düşerse son hatayı fırlatır", async () => {
    sahteFetch([500, 429, 429]);
    await expect(llmCagir(mesaj)).rejects.toMatchObject({ tur: "kota" });
    expect(cagrilar.map((c) => c.model)).toEqual(["openai/gpt-oss-120b", "openai/gpt-oss-20b", "qwen/qwen3.8-27b"]);
  });

  it("ilk iki model günlük kotaya takılırsa üçüncü model cevap verir", async () => {
    sahteFetch([429, 429, "üçüncüden"]);
    expect(await llmCagir(mesaj)).toBe("üçüncüden");
  });

  it("yetki hatasında yedek denenmez (anahtar yedekle de düzelmez)", async () => {
    sahteFetch([401, "olmamalı"]);
    await expect(llmCagir(mesaj)).rejects.toMatchObject({ tur: "yetki" });
    expect(cagrilar).toHaveLength(1);
  });

  it("anahtar yoksa hiç istek atmadan anahtar_yok fırlatır", async () => {
    vi.stubEnv("LLM_API_KEY", "");
    sahteFetch(["olmamalı"]);
    await expect(llmCagir(mesaj)).rejects.toBeInstanceOf(LlmHatasi);
    expect(cagrilar).toHaveLength(0);
  });

  it("LLM_MODEL verilirse yalnızca o model kullanılır", async () => {
    vi.stubEnv("LLM_MODEL", "qwen/qwen3.8-27b");
    sahteFetch([429, "olmamalı"]);
    await expect(llmCagir(mesaj)).rejects.toMatchObject({ tur: "kota" });
    expect(cagrilar.map((c) => c.model)).toEqual(["qwen/qwen3.8-27b"]);
  });

  it("<think> etiketi cevaptan temizlenir; yalnızca düşünce varsa boş cevap sayılır", async () => {
    sahteFetch(['<think>kullanıcı dayısını anlatıyor...</think>\n{"vefatEden":"dayim"}']);
    expect(await llmCagir(mesaj)).toBe('{"vefatEden":"dayim"}');
    sahteFetch(["<think>sadece düşünce</think>", "<think>yine</think>", "<think>yine</think>"]);
    await expect(llmCagir(mesaj)).rejects.toMatchObject({ tur: "bos_cevap" });
  });

  it("qwen modeline düşünceyi gizleme parametresi gider", async () => {
    vi.stubEnv("LLM_MODEL", "qwen/qwen3.8-27b");
    let govde: Record<string, unknown> = {};
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_u: string, init: { body: string }) => {
        govde = JSON.parse(init.body);
        return new Response(JSON.stringify({ choices: [{ message: { content: "tamam" } }] }), { status: 200 });
      }),
    );
    await llmCagir(mesaj);
    expect(govde.reasoning_format).toBe("hidden");
  });

  it("hata logunda yalnızca tür var, içerik yok", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    sahteFetch([429, 429, 429]);
    await expect(llmCagir([{ role: "user", content: "GİZLİ_METİN" }])).rejects.toBeInstanceOf(LlmHatasi);
    const yazilan = log.mock.calls.flat().join(" ");
    expect(yazilan).toContain("llm: kota");
    expect(yazilan).not.toContain("GİZLİ_METİN");
  });
});
