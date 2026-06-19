import { NextResponse } from "next/server";
import {
  archiveGroup,
  deleteGroupWithContents,
  updateGroup,
} from "@/lib/db/groups";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const groupId = Number(id);
    if (!Number.isFinite(groupId)) {
      return NextResponse.json({ error: "invalid id" }, { status: 400 });
    }

    const body = (await request.json()) as {
      action?: "archive";
      sub_category?: string;
      color_code?: string;
    };

    if (body.action === "archive") {
      const group = await archiveGroup(groupId);
      return NextResponse.json({ group });
    }

    if (typeof body.sub_category !== "string" || typeof body.color_code !== "string") {
      return NextResponse.json(
        { error: "sub_category and color_code required" },
        { status: 400 },
      );
    }

    const group = await updateGroup(groupId, {
      sub_category: body.sub_category,
      color_code: body.color_code,
    });
    return NextResponse.json({ group });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Update failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const groupId = Number(id);
    if (!Number.isFinite(groupId)) {
      return NextResponse.json({ error: "invalid id" }, { status: 400 });
    }

    await deleteGroupWithContents(groupId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Delete failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
