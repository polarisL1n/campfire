import type { CharacterCard } from "./types";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const extract = require("png-chunks-extract");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const PNGtext = require("png-chunk-text");

interface PNGChunk {
  name: string;
  data: Uint8Array;
}

interface PNGTextChunk {
  keyword: string;
  text: string;
}

/**
 * 从 PNG Buffer 中解析 TavernCard V2 角色卡元数据
 * PNG 文件的 tEXt chunk 中嵌入了 Base64 编码的 JSON
 */
export function parseCharacterFromPNG(
  buffer: Buffer | Uint8Array,
  id: string,
  avatarUrl: string,
): CharacterCard {
  const chunks: PNGChunk[] = extract(new Uint8Array(buffer));
  const textChunks: PNGTextChunk[] = chunks
    .filter((c) => c.name === "tEXt")
    .map((c) => PNGtext.decode(c.data));

  // 优先 V3 (ccv3)，其次 V2 (chara)
  const ccv3 = textChunks.find(
    (c) => c.keyword.toLowerCase() === "ccv3",
  );
  const chara = textChunks.find(
    (c) => c.keyword.toLowerCase() === "chara",
  );
  const target = ccv3 || chara;

  if (!target) {
    throw new Error(`Not a valid character card PNG: ${id}`);
  }

  const json = JSON.parse(Buffer.from(target.text, "base64").toString("utf8"));
  const data = json.data || json; // V2 数据在 .data 下，V1 在顶层

  return {
    id,
    name: data.name || id,
    description: data.description || "",
    personality: data.personality || "",
    scenario: data.scenario || "",
    first_mes: data.first_mes || "",
    mes_example: data.mes_example || "",
    system_prompt: data.system_prompt || "",
    post_history_instructions: data.post_history_instructions || "",
    alternate_greetings: data.alternate_greetings || [],
    tags: data.tags || [],
    creator: data.creator || "",
    creator_notes: data.creator_notes || "",
    avatarUrl,
  };
}
