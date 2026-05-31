import type { CharacterCard, Persona } from "./types";

/**
 * 将角色卡 + Persona 组装成完整的 System Prompt
 *
 * 规则：
 * - 每个字段仅在非空时包含
 * - Persona 默认为空——用户未设置时 [User Info] 段整体不出现
 * - post_history_instructions 放在最后
 */
export function buildSystemPrompt(
  card: CharacterCard,
  persona?: Persona,
): string {
  const sections: string[] = [];

  if (card.system_prompt) {
    sections.push(`[System]\n${card.system_prompt}`);
  }

  if (card.description) {
    sections.push(`[Character: ${card.name}]\n${card.description}`);
  }

  if (card.personality) {
    sections.push(`[Personality]\n${card.personality}`);
  }

  if (card.scenario) {
    sections.push(`[Scenario]\n${card.scenario}`);
  }

  if (card.mes_example) {
    sections.push(`[Example Dialogue]\n${card.mes_example}`);
  }

  // Persona：仅在用户主动填写后才注入
  if (persona && (persona.name || persona.description)) {
    const userInfoParts: string[] = [];
    if (persona.name) {
      userInfoParts.push(`User's name is ${persona.name}.`);
    }
    if (persona.description) {
      userInfoParts.push(persona.description);
    }
    sections.push(`[User Info]\n${userInfoParts.join("\n")}`);
  }

  if (card.post_history_instructions) {
    sections.push(
      `[Post-History Instructions]\n${card.post_history_instructions}`,
    );
  }

  return sections.join("\n\n");
}
