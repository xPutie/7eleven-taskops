import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { isManagementRole } from "@/lib/constants";
import { createAndPushNotification } from "@/lib/reminders";

export async function GET(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const shift = searchParams.get("shift");
  const status = searchParams.get("status");
  const assigneeId = searchParams.get("assigneeId");
  const mine = searchParams.get("mine") === "true";

  const where: Record<string, unknown> = {};
  if (shift && shift !== "ALL") where.shift = shift;
  if (status && status !== "ALL") where.status = status;
  if (mine) {
    where.assigneeId = session.id;
  } else if (assigneeId && assigneeId !== "ALL") {
    where.assigneeId = assigneeId;
  }

  const tasks = await prisma.task.findMany({
    where,
    orderBy: [{ deadline: "asc" }, { createdAt: "desc" }],
    include: {
      assignee: {
        select: {
          id: true,
          employeeCode: true,
          name: true,
          avatarColor: true,
          shift: true,
        },
      },
      creator: {
        select: { id: true, name: true },
      },
      photos: {
        orderBy: { createdAt: "desc" },
        include: {
          uploadedBy: { select: { id: true, name: true } },
        },
      },
    },
  });

  return NextResponse.json({ tasks });
}

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session || !isManagementRole(session.role)) {
    return NextResponse.json(
      { error: "Chỉ Quản lý mới có quyền tạo công việc." },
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
    const requirePhoto = body.requirePhoto !== false;
    const assigneeId = body.assigneeId ? String(body.assigneeId) : null;

    if (!title || !body.deadline) {
      return NextResponse.json(
        { error: "Tiêu đề và hạn chót (deadline) là bắt buộc." },
        { status: 400 }
      );
    }

    const deadline = new Date(body.deadline);
    if (Number.isNaN(deadline.getTime())) {
      return NextResponse.json(
        { error: "Định dạng deadline không hợp lệ." },
        { status: 400 }
      );
    }

    const task = await prisma.task.create({
      data: {
        title,
        description,
        category,
        shift,
        priority,
        deadline,
        requirePhoto,
        assigneeId,
        creatorId: session.id,
      },
      include: {
        assignee: {
          select: {
            id: true,
            employeeCode: true,
            name: true,
            avatarColor: true,
            shift: true,
          },
        },
        photos: true,
      },
    });

    if (assigneeId) {
      await createAndPushNotification({
        userId: assigneeId,
        taskId: task.id,
        type: "TASK_ASSIGNED",
        title: "Bạn được giao việc mới",
        message: `Quản lý đã giao việc "${task.title}" (Hạn: ${deadline.toLocaleTimeString(
          "vi-VN",
          { hour: "2-digit", minute: "2-digit" }
        )}).`,
        url: "/my-tasks",
      });
    }

    return NextResponse.json({ task }, { status: 201 });
  } catch (err) {
    console.error("Create task error:", err);
    return NextResponse.json(
      { error: "Không thể tạo công việc." },
      { status: 500 }
    );
  }
}
