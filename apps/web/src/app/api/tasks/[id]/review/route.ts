import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { createAndPushNotification } from "@/lib/reminders";
import { isManagementRole } from "@/lib/constants";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser();
  if (!session || !isManagementRole(session.role)) {
    return NextResponse.json(
      { error: "Chỉ Quản lý mới có quyền duyệt báo cáo." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const task = await prisma.task.findUnique({ where: { id } });
  if (!task) {
    return NextResponse.json(
      { error: "Không tìm thấy công việc." },
      { status: 404 }
    );
  }

  try {
    const body = await req.json();
    const decision = body.decision === "APPROVE" ? "APPROVE" : "REJECT";
    const rejectionReason = String(body.rejectionReason || "").trim();

    if (decision === "REJECT" && !rejectionReason) {
      return NextResponse.json(
        { error: "Vui lòng nhập lý do yêu cầu làm lại." },
        { status: 400 }
      );
    }

    const now = new Date();
    const updated = await prisma.task.update({
      where: { id },
      data:
        decision === "APPROVE"
          ? {
              status: "COMPLETED",
              completedAt: now,
              rejectionReason: null,
            }
          : {
              status: "REJECTED",
              rejectionReason,
              redoCount: { increment: 1 },
            },
    });

    if (task.assigneeId) {
      await createAndPushNotification({
        userId: task.assigneeId,
        taskId: id,
        type: decision === "APPROVE" ? "PHOTO_APPROVED" : "PHOTO_REJECTED",
        title:
          decision === "APPROVE"
            ? "Báo cáo đã được duyệt!"
            : "Yêu cầu làm lại công việc",
        message:
          decision === "APPROVE"
            ? `Quản lý đã duyệt đạt công việc "${task.title}".`
            : `Việc "${task.title}" cần làm lại. Lý do: ${rejectionReason}`,
        url: "/my-tasks",
      });
    }

    return NextResponse.json({ task: updated });
  } catch (err) {
    console.error("Review task error:", err);
    return NextResponse.json(
      { error: "Lỗi khi duyệt công việc." },
      { status: 500 }
    );
  }
}
