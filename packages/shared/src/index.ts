export type UserRole = "ADMIN" | "MANAGER" | "STAFF";
export type ShiftType = "MORNING" | "AFTERNOON" | "NIGHT";

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Admin (Hệ thống)",
  MANAGER: "Quản lý cửa hàng",
  STAFF: "Nhân viên",
};

export function isManagementRole(role?: string | null): boolean {
  return role === "ADMIN" || role === "MANAGER";
}

export function getAvatarInitials(code?: string | null, name?: string | null): string {
  const trimmedCode = (code || "").trim();
  if (trimmedCode && trimmedCode.length <= 5 && !trimmedCode.includes("@")) {
    return trimmedCode.toUpperCase();
  }
  const words = (name || trimmedCode || "NV")
    .replace(/\(.*?\)/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  }
  return (words[0] || "NV").slice(0, 2).toUpperCase();
}
export type TaskStatus =
  | "TODO"
  | "IN_PROGRESS"
  | "PENDING_REVIEW"
  | "COMPLETED"
  | "REJECTED";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";

export const SHIFT_LABELS: Record<ShiftType, string> = {
  MORNING: "Ca Sáng (06:00 - 14:00)",
  AFTERNOON: "Ca Chiều (14:00 - 22:00)",
  NIGHT: "Ca Đêm (22:00 - 06:00)",
};

export const SHIFT_SHORT_LABELS: Record<ShiftType, string> = {
  MORNING: "Ca Sáng",
  AFTERNOON: "Ca Chiều",
  NIGHT: "Ca Đêm",
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: "Chưa nhận",
  IN_PROGRESS: "Đang làm",
  PENDING_REVIEW: "Chờ duyệt ảnh",
  COMPLETED: "Hoàn thành",
  REJECTED: "Yêu cầu làm lại",
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  LOW: "Thấp",
  MEDIUM: "Trung bình",
  HIGH: "Khẩn cấp",
};

export const TASK_CATEGORIES = [
  "Vệ sinh & Máy móc",
  "Tủ mát & Châm hàng",
  "Quầy thu ngân & POS",
  "Kiểm kê & HSD",
  "An toàn & Kho",
] as const;

export function getTimeRemainingInfo(deadlineIso: string | Date, status: string) {
  if (status === "COMPLETED") {
    return { label: "Đã hoàn thành", urgency: "done" as const, minutesLeft: 0 };
  }
  const now = Date.now();
  const target = new Date(deadlineIso).getTime();
  const diffMs = target - now;
  const diffMins = Math.round(diffMs / 60000);

  if (diffMins < 0) {
    const absMins = Math.abs(diffMins);
    const h = Math.floor(absMins / 60);
    const m = absMins % 60;
    return {
      label: h > 0 ? `Trễ ${h}g ${m}p` : `Trễ ${m} phút`,
      urgency: "overdue" as const,
      minutesLeft: diffMins,
    };
  }
  if (diffMins <= 30) {
    return {
      label: `Còn ${diffMins} phút`,
      urgency: "soon" as const,
      minutesLeft: diffMins,
    };
  }
  const h = Math.floor(diffMins / 60);
  const m = diffMins % 60;
  return {
    label: h > 0 ? `Còn ${h}g ${m}p` : `Còn ${m} phút`,
    urgency: "normal" as const,
    minutesLeft: diffMins,
  };
}
