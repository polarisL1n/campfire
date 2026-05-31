/** TavernCard V2 角色卡数据结构 */
export interface CharacterCard {
  id: string;
  name: string;
  description: string;
  personality: string;
  scenario: string;
  first_mes: string;
  mes_example: string;
  system_prompt: string;
  post_history_instructions: string;
  alternate_greetings: string[];
  tags: string[];
  creator: string;
  creator_notes: string;
  avatarUrl: string;
}

/** localStorage 中存储的对话 */
export interface ChatSession {
  id: string;
  characterId: string;
  title: string;
  messages: UIMessageData[];
  createdAt: number;
  updatedAt: number;
}

/** 简化的消息数据（用于 localStorage 序列化） */
export interface UIMessageData {
  id: string;
  role: "user" | "assistant" | "system";
  parts: UIMessagePart[];
}

export type UIMessagePart =
  | { type: "text"; text: string }
  | { type: "reasoning"; text: string };

/** 用户 Persona */
export interface Persona {
  name: string;
  description: string;
}
