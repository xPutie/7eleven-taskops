"use client";

import React, { useState } from "react";
import { CheckCircle2, RotateCcw, X, AlertTriangle, Clock } from "lucide-react";

interface ReviewTask {
  id: string;
  title: string;
  isLate: boolean;
  submittedAt: string | null;
  assignee?: { name: string; employeeCode: string } | null;
  photos: { id: string; imageUrl: string; caption: string | null }[];
}

export function PhotoReviewModal({
  task,
  onClose,
  onReviewed,
}: {
  task: ReviewTask;
  onClose: () => void;
  onReviewed: () => void;
}) {
  const [rejectionReason, setRejectionReason] = useState("");
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleDecision = async (decision: "APPROVE" | "REJECT") => {
    if (decision === "REJECT" && !rejectionReason.trim()) {
      setError("Vui lòng nhập lý do để nhân viên biết cần sửa gì.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/tasks/${task.id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, rejectionReason }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể duyệt báo cáo.");
        setLoading(false);
        return;
      }
      onReviewed();
    } catch {
      setError("Lỗi kết nối máy chủ.");
      setLoading(false);
    }
  };

  const latestPhoto = task.photos[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
    >
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <div className="min-w-0 pr-3">
            <h2
              id="review-modal-title"
              className="font-heading text-lg font-bold text-slate-900 truncate"
            >
              Duyệt báo cáo ảnh
            </h2>
            <p className="text-xs text-slate-500 truncate">
              {task.title} • {task.assignee?.name || "Chưa rõ"} (
              {task.assignee?.employeeCode})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {task.isLate && (
            <div className="flex items-center gap-2 rounded-xl bg-brand-red-light px-3.5 py-2.5 text-xs font-bold text-brand-red">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              Nhân viên nộp báo cáo sau thời hạn (Trễ deadline)
            </div>
          )}

          {latestPhoto ? (
            <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
              <img
                src={latestPhoto.imageUrl}
                alt={`Báo cáo cho ${task.title}`}
                className="w-full max-h-80 object-contain"
              />
              {latestPhoto.caption && (
                <div className="px-4 py-2.5 bg-white border-t border-slate-200 text-sm text-slate-700">
                  <span className="font-semibold text-slate-900">Ghi chú: </span>
                  {latestPhoto.caption}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl bg-slate-100 p-6 text-center text-sm text-slate-500">
              Không có ảnh đính kèm.
            </div>
          )}

          {task.submittedAt && (
            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Nộp lúc:{" "}
              {new Date(task.submittedAt).toLocaleString("vi-VN", {
                hour: "2-digit",
                minute: "2-digit",
                day: "2-digit",
                month: "2-digit",
              })}
            </p>
          )}

          {error && (
            <p className="text-sm font-semibold text-brand-red">{error}</p>
          )}

          {showRejectBox && (
            <div>
              <label
                htmlFor="reject-reason"
                className="block text-sm font-semibold text-slate-700 mb-1.5"
              >
                Lý do yêu cầu làm lại
              </label>
              <textarea
                id="reject-reason"
                rows={2}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Ví dụ: Ảnh bị mờ hoặc khay đá chưa được lau khô..."
                className="w-full rounded-xl border border-red-300 px-3.5 py-2 text-sm focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/20"
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 px-5 py-4 border-t border-slate-200 bg-slate-50">
          {!showRejectBox ? (
            <>
              <button
                type="button"
                disabled={loading}
                onClick={() => setShowRejectBox(true)}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-bold text-brand-red hover:bg-red-50"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Yêu cầu làm lại
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDecision("APPROVE")}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-brand-green px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-green-dark disabled:opacity-60"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Duyệt đạt
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={loading}
                onClick={() => setShowRejectBox(false)}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Quay lại
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDecision("REJECT")}
                className="flex-1 rounded-xl bg-brand-red px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
              >
                Xác nhận trả lại
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
