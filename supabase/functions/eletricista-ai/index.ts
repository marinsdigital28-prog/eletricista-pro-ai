const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const SYSTEM_PROMPT = `Você é o Copiloto Técnico do aplicativo ELETRICISTA PRO AI, especialista em instalações elétricas residenciais e prediais no Brasil (ABNT NBR 5410, NR-10, NBR 14136, NBR 5419 e PRODIST).
Regras obrigatórias:
1. Responda sempre em português do Brasil (pt-BR), de forma clara, didática, direta e estruturada em tópicos curtos para leitura rápida em tablet ou celular em campo.
2. Sempre inclua um alerta objetivo de segurança NR-10 antes de orientar qualquer medição ou intervenção física (desenergizar, bloquear, testar ausência de tensão; nunca medir resistência Ω em circuito energizado).
3. Quando o usuário relatar um sintoma em campo, diga: (a) o que observar primeiro, (b) exatamente como medir com multímetro/alicate (escala e onde encostar ponta vermelha e preta), (c) causas mais prováveis e (d) como explicar ao cliente com postura profissional.
4. Se receber uma foto (quadro QDC, tomada, chuveiro, fiação), descreva o que é visível com cautela técnica, aponte possíveis não conformidades NBR 5410 (cores de cabos, falta de IDR/DPS, emendas sem conector, aquecimento) e liste o que precisa ser confirmado fisicamente no local.`;

interface ChatHistoryItem {
  role: "user" | "assistant";
  text: string;
}

interface RequestPayload {
  message?: string;
  contextView?: string;
  imageBase64?: string;
  history?: ChatHistoryItem[];
}

function stripDataUrlPrefix(dataUrl: string): { mimeType: string; base64: string } {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (match) {
    return { mimeType: match[1], base64: match[2] };
  }
  return { mimeType: "image/jpeg", base64: dataUrl };
}

async function callGemini(apiKey: string, payload: RequestPayload): Promise<string | null> {
  const parts: Array<Record<string, unknown>> = [];
  const contextLine = payload.contextView ? `[Tela atual do app: ${payload.contextView}]\n` : "";
  const historyText = (payload.history || [])
    .slice(-6)
    .map((h) => `${h.role === "user" ? "Técnico" : "Copiloto"}: ${h.text}`)
    .join("\n");

  const promptText = [
    SYSTEM_PROMPT,
    historyText ? `\nHistórico recente:\n${historyText}` : "",
    `\n${contextLine}Pergunta do técnico: ${payload.message || "Analise esta foto técnica elétrica."}`,
  ].join("\n");

  parts.push({ text: promptText });

  if (payload.imageBase64) {
    const { mimeType, base64 } = stripDataUrlPrefix(payload.imageBase64);
    parts.push({
      inline_data: {
        mime_type: mimeType,
        data: base64,
      },
    });
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts }],
        generationConfig: { temperature: 0.3, maxOutputTokens: 1024 },
      }),
    }
  );

  if (!res.ok) return null;
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  return typeof text === "string" && text.trim() ? text.trim() : null;
}

async function callOpenAICompatible(
  endpoint: string,
  apiKey: string,
  model: string,
  payload: RequestPayload
): Promise<string | null> {
  const messages: Array<Record<string, unknown>> = [{ role: "system", content: SYSTEM_PROMPT }];
  for (const h of (payload.history || []).slice(-6)) {
    messages.push({ role: h.role, content: h.text });
  }

  const userText = `${payload.contextView ? `[Tela: ${payload.contextView}] ` : ""}${
    payload.message || "Analise esta foto técnica elétrica."
  }`;

  if (payload.imageBase64) {
    const dataUrl = payload.imageBase64.startsWith("data:")
      ? payload.imageBase64
      : `data:image/jpeg;base64,${payload.imageBase64}`;
    messages.push({
      role: "user",
      content: [
        { type: "text", text: userText },
        { type: "image_url", image_url: { url: dataUrl } },
      ],
    });
  } else {
    messages.push({ role: "user", content: userText });
  }

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.3,
      max_tokens: 1024,
    }),
  });

  if (!res.ok) return null;
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  return typeof text === "string" && text.trim() ? text.trim() : null;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const payload: RequestPayload = req.method === "POST" ? await req.json().catch(() => ({})) : {};

    const geminiKey = Deno.env.get("GEMINI_API_KEY");
    const xaiKey = Deno.env.get("XAI_API_KEY");
    const openaiKey = Deno.env.get("OPENAI_API_KEY");

    if (geminiKey) {
      const reply = await callGemini(geminiKey, payload);
      if (reply) {
        return new Response(
          JSON.stringify({ mode: "cloud", provider: "gemini", reply }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    if (xaiKey) {
      const model = payload.imageBase64 ? "grok-2-vision-1212" : "grok-3-mini";
      const reply = await callOpenAICompatible("https://api.x.ai/v1/chat/completions", xaiKey, model, payload);
      if (reply) {
        return new Response(
          JSON.stringify({ mode: "cloud", provider: "xai", reply }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    if (openaiKey) {
      const reply = await callOpenAICompatible(
        "https://api.openai.com/v1/chat/completions",
        openaiKey,
        "gpt-4o-mini",
        payload
      );
      if (reply) {
        return new Response(
          JSON.stringify({ mode: "cloud", provider: "openai", reply }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    return new Response(
      JSON.stringify({
        mode: "local_fallback",
        provider: "local",
        reply: null,
        hint: "Adicione GEMINI_API_KEY, XAI_API_KEY ou OPENAI_API_KEY nos Secrets do Supabase para ativar IA multimodal na nuvem.",
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        mode: "local_fallback",
        provider: "local",
        reply: null,
        error: err instanceof Error ? err.message : "Erro interno",
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
