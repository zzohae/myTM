import type { GroupRow, MainCategory } from "@/types/app.types";

const TONE_CLASS: Record<MainCategory, string> = {
  개인: "border-personal",
  학교: "border-school",
  회사: "border-company",
};

interface GroupCardProps {
  category: MainCategory;
  groups: GroupRow[];
}

export function GroupSection({ category, groups }: GroupCardProps) {
  const borderClass = TONE_CLASS[category];

  return (
    <article
      className={`rounded-xl border border-zinc-200 bg-white p-4 shadow-sm ${borderClass} border-l-4`}
    >
      <h2 className="text-lg font-semibold text-zinc-900">{category}</h2>
      <ul className="mt-3 space-y-2">
        {groups.map((group) => (
          <li
            key={group.id}
            className="flex items-center gap-2 text-sm text-zinc-700"
          >
            {group.symbol && (
              <span aria-hidden="true" className="text-base">
                {group.symbol}
              </span>
            )}
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: group.color_code }}
            />
            <span>{group.sub_category}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
