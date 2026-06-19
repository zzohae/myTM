"use client";

import { ColorPickerInput } from "@/components/ui/ColorPickerInput";
import { useCallback, useEffect, useState } from "react";
import { THEME_MAIN_COLOR_PRESETS } from "@/types/theme.types";
import type { GroupRow } from "@/types/app.types";

interface FolderEditModalProps {
  open: boolean;
  group: GroupRow;
  onClose: () => void;
  onSaved: () => void;
}

const modalPanelClassName =
  "w-full max-w-md rounded-2xl bg-white p-5 text-zinc-900 shadow-xl [color-scheme:light]";
const fieldClassName =
  "mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-400";

export function FolderEditModal({
  open,
  group,
  onClose,
  onSaved,
}: FolderEditModalProps) {
  const [name, setName] = useState(group.sub_category);
  const [color, setColor] = useState(group.color_code);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName(group.sub_category);
      setColor(group.color_code);
    }
  }, [open, group]);

  const handleSave = useCallback(async () => {
    const trimmed = name.trim();
    if (!trimmed) return;

    setSaving(true);
    try {
      const response = await fetch(`/api/groups/${group.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sub_category: trimmed,
          color_code: color,
        }),
      });
      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error ?? "폴더 수정에 실패했습니다.");
      }
      onSaved();
      onClose();
    } catch (error) {
      alert(error instanceof Error ? error.message : "폴더 수정에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  }, [name, color, group.id, onClose, onSaved]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
      onClick={onClose}
      role="presentation"
    >
      <div
        className={modalPanelClassName}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="folder-edit-title"
      >
        <h2 id="folder-edit-title" className="text-base font-semibold text-zinc-900">
          폴더 수정
        </h2>
        <p className="mt-1 text-xs text-zinc-500">{group.main_category}</p>

        <div className="mt-4 space-y-3">
          <label className="block">
            <span className="text-xs font-medium text-zinc-500">이름</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={fieldClassName}
            />
          </label>

          <div>
            <span className="text-xs font-medium text-zinc-500">색상</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {THEME_MAIN_COLOR_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setColor(preset)}
                  className={`size-8 rounded-full border-2 ${
                    color === preset ? "border-zinc-900" : "border-transparent"
                  }`}
                  style={{ backgroundColor: preset }}
                  aria-label={`색상 ${preset}`}
                />
              ))}
            </div>
            <label className="mt-3 flex items-center justify-between gap-3">
              <span className="text-sm text-zinc-600">직접 선택</span>
              <ColorPickerInput
                value={color}
                onChange={setColor}
                aria-label="폴더 색상 직접 선택"
              />
            </label>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-500 hover:text-zinc-800 disabled:opacity-50"
          >
            취소
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !name.trim()}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
          >
            {saving ? "저장 중…" : "저장"}
          </button>
        </div>
      </div>
    </div>
  );
}
