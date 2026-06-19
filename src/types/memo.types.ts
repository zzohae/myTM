export type MemoType = "text" | "image";

export interface MemoDisplayItem {
  id: number;
  type: MemoType;
  body: string | null;
  imageUrl: string | null;
  createdAt: string;
}
