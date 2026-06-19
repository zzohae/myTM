import { createClient } from "@/lib/supabase/server";
import { getMemoImagePublicUrl, normalizeMemoImagePath } from "@/lib/memo/storage";
import type { MemoDisplayItem, MemoType } from "@/types/memo.types";
import type { Tables } from "@/types/database.types";

export type MemoRow = Tables<"memos">;

export async function getAllMemos(): Promise<MemoRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("memos")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`memos 조회 실패: ${error.message}`);
  }

  return data ?? [];
}

export function toMemoDisplayItem(row: MemoRow): MemoDisplayItem {
  return {
    id: row.id,
    type: row.type as MemoType,
    body: row.body,
    imageUrl:
      row.type === "image" && row.image_path
        ? getMemoImagePublicUrl(row.image_path)
        : null,
    createdAt: row.created_at ?? new Date().toISOString(),
  };
}

export async function loadMemoDisplayItems(): Promise<MemoDisplayItem[]> {
  const rows = await getAllMemos();
  return rows.map(toMemoDisplayItem);
}

export async function createTextMemo(body: string): Promise<MemoRow> {
  const supabase = await createClient();
  const trimmed = body.trim();
  if (!trimmed) {
    throw new Error("문장 내용이 비어 있습니다.");
  }

  const { data, error } = await supabase
    .from("memos")
    .insert({ type: "text", body: trimmed })
    .select("*")
    .single();

  if (error) {
    throw new Error(`메모 저장 실패: ${error.message}`);
  }

  return data;
}

export async function createImageMemo(imagePath: string): Promise<MemoRow> {
  const supabase = await createClient();
  const normalized = normalizeMemoImagePath(imagePath);
  if (!normalized) {
    throw new Error("이미지 경로가 올바르지 않습니다.");
  }

  const { data, error } = await supabase
    .from("memos")
    .insert({ type: "image", image_path: normalized })
    .select("*")
    .single();

  if (error) {
    throw new Error(`메모 저장 실패: ${error.message}`);
  }

  return data;
}

export async function deleteMemo(id: number): Promise<void> {
  const supabase = await createClient();

  const { data: memo, error: fetchError } = await supabase
    .from("memos")
    .select("*")
    .eq("id", id)
    .single();

  if (fetchError) {
    throw new Error(`메모 조회 실패: ${fetchError.message}`);
  }

  if (memo.type === "image" && memo.image_path) {
    const objectKey = normalizeMemoImagePath(memo.image_path);
    const { error: storageError } = await supabase.storage
      .from("memo-images")
      .remove([objectKey]);

    if (storageError) {
      throw new Error(`이미지 삭제 실패: ${storageError.message}`);
    }
  }

  const { error: deleteError } = await supabase.from("memos").delete().eq("id", id);

  if (deleteError) {
    throw new Error(`메모 삭제 실패: ${deleteError.message}`);
  }
}
