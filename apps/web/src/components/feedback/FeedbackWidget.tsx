"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageSquarePlus, X, Send, CheckCircle2, ListChecks } from "lucide-react";

export function FeedbackWidget({ defaultAuthor }: { defaultAuthor?: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [authorName, setAuthorName] = useState(defaultAuthor || "Bạn quản lý");
  const [category, setCategory] = useState("UI/UX");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSending(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName,
          category,
          message,
          pageUrl: pathname,
        }),
      });
      if (res.ok) {
        setSent(true);
        setMessage("");
        setTimeout(() => {
          setSent(false);
          setOpen(false);
        }, 1200);
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Góp ý giao diện và tính năng"
        className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-40 inline-flex items-center gap-2 rounded-full bg-brand-orange px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-lg hover:bg-orange-600 transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2"
      >
        <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
        Góp ý Web
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="feedback-modal-title"
        >
          <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
              <div>
                <h2
                  id="feedback-modal-title"
                  className="font-heading text-base font-bold text-slate-900"
                >
                  Góp ý &amp; Review nhanh
                </h2>
                <p className="text-xs text-slate-500">
                  Trang hiện tại: <span className="font-semibold">{pathname}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Đóng"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {sent ? (
              <div className="p-8 text-center space-y-2">
                <CheckCircle2
                  className="h-12 w-12 text-brand-green mx-auto"
                  aria-hidden="true"
                />
                <p className="font-heading font-bold text-slate-900">
                  Đã ghi nhận góp ý!
                </p>
                <p className="text-xs text-slate-500">
                  Cảm ơn bạn đã review giúp hoàn thiện sản phẩm.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Tên của bạn
                    </label>
                    <input
                      type="text"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Loại góp ý
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    >
                      <option value="UI/UX">Giao diện (UI/UX)</option>
                      <option value="Tính năng">Thêm tính năng</option>
                      <option value="Lỗi">Báo lỗi</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nội dung nhận xét *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ví dụ: Nút chụp ảnh nên to hơn một chút, hoặc cần thêm mục kiểm tra tủ kem..."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <Link
                    href="/feedback"
                    onClick={() => setOpen(false)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-green hover:underline"
                  >
                    <ListChecks className="h-4 w-4" aria-hidden="true" />
                    Xem danh sách góp ý
                  </Link>

                  <button
                    type="submit"
                    disabled={sending}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-green px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-green-dark disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    {sending ? "Đang gửi..." : "Gửi góp ý"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
