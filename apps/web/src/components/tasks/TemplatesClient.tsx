"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Plus,
  Trash2,
  ArrowLeft,
  Clock,
  Camera,
  X,
  Power,
} from "lucide-react";
import {
  SHIFT_LABELS,
  SHIFT_SHORT_LABELS,
  TASK_CATEGORIES,
  ShiftType,
} from "@/lib/constants";
import { PriorityBadge } from "@/components/ui/StatusBadge";

interface TemplateItem {
  id: string;
  title: string;
  description: string | null;
  category: string;
  shift: string;
  defaultDurationMinutes: number;
  priority: string;
  requirePhoto: boolean;
  isActive: boolean;
}

export function TemplatesClient() {
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [shiftFilter, setShiftFilter] = useState("ALL");
  const [showAdd, setShowAdd] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>(TASK_CATEGORIES[0]);
  const [shift, setShift] = useState<ShiftType>("MORNING");
  const [priority, setPriority] = useState("MEDIUM");
  const [duration, setDuration] = useState(45);
  const [saving, setSaving] = useState(false);

  const loadTemplates = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/templates");
      if (res.ok) {
        const json = await res.json();
        setTemplates(json.templates || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTemplates();
  }, [loadTemplates]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          category,
          shift,
          priority,
          defaultDurationMinutes: duration,
          requirePhoto: true,
        }),
      });
      if (res.ok) {
        setShowAdd(false);
        setTitle("");
        setDescription("");
        loadTemplates();
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (tpl: TemplateItem) => {
    await fetch(`/api/templates/${tpl.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !tpl.isActive }),
    });
    loadTemplates();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/templates/${id}`, { method: "DELETE" });
    loadTemplates();
  };

  const filtered =
    shiftFilter === "ALL"
      ? templates
      : templates.filter((t) => t.shift === shiftFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <Link
            href="/tasks"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-green hover:underline mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Quay lại Bảng công việc
          </Link>
          <h1 className="font-heading text-2xl font-bold text-slate-900">
            Quản Lý Mẫu Checklist Theo Ca
          </h1>
          <p className="text-sm text-slate-600">
            Cấu hình các đầu việc chuẩn 7-Eleven để sinh nhanh chỉ với 1 lần bấm
          </p>
        </div>

        <button
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-green px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-green-dark self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Thêm mẫu mới
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {["ALL", "MORNING", "AFTERNOON", "NIGHT"].map((s) => (
          <button
            key={s}
            onClick={() => setShiftFilter(s)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
              shiftFilter === s
                ? "bg-brand-green text-white"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            {s === "ALL"
              ? `Tất cả (${templates.length})`
              : SHIFT_SHORT_LABELS[s as ShiftType]}
          </button>
        ))}
      </div>

      {loading && templates.length === 0 ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-24 rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((tpl) => (
            <div
              key={tpl.id}
              className={`rounded-2xl border p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                tpl.isActive
                  ? "bg-white border-surface-border"
                  : "bg-slate-50 border-slate-200 opacity-70"
              }`}
            >
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-brand-green-light px-2 py-0.5 text-xs font-bold text-brand-green">
                    {SHIFT_SHORT_LABELS[tpl.shift as ShiftType] || tpl.shift}
                  </span>
                  <PriorityBadge priority={tpl.priority} />
                  <span className="text-xs font-medium text-slate-500">
                    {tpl.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {tpl.defaultDurationMinutes} phút
                  </span>
                  {tpl.requirePhoto && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-orange">
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      Bắt buộc ảnh
                    </span>
                  )}
                </div>

                <h2 className="font-heading font-bold text-slate-900">
                  {tpl.title}
                </h2>
                {tpl.description && (
                  <p className="text-xs text-slate-600">{tpl.description}</p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => toggleActive(tpl)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold border ${
                    tpl.isActive
                      ? "border-emerald-200 bg-emerald-50 text-brand-green"
                      : "border-slate-300 bg-white text-slate-600"
                  }`}
                >
                  <Power className="h-3.5 w-3.5" aria-hidden="true" />
                  {tpl.isActive ? "Đang bật" : "Đang tắt"}
                </button>
                <button
                  onClick={() => handleDelete(tpl.id)}
                  aria-label="Xóa mẫu"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-red-50 hover:text-brand-red"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAdd && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
              <h2 className="font-heading text-lg font-bold text-slate-900">
                Thêm mẫu Checklist mới
              </h2>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                aria-label="Đóng"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Tên công việc mẫu *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ví dụ: Kiểm tra nhiệt độ tủ kem đầu ca"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Hướng dẫn thực hiện
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Ca áp dụng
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
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Thời gian định mức (phút)
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={480}
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Ưu tiên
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

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-xl bg-brand-green px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-green-dark disabled:opacity-60"
                >
                  {saving ? "Đang lưu..." : "Lưu mẫu"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
