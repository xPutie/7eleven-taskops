"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Lock,
  UserCheck,
  ArrowRight,
  Store,
  AlertCircle,
  Eye,
  EyeOff,
  Camera,
  BellRing,
  CheckCircle2,
  Clock,
  TrendingUp,
} from "lucide-react";

const DEMO_ACCOUNTS = [
  { code: "QL01", label: "Minh Quân", roleLabel: "Quản lý", role: "ADMIN" },
  { code: "NV01", label: "Lan Anh", roleLabel: "Ca Sáng", role: "STAFF" },
  { code: "NV02", label: "Hoàng Nam", roleLabel: "Ca Sáng", role: "STAFF" },
  { code: "NV03", label: "Thảo Vy", roleLabel: "Ca Chiều", role: "STAFF" },
];

export default function LoginPage() {
  const router = useRouter();
  const [employeeCode, setEmployeeCode] = useState("QL01");
  const [password, setPassword] = useState("123456");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const doLogin = async (code: string, pwd: string) => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeCode: code, password: pwd }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Đăng nhập thất bại.");
        setLoading(false);
        return;
      }
      if (data.user?.role === "ADMIN") {
        router.push("/dashboard");
      } else {
        router.push("/my-tasks");
      }
      router.refresh();
    } catch {
      setError("Không thể kết nối máy chủ.");
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    doLogin(employeeCode, password);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-white">
      {/* Left 60% — Brand Storytelling & Live Store Preview (Desktop) */}
      <div className="hidden lg:flex lg:w-[60%] relative flex-col justify-between overflow-hidden bg-gradient-to-br from-[#004D3A] via-[#007054] to-[#008060] p-12 text-white">
        {/* Top 7-Eleven tri-color accent bar */}
        <div className="absolute top-0 inset-x-0 h-2 seven-eleven-stripe" />

        {/* Subtle dot-grid background pattern */}
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.6) 1px, transparent 0)",
            backgroundSize: "24px 24px",
          }}
        />

        {/* Brand Header */}
        <div className="relative z-10 flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-green font-heading font-extrabold text-xl shadow-md">
            7-11
          </div>
          <div>
            <p className="font-heading text-lg font-bold tracking-tight">
              7-Eleven TaskOps
            </p>
            <p className="text-xs text-emerald-100/90 flex items-center gap-1.5">
              <Store className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
              Hệ thống vận hành cửa hàng tiện lợi
            </p>
          </div>
        </div>

        {/* Center Hero + Glassmorphism Live Store Preview Card */}
        <div className="relative z-10 max-w-xl space-y-8 my-auto py-8">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-emerald-50 backdrop-blur-sm border border-white/20">
              <span className="h-2 w-2 rounded-full bg-brand-orange" />
              Quản lý ca làm việc &amp; KPI thời gian thực
            </span>
            <h1 className="font-heading text-4xl xl:text-5xl font-bold leading-tight tracking-tight">
              Vận hành cửa hàng chuẩn xác từng ca làm việc.
            </h1>
            <p className="text-base text-emerald-50/85 leading-relaxed">
              Giao việc nhanh theo ca Sáng, Chiều, Đêm. Nhân viên chụp ảnh báo cáo
              trực tiếp tại quầy và tự động tổng hợp hiệu suất đúng deadline.
            </p>
          </div>

          {/* Floating Glassmorphism Preview Card */}
          <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-100/80">
                  Tổng quan ca sáng hôm nay
                </p>
                <p className="font-heading text-xl font-bold mt-0.5">
                  Tỉ lệ đúng deadline: 94%
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400/20 px-3 py-1.5 text-xs font-bold text-emerald-50 border border-emerald-300/30">
                <TrendingUp className="h-4 w-4" aria-hidden="true" />
                +12% tuần này
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-white/10 p-3 border border-white/10">
                <p className="text-[11px] text-emerald-100/80">Checklist Ca</p>
                <p className="font-heading text-lg font-bold mt-0.5">12 / 14</p>
              </div>
              <div className="rounded-xl bg-white/10 p-3 border border-white/10">
                <p className="text-[11px] text-emerald-100/80">Ảnh đã duyệt</p>
                <p className="font-heading text-lg font-bold mt-0.5 text-amber-300">
                  10 đạt
                </p>
              </div>
              <div className="rounded-xl bg-white/10 p-3 border border-white/10">
                <p className="text-[11px] text-emerald-100/80">Nhắc hạn</p>
                <p className="font-heading text-lg font-bold mt-0.5">
                  Tự động
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Highlights */}
        <div className="relative z-10 flex flex-wrap items-center gap-6 text-xs font-semibold text-emerald-100/90">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-300" aria-hidden="true" />
            Checklist theo ca
          </span>
          <span className="flex items-center gap-2">
            <Camera className="h-4 w-4 text-brand-orange" aria-hidden="true" />
            Chụp ảnh báo cáo tại quầy
          </span>
          <span className="flex items-center gap-2">
            <BellRing className="h-4 w-4 text-amber-300" aria-hidden="true" />
            Nhắc deadline 30p / 15p
          </span>
        </div>
      </div>

      {/* Right 40% — Clean Focused Login Form */}
      <div className="flex-1 lg:w-[40%] flex flex-col justify-center px-5 py-8 sm:px-10 lg:px-12 bg-white relative">
        {/* Mobile-only compact 7-Eleven header */}
        <div className="lg:hidden absolute top-0 inset-x-0 h-1.5 seven-eleven-stripe" />

        <div className="mx-auto w-full max-w-sm space-y-6">
          <div className="flex items-center gap-3 lg:hidden mb-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-green text-white font-heading font-bold text-lg shadow-sm">
              7-11
            </div>
            <div>
              <p className="font-heading font-bold text-slate-900">
                7-Eleven TaskOps
              </p>
              <p className="text-xs text-slate-500">
                Quản lý ca &amp; báo cáo công việc
              </p>
            </div>
          </div>

          <div>
            <h2 className="font-heading text-2xl font-bold text-slate-900">
              Đăng nhập ca làm việc
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Nhập mã nhân viên được cấp để nhận việc và báo cáo tiến độ.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl bg-brand-red-light p-3.5 text-sm font-medium text-brand-red border border-red-200"
            >
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="employeeCode"
                className="block text-sm font-semibold text-slate-700 mb-1.5"
              >
                Mã nhân viên
              </label>
              <div className="relative">
                <UserCheck
                  className="h-5 w-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="employeeCode"
                  type="text"
                  value={employeeCode}
                  onChange={(e) => setEmployeeCode(e.target.value.toUpperCase())}
                  placeholder="Ví dụ: QL01, NV01"
                  required
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pl-11 pr-4 py-3 text-sm font-semibold text-slate-900 focus:bg-white focus:border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-green/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-slate-700 mb-1.5"
              >
                Mật khẩu
              </label>
              <div className="relative">
                <Lock
                  className="h-5 w-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  required
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pl-11 pr-11 py-3 text-sm font-medium text-slate-900 focus:bg-white focus:border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-green/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-brand-green px-4 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-brand-green-dark disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2"
            >
              {loading ? "Đang đăng nhập..." : "Đăng nhập vào hệ thống"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <div className="pt-5 border-t border-slate-200">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
              Đăng nhập nhanh (Mật khẩu: 123456)
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.code}
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setEmployeeCode(acc.code);
                    setPassword("123456");
                    doLogin(acc.code, "123456");
                  }}
                  className="flex flex-col items-start rounded-xl border border-slate-200 px-3 py-2.5 text-left hover:bg-slate-50 hover:border-brand-green/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green"
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                        acc.role === "ADMIN"
                          ? "bg-brand-green-light text-brand-green"
                          : "bg-brand-orange-light text-brand-orange"
                      }`}
                    >
                      {acc.code}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      {acc.roleLabel}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-slate-800 truncate w-full">
                    {acc.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
