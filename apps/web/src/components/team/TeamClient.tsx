"use client";

import React, { useEffect, useState, useCallback } from "react";
import { UserPlus, Trophy, X, CheckCircle2 } from "lucide-react";
import {
  SHIFT_SHORT_LABELS,
  ShiftType,
  UserRole,
  getAvatarInitials,
} from "@/lib/constants";

interface StaffPerf {
  id: string;
  employeeCode: string;
  name: string;
  shift: string;
  avatarColor: string;
  totalAssigned: number;
  completedCount: number;
  onTimeCount: number;
  lateOrOverdueCount: number;
  redoCount: number;
  completionRate: number;
  onTimeRate: number;
  score: number;
}

export function TeamClient({ isAdmin }: { isAdmin: boolean }) {
  const [staffPerf, setStaffPerf] = useState<StaffPerf[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const [employeeCode, setEmployeeCode] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [shift, setShift] = useState<ShiftType>("MORNING");
  const [role, setRole] = useState<UserRole>("STAFF");
  const [password, setPassword] = useState("123456");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/dashboard");
      if (res.ok) {
        const json = await res.json();
        setStaffPerf(json.staffPerformance || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeCode,
          name,
          phone,
          shift,
          password,
          role,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể thêm nhân viên.");
        setSaving(false);
        return;
      }
      setShowAddModal(false);
      setEmployeeCode("");
      setName("");
      setPhone("");
      loadData();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">
            Nhân Sự &amp; Đánh Giá KPI
          </h1>
          <p className="text-sm text-slate-600">
            Theo dõi tỉ lệ hoàn thành đúng deadline và quản lý tài khoản nhân viên cửa hàng
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-green px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-green-dark self-start sm:self-auto"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Thêm nhân viên
          </button>
        )}
      </div>

      {loading && staffPerf.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-40 rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {staffPerf.map((st, idx) => (
            <div
              key={st.id}
              className="rounded-2xl bg-white border border-surface-border p-5 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full overflow-hidden text-sm font-bold text-white"
                    style={{ backgroundColor: st.avatarColor }}
                  >
                    {getAvatarInitials(st.employeeCode, st.name)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="font-heading font-bold text-slate-900 truncate">
                        {st.name}
                      </h2>
                      {idx === 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                          <Trophy className="h-3 w-3" aria-hidden="true" />
                          Top 1
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      {st.employeeCode} •{" "}
                      {SHIFT_SHORT_LABELS[st.shift as ShiftType] || st.shift}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-heading text-2xl font-bold text-brand-green">
                    {st.score}
                  </p>
                  <p className="text-[11px] font-semibold text-slate-400">
                    ĐIỂM KPI
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center">
                <div>
                  <p className="text-xs text-slate-500">Hoàn thành</p>
                  <p className="font-heading font-bold text-slate-900">
                    {st.completedCount}/{st.totalAssigned}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Đúng hạn</p>
                  <p className="font-heading font-bold text-brand-green">
                    {st.onTimeRate}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Trễ / Làm lại</p>
                  <p className="font-heading font-bold text-brand-red">
                    {st.lateOrOverdueCount} / {st.redoCount}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-staff-title"
        >
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
              <h2
                id="add-staff-title"
                className="font-heading text-lg font-bold text-slate-900"
              >
                Thêm nhân viên mới
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Đóng"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAddStaff} className="p-5 space-y-4">
              {error && (
                <p className="text-sm font-semibold text-brand-red">{error}</p>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Mã nhân viên *
                  </label>
                  <input
                    type="text"
                    required
                    value={employeeCode}
                    onChange={(e) =>
                      setEmployeeCode(e.target.value.toUpperCase())
                    }
                    placeholder="NV05"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Ca chính
                  </label>
                  <select
                    value={shift}
                    onChange={(e) => setShift(e.target.value as ShiftType)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  >
                    <option value="MORNING">Ca Sáng</option>
                    <option value="AFTERNOON">Ca Chiều</option>
                    <option value="NIGHT">Ca Đêm</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Họ và tên *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Số điện thoại
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="090..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Vai trò
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                >
                  <option value="STAFF">Nhân viên</option>
                  <option value="MANAGER">Quản lý cửa hàng</option>
                  <option value="ADMIN">Admin (Hệ thống)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Mật khẩu mặc định *
                </label>
                <input
                  type="text"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-green px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-green-dark disabled:opacity-60"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  {saving ? "Đang tạo..." : "Lưu nhân viên"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
