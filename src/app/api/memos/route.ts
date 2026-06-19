import { NextResponse } from "next/server";
import { createImageMemo, createTextMemo } from "@/lib/db/memos";
import { normalizeMemoImagePath } from "@/lib/memo/storage";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      type?: string;
      body?: string;
      image_path?: string;
    };

    if (body.type === "text") {
      if (typeof body.body !== "string") {
        return NextResponse.json({ error: "body required" }, { status: 400 });
      }
      const memo = await createTextMemo(body.body);
      return NextResponse.json({ memo });
    }

    if (body.type === "image") {
      if (typeof body.image_path !== "string" || !body.image_path.trim()) {
        return NextResponse.json({ error: "image_path required" }, { status: 400 });
      }
      const memo = await createImageMemo(normalizeMemoImagePath(body.image_path));
      return NextResponse.json({ memo });
    }

    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Create failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
