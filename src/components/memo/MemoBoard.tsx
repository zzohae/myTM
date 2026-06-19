"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  MEMO_IMAGE_BUCKET,
  buildMemoImageObjectKey,
} from "@/lib/memo/storage";
import { createClient } from "@/lib/supabase/client";
import type { MemoDisplayItem, MemoType } from "@/types/memo.types";

interface MemoBoardProps {
  initialMemos: MemoDisplayItem[];
}

export function MemoBoard({ initialMemos }: MemoBoardProps) {
  const router = useRouter();
  const [memos, setMemos] = useState(initialMemos);
  const [showForm, setShowForm] = useState(false);
  const [memoType, setMemoType] = useState<MemoType>("text");
  const [textContent, setTextContent] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    setMemos(initialMemos);
  }, [initialMemos]);

  const resetForm = useCallback(() => {
    setShowForm(false);
    setMemoType("text");
    setTextContent("");
    setImageFile(null);
  }, []);

  const handleImageChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      if (!file.type.startsWith("image/")) return;
      if (file.size > 2 * 1024 * 1024) {
        alert("2MB 이하 이미지만 저장할 수 있습니다.");
        return;
      }

      setImageFile(file);
    },
    [],
  );

  const handleAdd = useCallback(async () => {
    setSaving(true);
    try {
      if (memoType === "text") {
        const trimmed = textContent.trim();
        if (!trimmed) return;

        const response = await fetch("/api/memos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "text", body: trimmed }),
        });

        if (!response.ok) {
          const payload = (await response.json()) as { error?: string };
          throw new Error(payload.error ?? "저장에 실패했습니다.");
        }
      } else {
        if (!imageFile) return;

        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          throw new Error("로그인이 필요합니다.");
        }

        const objectKey = buildMemoImageObjectKey(user.id, imageFile.name);
        const { error: uploadError } = await supabase.storage
          .from(MEMO_IMAGE_BUCKET)
          .upload(objectKey, imageFile, {
            contentType: imageFile.type,
            upsert: false,
          });

        if (uploadError) {
          throw new Error(`이미지 업로드 실패: ${uploadError.message}`);
        }

        const response = await fetch("/api/memos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "image", image_path: objectKey }),
        });

        if (!response.ok) {
          await supabase.storage.from(MEMO_IMAGE_BUCKET).remove([objectKey]);
          const payload = (await response.json()) as { error?: string };
          throw new Error(payload.error ?? "저장에 실패했습니다.");
        }
      }

      resetForm();
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "저장에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  }, [memoType, textContent, imageFile, resetForm, router]);

  const handleDelete = useCallback(
    async (id: number) => {
      setDeletingId(id);
      try {
        const response = await fetch(`/api/memos/${id}`, { method: "DELETE" });
        if (!response.ok) {
          const payload = (await response.json()) as { error?: string };
          throw new Error(payload.error ?? "삭제에 실패했습니다.");
        }
        router.refresh();
      } catch (error) {
        alert(error instanceof Error ? error.message : "삭제에 실패했습니다.");
      } finally {
        setDeletingId(null);
      }
    },
    [router],
  );

  return (
    <div className="space-y-5">
      {showForm ? (
        <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="flex gap-2">
            {(["text", "image"] as MemoType[]).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => {
                  setMemoType(type);
                  setTextContent("");
                  setImageFile(null);
                }}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                  memoType === type
                    ? "bg-zinc-900 text-white"
                    : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                }`}
              >
                {type === "text" ? "문장" : "사진"}
              </button>
            ))}
          </div>

          {memoType === "text" ? (
            <textarea
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              placeholder="나를 움직이는 문장을 적어 보세요."
              rows={4}
              className="mt-3 w-full resize-none rounded-xl border border-zinc-200 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-400"
            />
          ) : (
            <div className="mt-3">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleImageChange}
                className="file-input"
              />
              {imageFile && (
                <p className="mt-2 text-xs text-zinc-500">{imageFile.name}</p>
              )}
            </div>
          )}

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={resetForm}
              disabled={saving}
              className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-500 hover:text-zinc-800 disabled:opacity-50"
            >
              취소
            </button>
            <button
              type="button"
              onClick={handleAdd}
              disabled={
                saving ||
                (memoType === "text" ? !textContent.trim() : !imageFile)
              }
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
            >
              {saving ? "저장 중…" : "저장"}
            </button>
          </div>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="w-full rounded-2xl border border-dashed border-zinc-300 py-4 text-sm font-medium text-zinc-500 hover:border-zinc-400 hover:text-zinc-700"
        >
          + 새 메모 추가
        </button>
      )}

      {memos.length === 0 ? (
        <p className="py-16 text-center text-sm text-zinc-400">
          아직 저장된 메모가 없습니다.
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:gap-3 lg:grid-cols-4">
          {memos.map((memo) => (
            <li key={memo.id} className="group relative aspect-square">
              <article className="size-full overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
                {memo.type === "image" && memo.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={memo.imageUrl}
                    alt="동기부여 사진"
                    className="size-full object-cover"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center p-4">
                    <p className="line-clamp-6 text-center text-sm leading-relaxed text-zinc-800">
                      {memo.body}
                    </p>
                  </div>
                )}
              </article>
              <button
                type="button"
                onClick={() => handleDelete(memo.id)}
                disabled={deletingId === memo.id}
                className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-black/50 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100 disabled:opacity-100"
                aria-label="메모 삭제"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
