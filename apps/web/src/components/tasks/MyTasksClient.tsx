"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Camera,
  Play,
  AlertTriangle,
  CheckCircle2,
  Clock,
  RotateCcw,
} from "lucide-react";
import {
  TaskStatusBadge,
  PriorityBadge,
  DeadlineBadge,
} from "@/components/ui/StatusBadge";
import { PhotoSubmitModal } from "@/components/tasks/PhotoSubmitModal";
import { SHIFT_SHORT_LABELS, ShiftType } from "@/lib/constants";

interface TaskItem {
  id: string;
  title: string;
  description: string | null;
  category: string;
  shift: string;
  status: string;
  priority: string;
  deadline: string;
  requirePhoto: boolean;
  rejectionReason: string | null;
  photos: { id: string; imageUrl: string; caption: string | null }[];
}

export function MyTasksClient() {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"ACTIVE" | "PENDING" | "DONE">("ACTIVE");
  const [submitTask, setSubmitTask] = useState<TaskItem | null>(null);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/tasks?mine=true");
      if (res.ok) {
        const json = await res.json();
        setTasks(json.tasks || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleStart = async (taskId: string) => {
    const res = await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "START" }),
    });
    if (res.ok) {
      loadTasks();
    }
  };

  const activeTasks = tasks.filter((t) =>
    ["TODO", "IN_PROGRESS", "REJECTED"].includes(t.status)
  );
  const pendingTasks = tasks.filter((t) => t.status === "PENDING_REVIEW");
  const doneTasks = tasks.filter((t) => t.status === "COMPLETED");

  const displayed =
    filter === "ACTIVE"
      ? activeTasks
      : filter === "PENDING"
      ? pendingTasks
      : doneTasks;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">
          Công việc của tôi
        </h1>
        <p className="text-sm text-slate-600">
          Nhận việc, theo dõi deadline và chụp ảnh báo cáo trực tiếp tại quầy
        </p>
      </div>

      {/* Filter Tabs (Touch-friendly >= 44px) */}
      <div className="grid grid-cols-3 gap-2 rounded-2xl bg-white p-1.5 border border-surface-border shadow-sm">
        <button
          onClick={() => setFilter("ACTIVE")}
          className={`min-h-[44px] rounded-xl px-2 py-2 text-xs sm:text-sm font-bold transition-colors ${
            filter === "ACTIVE"
              ? "bg-brand-green text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          Cần làm ({activeTasks.length})
        </button>
        <button
          onClick={() => setFilter("PENDING")}
          className={`min-h-[44px] rounded-xl px-2 py-2 text-xs sm:text-sm font-bold transition-colors ${
            filter === "PENDING"
              ? "bg-brand-orange text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          Chờ duyệt ({pendingTasks.length})
        </button>
        <button
          onClick={() => setFilter("DONE")}
          className={`min-h-[44px] rounded-xl px-2 py-2 text-xs sm:text-sm font-bold transition-colors ${
            filter === "DONE"
              ? "bg-slate-800 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          Đã xong ({doneTasks.length})
        </button>
      </div>

      {loading && tasks.length === 0 ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-36 rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : displayed.length === 0 ? (
        <div className="rounded-2xl bg-white border border-surface-border p-8 text-center">
          <CheckCircle2
            className="h-10 w-10 text-brand-green mx-auto mb-2"
            aria-hidden="true"
          />
          <p className="font-heading font-bold text-slate-900">
            Không có công việc nào trong mục này
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Mọi đầu việc hiện tại đã được xử lý gọn gàng.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {displayed.map((task) => (
            <article
              key={task.id}
              className="rounded-2xl bg-white border border-surface-border p-4 sm:p-5 shadow-sm space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <TaskStatusBadge status={task.status} />
                  <PriorityBadge priority={task.priority} />
                  <span className="text-xs font-semibold text-slate-500">
                    {SHIFT_SHORT_LABELS[task.shift as ShiftType] || task.shift} •{" "}
                    {task.category}
                  </span>
                </div>
                <DeadlineBadge deadline={task.deadline} status={task.status} />
              </div>

              <div>
                <h2 className="font-heading text-base sm:text-lg font-bold text-slate-900">
                  {task.title}
                </h2>
                {task.description && (
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    {task.description}
                  </p>
                )}
              </div>

              {task.status === "REJECTED" && task.rejectionReason && (
                <div className="flex items-start gap-2 rounded-xl bg-brand-red-light p-3 text-sm text-brand-red border border-red-200">
                  <RotateCcw className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="font-bold">Quản lý yêu cầu làm lại: </span>
                    {task.rejectionReason}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <span className="text-xs text-slate-500 flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Hạn chót:{" "}
                  {new Date(task.deadline).toLocaleString("vi-VN", {
                    hour: "2-digit",
                    minute: "2-digit",
                    day: "2-digit",
                    month: "2-digit",
                  })}
                </span>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  {task.status === "TODO" && (
                    <button
                      onClick={() => handleStart(task.id)}
                      className="flex-1 sm:flex-initial min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-brand-green bg-brand-green-light px-4 py-2 text-sm font-bold text-brand-green hover:bg-emerald-100 transition-colors"
                    >
                      <Play className="h-4 w-4" aria-hidden="true" />
                      Nhận việc
                    </button>
                  )}

                  {["TODO", "IN_PROGRESS", "REJECTED"].includes(task.status) && (
                    <button
                      onClick={() => setSubmitTask(task)}
                      className="flex-1 sm:flex-initial min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-brand-green px-4 py-2 text-sm font-bold text-white hover:bg-brand-green-dark shadow-sm transition-colors"
                    >
                      <Camera className="h-4 w-4" aria-hidden="true" />
                      Chụp ảnh báo cáo
                    </button>
                  )}

                  {task.status === "PENDING_REVIEW" && task.photos[0] && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-orange">
                      <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                      Đang chờ quản lý duyệt ảnh
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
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
            loadTasks();
          }}
        />
      )}
    </div>
  );
}
