import { NextResponse } from "next/server";
import { deleteMemo } from "@/lib/db/memos";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const memoId = Number(id);

  if (!Number.isFinite(memoId)) {
    return NextResponse.json({ error: "Invalid memo id" }, { status: 400 });
  }

  try {
    await deleteMemo(memoId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Delete failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
