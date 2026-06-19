import { createClient } from "@/lib/supabase/server";
import { MEMO_IMAGE_BUCKET, normalizeMemoImagePath } from "@/lib/memo/storage";

export async function deleteAllUserData(userId: string): Promise<void> {
  const supabase = await createClient();

  const { data: imageMemos, error: memosError } = await supabase
    .from("memos")
    .select("image_path")
    .eq("user_id", userId)
    .eq("type", "image");

  if (memosError) {
    throw new Error(`메모 조회 실패: ${memosError.message}`);
  }

  const storagePaths = (imageMemos ?? [])
    .map((memo) => memo.image_path)
    .filter((path): path is string => Boolean(path))
    .map((path) => normalizeMemoImagePath(path));

  if (storagePaths.length > 0) {
    const { error: storageError } = await supabase.storage
      .from(MEMO_IMAGE_BUCKET)
      .remove(storagePaths);

    if (storageError) {
      throw new Error(`이미지 삭제 실패: ${storageError.message}`);
    }
  }

  const { data: folderFiles, error: listError } = await supabase.storage
    .from(MEMO_IMAGE_BUCKET)
    .list(userId, { limit: 1000 });

  if (listError) {
    throw new Error(`스토리지 조회 실패: ${listError.message}`);
  }

  if (folderFiles && folderFiles.length > 0) {
    const orphanPaths = folderFiles.map((file) => `${userId}/${file.name}`);
    const { error: orphanError } = await supabase.storage
      .from(MEMO_IMAGE_BUCKET)
      .remove(orphanPaths);

    if (orphanError) {
      throw new Error(`스토리지 정리 실패: ${orphanError.message}`);
    }
  }

  const tables = ["tasks", "schedules", "memos", "groups"] as const;

  for (const table of tables) {
    const { error } = await supabase.from(table).delete().eq("user_id", userId);
    if (error) {
      throw new Error(`${table} 삭제 실패: ${error.message}`);
    }
  }
}
