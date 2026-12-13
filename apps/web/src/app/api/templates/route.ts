import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { isManagementRole } from "@/lib/constants";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const templates = await prisma.taskTemplate.findMany({
    orderBy: [{ shift: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ templates });
}

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session || !isManagementRole(session.role)) {
    return NextResponse.json(
      { error: "Chỉ Quản lý mới có quyền tạo mẫu checklist." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    const description = String(body.description || "").trim() || null;
    const category = String(body.category || "Vệ sinh & Máy móc");
    const shift = ["MORNING", "AFTERNOON", "NIGHT"].includes(body.shift)
      ? body.shift
      : "MORNING";
    const priority = ["LOW", "MEDIUM", "HIGH"].includes(body.priority)
      ? body.priority
      : "MEDIUM";
    const defaultDurationMinutes = Math.max(
      10,
      Number(body.defaultDurationMinutes) || 45
    );
    const requirePhoto = body.requirePhoto !== false;

    if (!title) {
      return NextResponse.json(
        { error: "Tên đầu việc mẫu là bắt buộc." },
        { status: 400 }
      );
    }

    const template = await prisma.taskTemplate.create({
      data: {
        title,
        description,
        category,
        shift,
        priority,
        defaultDurationMinutes,
        requirePhoto,
      },
    });

    return NextResponse.json({ template }, { status: 201 });
  } catch (err) {
    console.error("Create template error:", err);
    return NextResponse.json(
      { error: "Không thể tạo mẫu checklist." },
      { status: 500 }
    );
  }
}
