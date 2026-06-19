"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FolderEditModal } from "@/components/folders/FolderEditModal";
import { MoreHorizontalIcon } from "@/components/icons/MoreHorizontalIcon";
import type { GroupRow } from "@/types/app.types";

const MENU_WIDTH_PX = 112;
const MENU_ESTIMATED_HEIGHT_PX = 132;

interface FolderActionsMenuProps {
  group: GroupRow;
  isSelected: boolean;
  onSelect: () => void;
}

export function FolderListItem({ group, isSelected, onSelect }: FolderActionsMenuProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState<{ top: number; left: number } | null>(
    null,
  );
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const updateMenuPosition = useCallback(() => {
    const rect = menuButtonRef.current?.getBoundingClientRect();
    if (!rect) return;

    let left = rect.right - MENU_WIDTH_PX;
    left = Math.max(8, Math.min(left, window.innerWidth - MENU_WIDTH_PX - 8));

    let top = rect.bottom + 4;
    if (top + MENU_ESTIMATED_HEIGHT_PX > window.innerHeight - 8) {
      top = Math.max(8, rect.top - MENU_ESTIMATED_HEIGHT_PX - 4);
    }

    setMenuPosition({ top, left });
  }, []);

  useLayoutEffect(() => {
    if (!menuOpen) return;
    updateMenuPosition();
  }, [menuOpen, updateMenuPosition]);

  useEffect(() => {
    if (!menuOpen) return;

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (menuRef.current?.contains(target) || menuButtonRef.current?.contains(target)) {
        return;
      }
      setMenuOpen(false);
    }

    function handleReposition() {
      updateMenuPosition();
    }

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [menuOpen, updateMenuPosition]);

  const refresh = useCallback(() => {
    router.refresh();
  }, [router]);

  const handleArchive = useCallback(async () => {
    setMenuOpen(false);
    if (
      !window.confirm(
        "이 폴더를 종료할까요?\n종료된 폴더는 할 일/일정 추가 시 선택할 수 없습니다.",
      )
    ) {
      return;
    }

    try {
      const response = await fetch(`/api/groups/${group.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "archive" }),
      });
      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error ?? "폴더 종료에 실패했습니다.");
      }
      refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "폴더 종료에 실패했습니다.");
    }
  }, [group.id, refresh]);

  const handleDelete = useCallback(async () => {
    setMenuOpen(false);
    if (
      !window.confirm(
        "이 폴더를 삭제할까요?\n연결된 일정과 할 일도 함께 삭제되며 되돌릴 수 없습니다.",
      )
    ) {
      return;
    }

    try {
      const response = await fetch(`/api/groups/${group.id}`, { method: "DELETE" });
      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error ?? "폴더 삭제에 실패했습니다.");
      }
      router.push("/folders");
      refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "폴더 삭제에 실패했습니다.");
    }
  }, [group.id, refresh, router]);

  return (
    <>
      <div className="flex items-center gap-0.5">
        <button
          type="button"
          onClick={onSelect}
          className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-2 text-left text-sm transition-colors ${
            isSelected
              ? "bg-zinc-100 font-medium text-zinc-900"
              : "text-zinc-600 hover:bg-zinc-50"
          } ${!group.is_active ? "opacity-60" : ""}`}
        >
          <span
            className="size-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: group.color_code }}
            aria-hidden="true"
          />
          {group.symbol && <span aria-hidden="true">{group.symbol}</span>}
          <span className="truncate">
            {group.sub_category}
            {!group.is_active && (
              <span className="ml-1 text-[10px] font-normal text-zinc-400">종료</span>
            )}
          </span>
        </button>

        <div className="relative shrink-0">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => {
              if (menuOpen) {
                setMenuOpen(false);
                return;
              }
              updateMenuPosition();
              setMenuOpen(true);
            }}
            className="flex size-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
            aria-label={`${group.sub_category} 메뉴`}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
          >
            <MoreHorizontalIcon className="size-5" />
          </button>

          {menuOpen &&
            menuPosition &&
            createPortal(
              <div
                ref={menuRef}
                role="menu"
                className="fixed z-50 min-w-[7rem] overflow-hidden rounded-lg border border-zinc-200 bg-white py-1 shadow-lg"
                style={{
                  top: menuPosition.top,
                  left: menuPosition.left,
                  width: MENU_WIDTH_PX,
                }}
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    setEditOpen(true);
                  }}
                  className="block w-full px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-50"
                >
                  수정
                </button>
                {group.is_active && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleArchive}
                    className="block w-full px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-50"
                  >
                    종료
                  </button>
                )}
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleDelete}
                  className="block w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                >
                  삭제
                </button>
              </div>,
              document.body,
            )}
        </div>
      </div>

      <FolderEditModal
        open={editOpen}
        group={group}
        onClose={() => setEditOpen(false)}
        onSaved={refresh}
      />
    </>
  );
}
