import { NextResponse } from "next/server";
import { createTask } from "@/lib/db/tasks";
import {
  parseRecurrenceFromBody,
  validateRecurrencePayload,
} from "@/lib/tasks/recurrence-input";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      title?: string;
      group_id?: number;
      deadline?: string;
      is_recurring?: boolean;
      recurrence_type?: string;
      recurrence_days?: number[];
      recurrence_date?: number | null;
    };

    if (typeof body.title !== "string" || !body.title.trim()) {
      return NextResponse.json({ error: "title required" }, { status: 400 });
    }
    if (!Number.isFinite(body.group_id)) {
      return NextResponse.json({ error: "group_id required" }, { status: 400 });
    }
    if (typeof body.deadline !== "string" || !body.deadline) {
      return NextResponse.json({ error: "deadline required" }, { status: 400 });
    }

    let recurrence;
    try {
      recurrence = parseRecurrenceFromBody(body, body.deadline);
    } catch {
      return NextResponse.json({ error: "invalid recurrence_type" }, { status: 400 });
    }

    const recurrenceError = validateRecurrencePayload(recurrence);
    if (recurrenceError) {
      return NextResponse.json({ error: recurrenceError }, { status: 400 });
    }

    const task = await createTask({
      title: body.title,
      group_id: body.group_id!,
      deadline: body.deadline,
      recurrence,
    });

    return NextResponse.json({ task });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Create failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
