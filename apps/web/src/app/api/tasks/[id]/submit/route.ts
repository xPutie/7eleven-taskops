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

  if (
    !isManagementRole(session.role) &&
    task.assigneeId &&
    task.assigneeId !== session.id
  ) {
    return NextResponse.json(
      { error: "Bạn không được phân công công việc này." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const imageUrl = String(body.imageUrl || "").trim();
    const caption = String(body.caption || "").trim() || null;

    if (task.requirePhoto && !imageUrl) {
      return NextResponse.json(
        { error: "Công việc này bắt buộc phải chụp ảnh báo cáo." },
        { status: 400 }
      );
    }

    const now = new Date();
    const isLate = now.getTime() > task.deadline.getTime();

    if (imageUrl) {
      await prisma.taskPhoto.create({
        data: {
          taskId: id,
          imageUrl,
          caption,
          uploadedById: session.id,
        },
      });
    }

    const updated = await prisma.task.update({
      where: { id },
      data: {
        status: "PENDING_REVIEW",
        submittedAt: now,
        startedAt: task.startedAt ?? now,
        isLate,
        assigneeId: task.assigneeId ?? session.id,
        rejectionReason: null,
      },
      include: {
        photos: { orderBy: { createdAt: "desc" } },
      },
    });

    // Notify all active Admins & Managers that a photo report is waiting for review
    const admins = await prisma.user.findMany({
      where: { role: { in: ["ADMIN", "MANAGER"] }, isActive: true },
      select: { id: true },
    });

    for (const admin of admins) {
      await createAndPushNotification({
        userId: admin.id,
        taskId: id,
        type: "TASK_ASSIGNED",
        title: "Báo cáo ảnh mới chờ duyệt",
        message: `${session.name} đã nộp ảnh báo cáo cho việc "${task.title}"${
          isLate ? " (Trễ hạn)" : ""
        }.`,
        url: "/dashboard",
      });
    }

    return NextResponse.json({ task: updated });
  } catch (err) {
    console.error("Submit report error:", err);
    return NextResponse.json(
      { error: "Lỗi khi nộp báo cáo công việc." },
      { status: 500 }
    );
  }
}
