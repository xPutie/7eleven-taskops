import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { isManagementRole } from "@/lib/constants";
import { createAndPushNotification } from "@/lib/reminders";

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session || !isManagementRole(session.role)) {
    return NextResponse.json(
      { error: "Chỉ Quản lý mới có quyền sinh checklist ca." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const shift = ["MORNING", "AFTERNOON", "NIGHT"].includes(body.shift)
      ? body.shift
      : "MORNING";

    const templates = await prisma.taskTemplate.findMany({
      where: { shift, isActive: true },
    });

    if (templates.length === 0) {
      return NextResponse.json(
        { error: "Chưa có mẫu checklist cho ca này." },
        { status: 404 }
      );
    }

    // Find active staff in this shift to distribute tasks round-robin
    const shiftStaff = await prisma.user.findMany({
      where: { role: "STAFF", shift, isActive: true },
      orderBy: { employeeCode: "asc" },
    });

    const fallbackStaff =
      shiftStaff.length > 0
        ? shiftStaff
        : await prisma.user.findMany({
            where: { role: "STAFF", isActive: true },
            orderBy: { employeeCode: "asc" },
          });

    const now = new Date();
    const createdTasks = [];

    for (let i = 0; i < templates.length; i++) {
      const tpl = templates[i];
      const assignee =
        body.assigneeId ||
        (fallbackStaff.length > 0
          ? fallbackStaff[i % fallbackStaff.length].id
          : null);

      const deadline = new Date(
        now.getTime() + tpl.defaultDurationMinutes * 60 * 1000
      );

      const task = await prisma.task.create({
        data: {
          title: tpl.title,
          description: tpl.description,
          category: tpl.category,
          shift: tpl.shift,
          priority: tpl.priority,
          deadline,
          requirePhoto: tpl.requirePhoto,
          assigneeId: assignee,
          creatorId: session.id,
        },
      });
      createdTasks.push(task);

      if (assignee) {
        await createAndPushNotification({
          userId: assignee,
          taskId: task.id,
          type: "TASK_ASSIGNED",
          title: "Checklist ca mới",
          message: `Bạn có việc ca mới: "${task.title}".`,
          url: "/my-tasks",
        });
      }
    }

    return NextResponse.json({
      count: createdTasks.length,
      tasks: createdTasks,
    });
  } catch (err) {
    console.error("Generate shift error:", err);
    return NextResponse.json(
      { error: "Không thể sinh checklist ca." },
      { status: 500 }
    );
  }
}
