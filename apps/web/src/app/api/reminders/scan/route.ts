import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { scanAndSendReminders } from "@/lib/reminders";

export async function POST() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await scanAndSendReminders();
  return NextResponse.json(result);
}
