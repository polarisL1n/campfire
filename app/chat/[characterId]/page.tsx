import { getCharacterById, getCharactersFromPNG } from "@/lib/characters";
import { notFound } from "next/navigation";
import { ChatClient } from "./chat-client";

export default async function ChatPage({
  params,
}: {
  params: Promise<{ characterId: string }>;
}) {
  const { characterId } = await params;

  // 读取角色卡
  let card = getCharacterById(characterId);
  if (!card) {
    const all = await getCharactersFromPNG();
    card = all.find((c) => c.id === characterId);
  }
  if (!card) {
    notFound();
  }

  return (
    <ChatClient
      characterId={card.id}
      characterName={card.name}
      avatarUrl={card.avatarUrl}
      firstMessage={card.first_mes}
    />
  );
}
