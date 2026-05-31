/**
 * 构建时脚本：扫描 public/roles/*.png，解析 tEXt chunk 生成角色索引 JSON
 *
 * 用法：npx tsx scripts/build-character-index.ts
 * 输出：public/roles/index.json
 */
import fs from "fs";
import path from "path";
import { parseCharacterFromPNG } from "../lib/png-parser";

const ROLES_DIR = path.join(process.cwd(), "public", "roles");
const OUTPUT_FILE = path.join(ROLES_DIR, "index.json");

function main() {
  if (!fs.existsSync(ROLES_DIR)) {
    fs.mkdirSync(ROLES_DIR, { recursive: true });
  }

  const pngFiles = fs
    .readdirSync(ROLES_DIR)
    .filter((f) => f.toLowerCase().endsWith(".png"));

  if (pngFiles.length === 0) {
    console.log("No PNG files found in public/roles/, writing empty index.");
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify([], null, 2));
    return;
  }

  const characters = pngFiles.map((filename) => {
    const id = path.basename(filename, path.extname(filename));
    const avatarUrl = `/roles/${filename}`;
    const buffer = fs.readFileSync(path.join(ROLES_DIR, filename));

    try {
      const card = parseCharacterFromPNG(buffer, id, avatarUrl);
      console.log(`✓ Parsed: ${card.name} (${id})`);
      return card;
    } catch (err) {
      console.error(`✗ Failed to parse ${filename}:`, err);
      return null;
    }
  }).filter(Boolean);

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(characters, null, 2));
  console.log(`\nWrote ${characters.length} characters to ${OUTPUT_FILE}`);
}

main();
