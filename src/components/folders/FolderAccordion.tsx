"use client";

import { FolderListItem } from "@/components/folders/FolderListItem";
import {
  AccordionHandle,
  AccordionSwapBody,
} from "@/components/ui/AccordionSwapBody";
import type { GroupRow } from "@/types/app.types";

interface FolderGroupSection {
  category: string;
  items: GroupRow[];
}

interface FolderAccordionProps {
  grouped: FolderGroupSection[];
  selectedGroup: GroupRow | null;
  selectedGroupId: number | null;
  expanded: boolean;
  onToggle: () => void;
  onSelectGroup: (groupId: number) => void;
}

function FolderGroupList({
  grouped,
  selectedGroupId,
  onSelectGroup,
}: {
  grouped: FolderGroupSection[];
  selectedGroupId: number | null;
  onSelectGroup: (groupId: number) => void;
}) {
  if (grouped.length === 0) {
    return (
      <p className="theme-surface-text-subtle py-4 text-center text-sm">
        등록된 카테고리가 없습니다.
      </p>
    );
  }

  return (
    <div className="max-h-[min(60vh,28rem)] space-y-4 overflow-y-auto pr-1">
      {grouped.map(({ category, items }) => (
        <section key={category}>
          <p className="theme-surface-text-muted mb-2 text-xs font-semibold">{category}</p>
          <ul className="space-y-1">
            {items.map((group) => (
              <li key={group.id}>
                <FolderListItem
                  group={group}
                  isSelected={group.id === selectedGroupId}
                  onSelect={() => onSelectGroup(group.id)}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function FolderAccordion({
  grouped,
  selectedGroup,
  selectedGroupId,
  expanded,
  onToggle,
  onSelectGroup,
}: FolderAccordionProps) {
  const collapsedView = selectedGroup ? (
    <FolderListItem
      group={selectedGroup}
      isSelected
      onSelect={() => onSelectGroup(selectedGroup.id)}
    />
  ) : (
    <p className="theme-surface-text-subtle py-2 text-center text-sm">
      폴더를 선택해 주세요.
    </p>
  );

  const expandedView = (
    <FolderGroupList
      grouped={grouped}
      selectedGroupId={selectedGroupId}
      onSelectGroup={onSelectGroup}
    />
  );

  return (
    <section className="theme-surface rounded-2xl border shadow-sm lg:hidden">
      <div className="px-4 pt-4">
        <AccordionSwapBody
          expanded={expanded}
          collapsed={collapsedView}
          expandedContent={expandedView}
        />
      </div>

      <AccordionHandle
        expanded={expanded}
        onToggle={onToggle}
        labelExpanded="폴더 목록 접기"
        labelCollapsed="폴더 목록 펼치기"
      />
    </section>
  );
}

export function FolderSidebar({
  grouped,
  selectedGroupId,
  onSelectGroup,
}: {
  grouped: FolderGroupSection[];
  selectedGroupId: number | null;
  onSelectGroup: (groupId: number) => void;
}) {
  return (
    <aside className="hidden rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-sm lg:block">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-400">폴더</h2>
      <div className="mt-4">
        {grouped.length === 0 ? (
          <p className="text-sm text-zinc-400">등록된 카테고리가 없습니다.</p>
        ) : (
          <div className="space-y-4">
            {grouped.map(({ category, items }) => (
              <section key={category}>
                <p className="mb-2 text-xs font-semibold text-zinc-500">{category}</p>
                <ul className="space-y-1">
                  {items.map((group) => (
                    <li key={group.id}>
                      <FolderListItem
                        group={group}
                        isSelected={group.id === selectedGroupId}
                        onSelect={() => onSelectGroup(group.id)}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
