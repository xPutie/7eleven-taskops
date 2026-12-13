import webpush from "web-push";
import { prisma } from "./prisma";

let vapidConfigured = false;

function ensureVapidConfigured() {
  if (vapidConfigured) return true;
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || "mailto:manager@7eleven-store.local";
  if (pub && priv) {
    webpush.setVapidDetails(subject, pub, priv);
    vapidConfigured = true;
    return true;
  }
  return false;
}

export async function sendPushToUser(
  userId: string,
  payload: { title: string; body: string; url?: string }
) {
  if (!ensureVapidConfigured()) return;

  const subs = await prisma.pushSubscription.findMany({
    where: { userId },
  });

  for (const sub of subs) {
    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh, auth: sub.auth },
        },
        JSON.stringify(payload)
      );
    } catch (err: unknown) {
      const statusCode =
        typeof err === "object" && err !== null && "statusCode" in err
          ? (err as { statusCode?: number }).statusCode
          : undefined;
      if (statusCode === 410 || statusCode === 404) {
        await prisma.pushSubscription
          .delete({ where: { id: sub.id } })
          .catch(() => {});
      }
    }
  }
}

export async function createAndPushNotification(params: {
  userId: string;
  taskId?: string;
  type: string;
  title: string;
  message: string;
  url?: string;
}) {
  const notif = await prisma.notification.create({
    data: {
      userId: params.userId,
      taskId: params.taskId ?? null,
      type: params.type,
      title: params.title,
      message: params.message,
    },
  });

  await sendPushToUser(params.userId, {
    title: params.title,
    body: params.message,
    url: params.url ?? "/my-tasks",
  });

  return notif;
}

/**
 * Scans active tasks (TODO / IN_PROGRESS / REJECTED) and dispatches
 * 30m, 15m, and Overdue reminders once per threshold.
 */
export async function scanAndSendReminders() {
  const now = new Date();
  const in30m = new Date(now.getTime() + 30 * 60 * 1000);
  const in15m = new Date(now.getTime() + 15 * 60 * 1000);

  const activeTasks = await prisma.task.findMany({
    where: {
      status: { in: ["TODO", "IN_PROGRESS", "REJECTED"] },
      assigneeId: { not: null },
      deadline: { lte: in30m },
    },
    include: {
      assignee: { select: { id: true, name: true } },
    },
  });

  let createdCount = 0;

  for (const task of activeTasks) {
    if (!task.assigneeId) continue;

    if (task.deadline <= now && !task.remindedOverdue) {
      await prisma.task.update({
        where: { id: task.id },
        data: { remindedOverdue: true, reminded15: true, reminded30: true },
      });
      await createAndPushNotification({
        userId: task.assigneeId,
        taskId: task.id,
        type: "OVERDUE",
        title: "Công việc đã quá hạn!",
        message: `Việc "${task.title}" đã trễ deadline. Vui lòng hoàn thành và chụp ảnh báo cáo ngay.`,
        url: "/my-tasks",
      });
      createdCount++;
    } else if (task.deadline > now && task.deadline <= in15m && !task.reminded15) {
      await prisma.task.update({
        where: { id: task.id },
        data: { reminded15: true, reminded30: true },
      });
      await createAndPushNotification({
        userId: task.assigneeId,
        taskId: task.id,
        type: "REMINDER_15M",
        title: "Khẩn cấp: Còn dưới 15 phút!",
        message: `Việc "${task.title}" sắp đến hạn trong 15 phút nữa.`,
        url: "/my-tasks",
      });
      createdCount++;
    } else if (task.deadline > in15m && task.deadline <= in30m && !task.reminded30) {
      await prisma.task.update({
        where: { id: task.id },
        data: { reminded30: true },
      });
      await createAndPushNotification({
        userId: task.assigneeId,
        taskId: task.id,
        type: "REMINDER_30M",
        title: "Nhắc việc: Còn dưới 30 phút",
        message: `Việc "${task.title}" sắp đến deadline trong 30 phút tới.`,
        url: "/my-tasks",
      });
      createdCount++;
    }
  }

  return { scanned: activeTasks.length, remindersSent: createdCount };
}
