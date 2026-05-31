import Image from "next/image";
import Link from "next/link";
import type { CharacterCard } from "@/lib/types";

export function CharacterCardItem({ character }: { character: CharacterCard }) {
  return (
    <Link href={`/chat/${character.id}`} className="group block">
      <div className="flex items-start gap-4 rounded-xl border border-border bg-card p-4 transition-all duration-200 hover:border-primary/40 hover:bg-accent hover:shadow-lg hover:shadow-primary/5">
        {/* 角色头像 */}
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full ring-2 ring-primary/20 transition-all duration-200 group-hover:ring-primary/50 group-hover:shadow-[0_0_12px_rgba(200,150,50,0.15)]">
          <Image
            src={character.avatarUrl}
            alt={character.name}
            fill
            className="object-cover"
            sizes="64px"
          />
        </div>

        {/* 角色信息 */}
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
            {character.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
            {character.description || "暂无描述"}
          </p>
          {character.tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {character.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="inline-block rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
