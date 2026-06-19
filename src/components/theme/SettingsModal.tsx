"use client";

import { ResetIcon } from "@/components/icons/ResetIcon";
import { AccountSettingsPanel } from "@/components/settings/AccountSettingsPanel";
import { ColorPickerInput } from "@/components/ui/ColorPickerInput";
import { useCallback, useEffect, useState } from "react";
import { DEFAULT_THEME } from "@/lib/theme/defaults";
import { normalizeThemeSettings } from "@/lib/theme/apply";
import {
  fromTimeInputValue,
  loadNotificationTimes,
  saveNotificationTimes,
  toTimeInputValue,
} from "@/lib/notifications/times-storage";
import {
  DEFAULT_NOTIFICATION_TIMES,
  type NotificationTimes,
} from "@/types/notification-times.types";
import {
  SCREEN_MODE_OPTIONS,
  THEME_MAIN_COLOR_PRESETS,
  type ThemeSettings,
} from "@/types/theme.types";

type SettingsTab = "notifications" | "theme" | "account";

const SETTINGS_TABS: { id: SettingsTab; label: string }[] = [
  { id: "notifications", label: "알림" },
  { id: "theme", label: "테마" },
  { id: "account", label: "계정" },
];

interface SettingsModalProps {
  open: boolean;
  theme: ThemeSettings;
  onClose: () => void;
  onSave: (settings: ThemeSettings) => void;
}

