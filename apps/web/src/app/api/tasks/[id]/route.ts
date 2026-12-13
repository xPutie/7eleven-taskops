import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { isManagementRole } from "@/lib/constants";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const task = await prisma.task.findUnique({ where: { id } });
  if (!task) {
    return NextResponse.json(
      { error: "Không tìm thấy công việc." },
      { status: 404 }
    );
  }

  const body = await req.json();
  const action = body.action as string | undefined;

  if (action === "START") {
    // Staff starts/claims the task
    if (
      !isManagementRole(session.role) &&
      task.assigneeId &&
      task.assigneeId !== session.id
    ) {
      return NextResponse.json(
        { error: "Bạn không được phân công việc này." },
        { status: 403 }
      );
    }

    const updated = await prisma.task.update({
      where: { id },
      data: {
        status: "IN_PROGRESS",
        startedAt: task.startedAt ?? new Date(),
        assigneeId: task.assigneeId ?? session.id,
      },
    });
    return NextResponse.json({ task: updated });
  }

  // Admin/Manager edits task fields
  if (!isManagementRole(session.role)) {
    return NextResponse.json(
      { error: "Chỉ Quản lý mới có quyền chỉnh sửa." },
      { status: 403 }
    );
  }

  const data: Record<string, unknown> = {};
  if (typeof body.title === "string") data.title = body.title.trim();
  if (typeof body.description === "string")
    data.description = body.description.trim();
  if (typeof body.assigneeId === "string" || body.assigneeId === null)
    data.assigneeId = body.assigneeId;
  if (body.deadline) data.deadline = new Date(body.deadline);
  if (body.priority) data.priority = body.priority;

  const updated = await prisma.task.update({
    where: { id },
    data,
  });

  return NextResponse.json({ task: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser();
  if (!session || !isManagementRole(session.role)) {
    return NextResponse.json(
      { error: "Chỉ Quản lý mới có quyền xóa." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  await prisma.task.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
