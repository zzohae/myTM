import { NextResponse } from "next/server";
import { toggleTaskCompletion } from "@/lib/db/tasks";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const taskId = Number(id);

  if (!Number.isFinite(taskId)) {
    return NextResponse.json({ error: "Invalid task id" }, { status: 400 });
  }

  const body = (await request.json()) as { is_completed?: boolean };

  if (typeof body.is_completed !== "boolean") {
    return NextResponse.json({ error: "is_completed required" }, { status: 400 });
  }

  try {
    await toggleTaskCompletion(taskId, body.is_completed);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Update failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
