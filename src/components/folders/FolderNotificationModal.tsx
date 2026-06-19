"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DEFAULT_FOLDER_NOTIFICATION,
  FOLDER_NOTIFY_MODE_OPTIONS,
  type FolderNotificationSettings,
} from "@/types/folder-notification.types";

interface FolderNotificationModalProps {
  open: boolean;
  groupLabel: string;
  settings: FolderNotificationSettings;
  onClose: () => void;
  onSave: (settings: FolderNotificationSettings) => void;
}

const modalPanelClassName =
  "w-full max-w-md rounded-2xl bg-white p-5 text-zinc-900 shadow-xl [color-scheme:light]";
const fieldClassName =
  "mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-400";

export function FolderNotificationModal({
  open,
  groupLabel,
  settings,
  onClose,
  onSave,
}: FolderNotificationModalProps) {
  const [draft, setDraft] = useState(settings);

  useEffect(() => {
    if (open) setDraft(settings);
  }, [open, settings]);

  const handleSave = useCallback(() => {
    onSave({
      ...draft,
      minutesBefore: Math.max(1, Math.min(1440, draft.minutesBefore)),
    });
    onClose();
  }, [draft, onSave, onClose]);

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
        aria-labelledby="folder-notification-title"
      >
        <h2 id="folder-notification-title" className="text-base font-semibold text-zinc-900">
          알림 설정
        </h2>
        <p className="mt-1 text-xs text-zinc-500">{groupLabel}</p>

        <section className="mt-5 space-y-3">
          <p className="text-xs font-medium text-zinc-500">알림 시점</p>
          <div className="flex flex-wrap gap-2">
            {FOLDER_NOTIFY_MODE_OPTIONS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    mode: value,
                  }))
                }
                className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                  draft.mode === value
                    ? "bg-zinc-900 text-white"
                    : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {draft.mode === "before_schedule" && (
            <label className="block">
              <span className="text-xs font-medium text-zinc-500">몇 분 전</span>
              <input
                type="number"
                min={1}
                max={1440}
                value={draft.minutesBefore}
                onChange={(e) => {
                  const next = Number.parseInt(e.target.value, 10);
                  setDraft((prev) => ({
                    ...prev,
                    minutesBefore: Number.isFinite(next)
                      ? next
                      : DEFAULT_FOLDER_NOTIFICATION.minutesBefore,
                  }));
                }}
                className={fieldClassName}
              />
            </label>
          )}
        </section>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-500 hover:text-zinc-800"
          >
            취소
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
          >
            적용
          </button>
        </div>
      </div>
    </div>
  );
}
