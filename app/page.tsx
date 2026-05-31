import { getCharacters, getCharactersFromPNG } from "@/lib/characters";
import { CharacterCardItem } from "@/components/character-card";

export default async function HomePage() {
  // 优先读 index.json，不存在则运行时解析 PNG
  let characters = getCharacters();
  if (characters.length === 0) {
    characters = await getCharactersFromPNG();
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8">
      {/* 头部 */}
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-primary">Campfire 🔥</h1>
        <p className="mt-2 text-muted-foreground">
          选择一个角色，开始对话
        </p>
      </div>

      {/* 角色列表 */}
      {characters.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {characters.map((character) => (
            <CharacterCardItem key={character.id} character={character} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border py-20">
          <p className="text-lg text-muted-foreground">暂无角色</p>
          <p className="text-sm text-muted-foreground/70">
            将 TavernCard V2 格式的 PNG 文件放入{" "}
            <code className="rounded bg-secondary px-1.5 py-0.5 text-xs">
              public/roles/
            </code>{" "}
            目录后重新构建即可。
          </p>
        </div>
      )}
    </main>
  );
}
