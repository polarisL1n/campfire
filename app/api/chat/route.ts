import { streamText, type UIMessage, convertToModelMessages } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { getCharacterById, getCharactersFromPNG } from "@/lib/characters";
import { buildSystemPrompt } from "@/lib/prompt-builder";
import type { Persona } from "@/lib/types";

// DeepSeek 官方 API（OpenAI 兼容 Chat Completions 协议）
// 注意：@ai-sdk/openai v3 默认走 /v1/responses（OpenAI 新 Responses API），
// DeepSeek 只支持 /v1/chat/completions，必须用 .chat() 显式声明。
const deepseek = createOpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY,
});

export async function POST(req: Request) {
  const body = (await req.json()) as {
    messages?: UIMessage[];
    characterId: string;
    persona?: Persona;
  };
  const { characterId, persona } = body;
  const uiMessages = body.messages ?? [];

  // 读取角色卡
  let card = getCharacterById(characterId);
  if (!card) {
    const all = await getCharactersFromPNG();
    card = all.find((c) => c.id === characterId);
  }
  if (!card) {
    return new Response(JSON.stringify({ error: "角色不存在" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  const systemPrompt = buildSystemPrompt(card, persona);
  const modelMessages = await convertToModelMessages(uiMessages);

  const result = streamText({
    // .chat() 强制走 Chat Completions API（/v1/chat/completions）
    model: deepseek.chat(process.env.MODEL_ID || "deepseek-chat"),
    system: systemPrompt,
    messages: modelMessages,
    onError({ error }) {
      console.error("Stream error:", error);
    },
  });

  return result.toUIMessageStreamResponse();
}
