import { NextResponse } from "next/server";
import { findOrCreateGroup, getActiveGroups, getAllGroups } from "@/lib/db/groups";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get("activeOnly") === "1";
    const groups = activeOnly ? await getActiveGroups() : await getAllGroups();
    return NextResponse.json({ groups });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Fetch failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      main_category?: string;
      sub_category?: string;
    };

    if (typeof body.main_category !== "string" || !body.main_category.trim()) {
      return NextResponse.json({ error: "main_category required" }, { status: 400 });
    }
    if (typeof body.sub_category !== "string" || !body.sub_category.trim()) {
      return NextResponse.json({ error: "sub_category required" }, { status: 400 });
    }

    const group = await findOrCreateGroup(body.main_category, body.sub_category);
    return NextResponse.json({ group });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Create failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
