"use client";

import React, { useEffect, useState, useCallback } from "react";
import { CheckCircle2, MessageSquare, Clock } from "lucide-react";

interface FeedbackItem {
  id: string;
  authorName: string;
  pageUrl: string;
  category: string;
  message: string;
  status: string;
  createdAt: string;
}

export function FeedbackListClient() {
  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadFeedbacks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/feedback");
      if (res.ok) {
        const json = await res.json();
        setItems(json.feedbacks || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeedbacks();
  }, [loadFeedbacks]);

  const toggleStatus = async (item: FeedbackItem) => {
    const nextStatus = item.status === "RESOLVED" ? "OPEN" : "RESOLVED";
    await fetch("/api/feedback", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, status: nextStatus }),
    });
    loadFeedbacks();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">
          Danh Sách Góp Ý &amp; Review
        </h1>
        <p className="text-sm text-slate-600">
          Tổng hợp nhận xét từ quản lý cửa hàng khi dùng thử bản cập nhật hằng ngày
        </p>
      </div>

      {loading && items.length === 0 ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2].map((n) => (
            <div key={n} className="h-24 rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl bg-white border border-surface-border p-8 text-center">
          <MessageSquare
            className="h-10 w-10 text-slate-300 mx-auto mb-2"
            aria-hidden="true"
          />
          <p className="font-heading font-bold text-slate-800">
            Chưa có góp ý nào
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Bấm nút &ldquo;Góp ý Web&rdquo; màu cam ở góc dưới bên phải để gửi nhận xét đầu tiên.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-white border border-surface-border p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      item.status === "RESOLVED"
                        ? "bg-emerald-50 text-brand-green"
                        : "bg-orange-50 text-brand-orange"
                    }`}
                  >
                    {item.status === "RESOLVED" ? "Đã xử lý" : "Chờ xử lý"}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                    {item.category}
                  </span>
                  <span className="text-xs text-slate-500">
                    Trang: <strong>{item.pageUrl}</strong>
                  </span>
                </div>

                <p className="text-sm font-medium text-slate-900">
                  {item.message}
                </p>

                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {item.authorName} •{" "}
                  {new Date(item.createdAt).toLocaleString("vi-VN")}
                </p>
              </div>

              <button
                onClick={() => toggleStatus(item)}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                  item.status === "RESOLVED"
                    ? "border border-slate-200 text-slate-600 hover:bg-slate-50"
                    : "bg-brand-green text-white hover:bg-brand-green-dark"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {item.status === "RESOLVED" ? "Mở lại" : "Đánh dấu đã sửa"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
