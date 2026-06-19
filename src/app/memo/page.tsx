import { MemoBoard } from "@/components/memo/MemoBoard";
import { PageShell } from "@/components/layout/PageShell";
import { loadMemoDisplayItems } from "@/lib/db/memos";

export default async function MemoPage() {
  const memos = await loadMemoDisplayItems();

  return (
    <PageShell maxWidth="5xl">
      <MemoBoard initialMemos={memos} />
    </PageShell>
  );
}
