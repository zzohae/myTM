export const MEMO_IMAGE_BUCKET = "memo-images";

/** DB에 bucket prefix 포함/미포함 모두 허용 */
export function normalizeMemoImagePath(imagePath: string): string {
  const trimmed = imagePath.trim();
  const prefix = `${MEMO_IMAGE_BUCKET}/`;
  return trimmed.startsWith(prefix) ? trimmed.slice(prefix.length) : trimmed;
}

export function getMemoImagePublicUrl(imagePath: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL is not set");
  }

  const objectKey = normalizeMemoImagePath(imagePath);
  return `${base}/storage/v1/object/public/${MEMO_IMAGE_BUCKET}/${objectKey}`;
}

export function buildMemoImageObjectKey(userId: string, fileName: string): string {
  const ext = fileName.includes(".") ? fileName.split(".").pop() : "jpg";
  return `${userId}/${crypto.randomUUID()}.${ext?.toLowerCase() ?? "jpg"}`;
}
