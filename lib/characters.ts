import fs from "fs";
import path from "path";
import type { CharacterCard } from "./types";

const ROLES_DIR = path.join(process.cwd(), "public", "roles");
const INDEX_FILE = path.join(ROLES_DIR, "index.json");

/**
 * 读取角色卡索引（构建时生成的 JSON）
 */
export function getCharacters(): CharacterCard[] {
  try {
    const raw = fs.readFileSync(INDEX_FILE, "utf8");
    return JSON.parse(raw) as CharacterCard[];
  } catch {
    return [];
  }
}

/**
 * 根据 ID 获取单个角色卡
 */
export function getCharacterById(id: string): CharacterCard | undefined {
  return getCharacters().find((c) => c.id === id);
}

/**
 * 运行时直接从 PNG 解析角色卡（fallback，当 index.json 不存在时）
 */
export async function getCharactersFromPNG(): Promise<CharacterCard[]> {
  const { parseCharacterFromPNG } = await import("./png-parser");

  if (!fs.existsSync(ROLES_DIR)) return [];

  const pngFiles = fs
    .readdirSync(ROLES_DIR)
    .filter((f) => f.toLowerCase().endsWith(".png"));

  return pngFiles
    .map((filename) => {
      const id = path.basename(filename, path.extname(filename));
      const avatarUrl = `/roles/${filename}`;
      const buffer = fs.readFileSync(path.join(ROLES_DIR, filename));
      try {
        return parseCharacterFromPNG(buffer, id, avatarUrl);
      } catch {
        return null;
      }
    })
    .filter((c): c is CharacterCard => c !== null);
}