export function SettingsModal({
  open,
  theme,
  onClose,
  onSave,
}: SettingsModalProps) {
  const [tab, setTab] = useState<SettingsTab>("notifications");
  const [draft, setDraft] = useState(theme);
  const [draftTimes, setDraftTimes] = useState<NotificationTimes>(
    DEFAULT_NOTIFICATION_TIMES,
  );

  useEffect(() => {
    if (!open) return;
    setTab("notifications");
    setDraft(theme);
    setDraftTimes(loadNotificationTimes());
  }, [open, theme]);

  const handleImageChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      if (!file.type.startsWith("image/")) return;
      if (file.size > 3 * 1024 * 1024) {
        alert("3MB 이하 이미지만 설정할 수 있습니다.");
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        setDraft((prev) => ({
          ...prev,
          backgroundMode: "image",
          backgroundImage:
            typeof reader.result === "string" ? reader.result : null,
        }));
      };
      reader.readAsDataURL(file);
    },
    [],
  );

  const handleSave = useCallback(() => {
    onSave(normalizeThemeSettings(draft));
    saveNotificationTimes(draftTimes);
    onClose();
  }, [draft, draftTimes, onSave, onClose]);

  const handleReset = useCallback(() => {
    if (tab === "theme") {
      setDraft(DEFAULT_THEME);
      return;
    }
    if (tab === "notifications") {
      setDraftTimes(DEFAULT_NOTIFICATION_TIMES);
    }
  }, [tab]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="scrollbar-hidden-sm max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
      >
        <h2 id="settings-modal-title" className="text-base font-semibold text-zinc-900">
          설정
        </h2>

        <div
          className="mt-4 flex gap-1 overflow-x-auto rounded-lg bg-zinc-100 p-1"
          role="tablist"
          aria-label="설정 탭"
        >
          {SETTINGS_TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`min-w-0 flex-1 shrink-0 rounded-md px-2 py-2 text-center text-sm font-medium whitespace-nowrap ${
                tab === item.id
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-700"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === "notifications" ? (
          <section className="mt-5 space-y-3" role="tabpanel" aria-label="알림 시간 설정">
            <label className="flex items-center justify-between gap-3">
              <span className="text-sm text-zinc-600">하루의 시작</span>
              <input
                type="time"
                value={toTimeInputValue(draftTimes.dayStartHour, draftTimes.dayStartMinute)}
                onChange={(e) => {
                  const { hour, minute } = fromTimeInputValue(e.target.value);
                  setDraftTimes((prev) => ({
                    ...prev,
                    dayStartHour: hour,
                    dayStartMinute: minute,
                  }));
                }}
                className="rounded-lg border border-zinc-200 px-2 py-1.5 text-sm text-zinc-900"
              />
            </label>
            <label className="flex items-center justify-between gap-3">
              <span className="text-sm text-zinc-600">자기 전</span>
              <input
                type="time"
                value={toTimeInputValue(
                  draftTimes.beforeSleepHour,
                  draftTimes.beforeSleepMinute,
                )}
                onChange={(e) => {
                  const { hour, minute } = fromTimeInputValue(e.target.value);
                  setDraftTimes((prev) => ({
                    ...prev,
                    beforeSleepHour: hour,
                    beforeSleepMinute: minute,
                  }));
                }}
                className="rounded-lg border border-zinc-200 px-2 py-1.5 text-sm text-zinc-900"
              />
            </label>
          </section>
        ) : tab === "theme" ? (
          <>
            <section className="mt-5 space-y-3" role="tabpanel" aria-label="테마 설정">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                화면 모드
              </h3>
              <p className="text-xs text-zinc-500">
                달력·일정 카드 안쪽 배경과 글자 색에 적용됩니다.
              </p>
              <div className="flex flex-wrap gap-2">
                {SCREEN_MODE_OPTIONS.map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, screenMode: value }))}
                    className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                      draft.screenMode === value
                        ? "bg-zinc-900 text-white"
                        : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </section>

            <section className="mt-6 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                배경
              </h3>
              <p className="text-xs text-zinc-500">
                색상과 이미지 중 하나만 적용됩니다.
              </p>

              <div className="flex gap-2">
                {(["color", "image"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        backgroundMode: mode,
                        ...(mode === "color" ? { backgroundImage: null } : {}),
                      }))
                    }
                    className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                      draft.backgroundMode === mode
                        ? "bg-zinc-900 text-white"
                        : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                    }`}
                  >
                    {mode === "color" ? "색상" : "이미지"}
                  </button>
                ))}
              </div>

              {draft.backgroundMode === "color" ? (
                <label className="flex items-center justify-between gap-3">
                  <span className="text-sm text-zinc-600">배경 색상</span>
                  <ColorPickerInput
                    value={draft.backgroundColor}
                    onChange={(backgroundColor) =>
                      setDraft((prev) =>
                        normalizeThemeSettings({
                          ...prev,
                          backgroundMode: "color",
                          backgroundColor,
                          backgroundImage: null,
                        }),
                      )
                    }
                    aria-label="배경 색상 선택"
                  />
                </label>
              ) : (
                <div>
                  <span className="text-sm text-zinc-600">배경 이미지</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="file-input mt-2"
                  />
                  {draft.backgroundImage ? (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) =>
                          normalizeThemeSettings({
                            ...prev,
                            backgroundMode: "color",
                            backgroundImage: null,
                          }),
                        )
                      }
                      className="mt-2 text-xs font-medium text-zinc-500 hover:text-zinc-800"
                    >
                      선택한 이미지 제거
                    </button>
                  ) : (
                    <p className="mt-2 text-xs text-zinc-400">
                      이미지를 선택하면 배경 색상은 적용되지 않습니다.
                    </p>
                  )}
                </div>
              )}
            </section>

            <section className="mt-6 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                메인 색상
              </h3>
              <p className="text-xs text-zinc-500">
                달력 선택일, 강조 UI 등에 사용됩니다.
              </p>
              <div className="flex flex-wrap gap-2">
                {THEME_MAIN_COLOR_PRESETS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, mainColor: color }))}
                    className={`size-8 rounded-full border-2 ${
                      draft.mainColor === color ? "border-zinc-900" : "border-transparent"
                    }`}
                    style={{ backgroundColor: color }}
                    aria-label={`메인 색상 ${color}`}
                  />
                ))}
              </div>
              <label className="flex items-center justify-between gap-3">
                <span className="text-sm text-zinc-600">직접 선택</span>
                <ColorPickerInput
                  value={draft.mainColor}
                  onChange={(mainColor) => setDraft((prev) => ({ ...prev, mainColor }))}
                  aria-label="메인 색상 직접 선택"
                />
              </label>
            </section>
          </>
        ) : (
          <AccountSettingsPanel />
        )}

        <div className="mt-6 flex justify-between gap-2">
          {tab === "account" ? (
            <div className="ms-auto">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-500 hover:text-zinc-800"
              >
                닫기
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={handleReset}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-zinc-500 hover:text-zinc-800"
              >
                <ResetIcon className="size-4" />
                초기화
              </button>
              <div className="flex gap-2">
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
                  className="theme-accent-bg rounded-lg px-4 py-2 text-sm font-medium"
                >
                  적용
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
