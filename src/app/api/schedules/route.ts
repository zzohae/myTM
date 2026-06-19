import { NextResponse } from "next/server";
import { createSchedule } from "@/lib/db/schedules";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      title?: string;
      group_id?: number;
      start_time?: string;
      end_time?: string;
    };

    if (typeof body.title !== "string" || !body.title.trim()) {
      return NextResponse.json({ error: "title required" }, { status: 400 });
    }
    if (!Number.isFinite(body.group_id)) {
      return NextResponse.json({ error: "group_id required" }, { status: 400 });
    }
    if (typeof body.start_time !== "string" || !body.start_time) {
      return NextResponse.json({ error: "start_time required" }, { status: 400 });
    }
    if (typeof body.end_time !== "string" || !body.end_time) {
      return NextResponse.json({ error: "end_time required" }, { status: 400 });
    }

    if (new Date(body.end_time) <= new Date(body.start_time)) {
      return NextResponse.json(
        { error: "end_time must be after start_time" },
        { status: 400 },
      );
    }

    const schedule = await createSchedule({
      title: body.title,
      group_id: body.group_id!,
      start_time: body.start_time,
      end_time: body.end_time,
    });

    return NextResponse.json({ schedule });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Create failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
