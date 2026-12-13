import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const [allTasks, staffUsers, pendingReviewTasks] = await Promise.all([
    prisma.task.findMany({
      include: {
        assignee: {
          select: {
            id: true,
            employeeCode: true,
            name: true,
            shift: true,
            avatarColor: true,
          },
        },
      },
    }),
    prisma.user.findMany({
      where: { role: "STAFF", isActive: true },
      orderBy: { employeeCode: "asc" },
      select: {
        id: true,
        employeeCode: true,
        name: true,
        shift: true,
        avatarColor: true,
      },
    }),
    prisma.task.findMany({
      where: { status: "PENDING_REVIEW" },
      orderBy: { submittedAt: "asc" },
      include: {
        assignee: {
          select: {
            id: true,
            employeeCode: true,
            name: true,
            avatarColor: true,
          },
        },
        photos: { orderBy: { createdAt: "desc" } },
      },
    }),
  ]);

  const totalTasks = allTasks.length;
  const completedTasks = allTasks.filter((t) => t.status === "COMPLETED");
  const onTimeCompleted = completedTasks.filter((t) => !t.isLate).length;
  const overdueTasks = allTasks.filter(
    (t) =>
      t.status !== "COMPLETED" &&
      t.status !== "PENDING_REVIEW" &&
      t.deadline < now
  );
  const soonTasks = allTasks.filter(
    (t) =>
      t.status !== "COMPLETED" &&
      t.status !== "PENDING_REVIEW" &&
      t.deadline >= now &&
      t.deadline <= new Date(now.getTime() + 30 * 60 * 1000)
  );

  const completionRate =
    totalTasks > 0 ? Math.round((completedTasks.length / totalTasks) * 100) : 0;
  const onTimeRate =
    completedTasks.length > 0
      ? Math.round((onTimeCompleted / completedTasks.length) * 100)
      : 100;

  // 7-day trend for chart
  const trend7Days = [];
  for (let i = 6; i >= 0; i--) {
    const dayStart = new Date(now);
    dayStart.setHours(0, 0, 0, 0);
    dayStart.setDate(dayStart.getDate() - i);

    const dayEnd = new Date(dayStart);
    dayEnd.setHours(23, 59, 59, 999);

    const dayTasks = allTasks.filter(
      (t) => t.deadline >= dayStart && t.deadline <= dayEnd
    );
    const dayCompleted = dayTasks.filter((t) => t.status === "COMPLETED");
    const dayOnTime = dayCompleted.filter((t) => !t.isLate).length;
    const dayLate = dayTasks.filter(
      (t) =>
        (t.status === "COMPLETED" && t.isLate) ||
        (t.status !== "COMPLETED" && t.deadline < now)
    ).length;

    trend7Days.push({
      date: dayStart.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
      }),
      onTime: dayOnTime,
      late: dayLate,
      total: dayTasks.length,
    });
  }

  // Staff KPI Leaderboard
  const staffPerformance = staffUsers
    .map((staff) => {
      const assigned = allTasks.filter((t) => t.assigneeId === staff.id);
      const done = assigned.filter((t) => t.status === "COMPLETED");
      const onTime = done.filter((t) => !t.isLate).length;
      const lateOrOverdue = assigned.filter(
        (t) =>
          t.isLate ||
          (t.status !== "COMPLETED" &&
            t.status !== "PENDING_REVIEW" &&
            t.deadline < now)
      ).length;
      const redoTotal = assigned.reduce((acc, t) => acc + t.redoCount, 0);

      const staffCompletionRate =
        assigned.length > 0
          ? Math.round((done.length / assigned.length) * 100)
          : 0;
      const staffOnTimeRate =
        done.length > 0 ? Math.round((onTime / done.length) * 100) : 100;

      // Composite score (0-100)
      const score =
        assigned.length === 0
          ? 0
          : Math.max(
              0,
              Math.min(
                100,
                Math.round(
                  staffOnTimeRate * 0.6 +
                    staffCompletionRate * 0.4 -
                    redoTotal * 5
                )
              )
            );

      return {
        ...staff,
        totalAssigned: assigned.length,
        completedCount: done.length,
        onTimeCount: onTime,
        lateOrOverdueCount: lateOrOverdue,
        redoCount: redoTotal,
        completionRate: staffCompletionRate,
        onTimeRate: staffOnTimeRate,
        score,
      };
    })
    .sort((a, b) => b.score - a.score);

  return NextResponse.json({
    summary: {
      totalTasks,
      completedCount: completedTasks.length,
      pendingReviewCount: pendingReviewTasks.length,
      overdueCount: overdueTasks.length,
      dueSoonCount: soonTasks.length,
      completionRate,
      onTimeRate,
    },
    trend7Days,
    staffPerformance,
    pendingReviewTasks,
    overdueTasks: overdueTasks.slice(0, 8),
  });
}
