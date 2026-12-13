import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const feedbacks = await prisma.feedback.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ feedbacks });
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser();
    const body = await req.json();
    const message = String(body.message || "").trim();
    const authorName =
      String(body.authorName || "").trim() || session?.name || "Người review";
    const pageUrl = String(body.pageUrl || "/");
    const category = ["UI/UX", "Tính năng", "Lỗi"].includes(body.category)
      ? body.category
      : "UI/UX";

    if (!message) {
      return NextResponse.json(
        { error: "Vui lòng nhập nội dung góp ý." },
        { status: 400 }
      );
    }

    const feedback = await prisma.feedback.create({
      data: {
        authorName,
        pageUrl,
        category,
        message,
      },
    });

    return NextResponse.json({ feedback }, { status: 201 });
  } catch (err) {
    console.error("Feedback error:", err);
    return NextResponse.json(
      { error: "Không thể lưu góp ý." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const id = String(body.id || "");
    const status = body.status === "RESOLVED" ? "RESOLVED" : "OPEN";

    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    const updated = await prisma.feedback.update({
      where: { id },
      data: { status },
    });
    return NextResponse.json({ feedback: updated });
  } catch {
    return NextResponse.json(
      { error: "Không thể cập nhật trạng thái góp ý." },
      { status: 500 }
    );
  }
}
