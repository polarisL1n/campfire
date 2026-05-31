import { NextResponse } from "next/server";
import { getCharacters, getCharactersFromPNG } from "@/lib/characters";

export async function GET() {
  // 优先读 index.json，不存在则运行时解析 PNG
  let characters = getCharacters();
  if (characters.length === 0) {
    characters = await getCharactersFromPNG();
  }

  return NextResponse.json({ characters });
}
