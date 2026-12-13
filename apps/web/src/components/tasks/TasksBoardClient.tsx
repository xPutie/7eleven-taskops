"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Plus,
  Sparkles,
  Camera,
  Clock,
  Trash2,
  X,
  CheckCircle2,
  Settings2,
} from "lucide-react";
import {
  TaskStatusBadge,
  PriorityBadge,
  DeadlineBadge,
} from "@/components/ui/StatusBadge";
import { PhotoSubmitModal } from "@/components/tasks/PhotoSubmitModal";
import { PhotoReviewModal } from "@/components/tasks/PhotoReviewModal";
import {
  SHIFT_LABELS,
  SHIFT_SHORT_LABELS,
  TASK_CATEGORIES,
  ShiftType,
} from "@/lib/constants";

interface UserOption {
  id: string;
  employeeCode: string;
  name: string;
  role: string;
  shift: string;
  avatarColor: string;
}

interface BoardTask {
  id: string;
  title: string;
  description: string | null;
  category: string;
  shift: string;
  status: string;
  priority: string;
  deadline: string;
  isLate: boolean;
  submittedAt: string | null;
  requirePhoto: boolean;
  assignee?: UserOption | null;
  photos: { id: string; imageUrl: string; caption: string | null }[];
}

export function TasksBoardClient({ isAdmin }: { isAdmin: boolean }) {
  const [tasks, setTasks] = useState<BoardTask[]>([]);
  const [staff, setStaff] = useState<UserOption[]>([]);
  const [loading, setLoading] = useState(true);

  const [shiftFilter, setShiftFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [assigneeFilter, setAssigneeFilter] = useState("ALL");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [generatingShift, setGeneratingShift] = useState<ShiftType | null>(null);
  const [bannerMsg, setBannerMsg] = useState("");

  const [submitTask, setSubmitTask] = useState<BoardTask | null>(null);
  const [reviewTask, setReviewTask] = useState<BoardTask | null>(null);

  // Create form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>(TASK_CATEGORIES[0]);
  const [shift, setShift] = useState<ShiftType>("MORNING");
  const [priority, setPriority] = useState("MEDIUM");
  const [assigneeId, setAssigneeId] = useState("");
  const [deadlineLocal, setDeadlineLocal] = useState(() => {
    const d = new Date(Date.now() + 2 * 3600 * 1000);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  });
  const [creating, setCreating] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (shiftFilter !== "ALL") params.set("shift", shiftFilter);
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (assigneeFilter !== "ALL") params.set("assigneeId", assigneeFilter);

      const [tRes, uRes] = await Promise.all([
        fetch(`/api/tasks?${params.toString()}`),
        fetch("/api/users"),
      ]);

      if (tRes.ok) {
        const tJson = await tRes.json();
        setTasks(tJson.tasks || []);
      }
      if (uRes.ok) {
        const uJson = await uRes.json();
        setStaff(
          (uJson.users || []).filter((u: UserOption) => u.role === "STAFF")
        );
      }
    } finally {
      setLoading(false);
    }
  }, [shiftFilter, statusFilter, assigneeFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleGenerateShift = async (targetShift: ShiftType) => {
    setGeneratingShift(targetShift);
    setBannerMsg("");
    try {
      const res = await fetch("/api/tasks/generate-shift", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shift: targetShift }),
      });
      const data = await res.json();
      if (res.ok) {
        setBannerMsg(
          `Đã sinh ${data.count} đầu việc Checklist cho ${SHIFT_SHORT_LABELS[targetShift]}!`
        );
        loadData();
      }
    } finally {
      setGeneratingShift(null);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          category,
          shift,
          priority,
          assigneeId: assigneeId || null,
          deadline: new Date(deadlineLocal).toISOString(),
          requirePhoto: true,
        }),
      });
      if (res.ok) {
        setShowCreateModal(false);
        setTitle("");
        setDescription("");
        loadData();
      }
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    if (res.ok) loadData();
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">
            Bảng Công Việc Cửa Hàng
          </h1>
          <p className="text-sm text-slate-600">
            Theo dõi tiến độ theo ca làm việc, hạn chót và báo cáo hình ảnh
          </p>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/templates"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 shadow-sm"
            >
              <Settings2 className="h-4 w-4" aria-hidden="true" />
              Mẫu Checklist
            </Link>
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-green px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-green-dark"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Giao việc mới
            </button>
          </div>
        )}
      </div>

      {/* Quick Shift Checklist Generator (Admin Only) */}
      {isAdmin && (
        <div className="rounded-2xl bg-white border border-surface-border p-4 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-orange-light text-brand-orange">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Sinh nhanh Checklist 7-Eleven theo ca
                </p>
                <p className="text-xs text-slate-500">
                  Tự động tạo bộ việc chuẩn và chia đều cho nhân viên đang trực ca
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {(["MORNING", "AFTERNOON", "NIGHT"] as ShiftType[]).map((s) => (
                <button
                  key={s}
                  disabled={generatingShift !== null}
                  onClick={() => handleGenerateShift(s)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:border-brand-green hover:bg-brand-green-light hover:text-brand-green transition-colors disabled:opacity-50"
                >
                  {generatingShift === s
                    ? "Đang tạo..."
                    : `+ ${SHIFT_SHORT_LABELS[s]}`}
                </button>
              ))}
            </div>
          </div>

          {bannerMsg && (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-brand-green-light px-3.5 py-2 text-xs font-bold text-brand-green">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              {bannerMsg}
            </div>
          )}
        </div>
      )}

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <select
          aria-label="Lọc theo ca làm việc"
          value={shiftFilter}
          onChange={(e) => setShiftFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700"
        >
          <option value="ALL">Tất cả các ca</option>
          <option value="MORNING">Ca Sáng (06:00 - 14:00)</option>
          <option value="AFTERNOON">Ca Chiều (14:00 - 22:00)</option>
          <option value="NIGHT">Ca Đêm (22:00 - 06:00)</option>
        </select>

        <select
          aria-label="Lọc theo trạng thái"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700"
        >
          <option value="ALL">Tất cả trạng thái</option>
          <option value="TODO">Chưa nhận</option>
          <option value="IN_PROGRESS">Đang làm</option>
          <option value="PENDING_REVIEW">Chờ duyệt ảnh</option>
          <option value="REJECTED">Yêu cầu làm lại</option>
          <option value="COMPLETED">Hoàn thành</option>
        </select>

        <select
          aria-label="Lọc theo nhân viên"
          value={assigneeFilter}
          onChange={(e) => setAssigneeFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700"
        >
          <option value="ALL">Tất cả nhân viên</option>
          {staff.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name} ({u.employeeCode})
            </option>
          ))}
        </select>
      </div>

      {/* Tasks List */}
      {loading && tasks.length === 0 ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-24 rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <div className="rounded-2xl bg-white border border-surface-border p-8 text-center text-sm text-slate-500">
          Không tìm thấy công việc nào khớp bộ lọc.
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((t) => (
            <div
              key={t.id}
              className="rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <TaskStatusBadge status={t.status} />
                  <PriorityBadge priority={t.priority} />
                  <DeadlineBadge deadline={t.deadline} status={t.status} />
                  <span className="text-xs font-medium text-slate-500">
                    {SHIFT_SHORT_LABELS[t.shift as ShiftType] || t.shift} •{" "}
                    {t.category}
                  </span>
                </div>

                <h3 className="font-heading font-bold text-slate-900 text-base">
                  {t.title}
                </h3>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  <span>
                    Phụ trách:{" "}
                    <strong className="text-slate-700">
                      {t.assignee ? `${t.assignee.name} (${t.assignee.employeeCode})` : "Chưa giao"}
                    </strong>
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    Hạn:{" "}
                    {new Date(t.deadline).toLocaleString("vi-VN", {
                      hour: "2-digit",
                      minute: "2-digit",
                      day: "2-digit",
                      month: "2-digit",
                    })}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {t.status === "PENDING_REVIEW" && isAdmin && (
                  <button
                    onClick={() => setReviewTask(t)}
                    className="rounded-xl bg-brand-orange px-3.5 py-2 text-xs font-bold text-white hover:bg-orange-600"
                  >
                    Duyệt ảnh
                  </button>
                )}

                {["TODO", "IN_PROGRESS", "REJECTED"].includes(t.status) && (
                  <button
                    onClick={() => setSubmitTask(t)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-brand-green px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-green-dark"
                  >
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    Báo cáo ảnh
                  </button>
                )}

                {isAdmin && (
                  <button
                    onClick={() => handleDelete(t.id)}
                    aria-label="Xóa công việc"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-red-50 hover:text-brand-red"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Task Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-task-title"
        >
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
              <h2
                id="create-task-title"
                className="font-heading text-lg font-bold text-slate-900"
              >
                Giao công việc mới
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                aria-label="Đóng"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={handleCreateTask}
              className="p-5 space-y-4 overflow-y-auto"
            >
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Tên công việc *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ví dụ: Châm thêm đá viên tủ kem"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Hướng dẫn chi tiết
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Mô tả tiêu chuẩn hoàn thành và góc chụp ảnh báo cáo..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Hạng mục
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  >
                    {TASK_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Ca làm việc
                  </label>
                  <select
                    value={shift}
                    onChange={(e) => setShift(e.target.value as ShiftType)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  >
                    {(Object.keys(SHIFT_LABELS) as ShiftType[]).map((s) => (
                      <option key={s} value={s}>
                        {SHIFT_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Giao cho nhân viên
                  </label>
                  <select
                    value={assigneeId}
                    onChange={(e) => setAssigneeId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  >
                    <option value="">-- Ai nhận cũng được --</option>
                    {staff.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.employeeCode})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Mức độ ưu tiên
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  >
                    <option value="LOW">Thấp</option>
                    <option value="MEDIUM">Trung bình</option>
                    <option value="HIGH">Khẩn cấp</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Deadline *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={deadlineLocal}
                  onChange={(e) => setDeadlineLocal(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="flex-1 rounded-xl bg-brand-green px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-green-dark disabled:opacity-60"
                >
                  {creating ? "Đang lưu..." : "Tạo công việc"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {submitTask && (
        <PhotoSubmitModal
          taskId={submitTask.id}
          taskTitle={submitTask.title}
          requirePhoto={submitTask.requirePhoto}
          onClose={() => setSubmitTask(null)}
          onSuccess={() => {
            setSubmitTask(null);
            loadData();
          }}
        />
      )}

      {reviewTask && (
        <PhotoReviewModal
          task={reviewTask}
          onClose={() => setReviewTask(null)}
          onReviewed={() => {
            setReviewTask(null);
            loadData();
          }}
        />
      )}
    </div>
  );
}
