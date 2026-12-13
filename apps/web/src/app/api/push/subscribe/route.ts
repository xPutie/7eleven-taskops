import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const endpoint = String(body.endpoint || "");
    const p256dh = String(body.keys?.p256dh || "");
    const auth = String(body.keys?.auth || "");

    if (!endpoint || !p256dh || !auth) {
      return NextResponse.json(
        { error: "Thiếu thông tin Push Subscription." },
        { status: 400 }
      );
    }

    await prisma.pushSubscription.upsert({
      where: { endpoint },
      update: { userId: session.id, p256dh, auth },
      create: { userId: session.id, endpoint, p256dh, auth },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Push subscribe error:", err);
    return NextResponse.json(
      { error: "Không thể đăng ký thông báo đẩy." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  if (body.endpoint) {
    await prisma.pushSubscription
      .deleteMany({
        where: { endpoint: String(body.endpoint), userId: session.id },
      })
      .catch(() => {});
  }

  return NextResponse.json({ ok: true });
}
