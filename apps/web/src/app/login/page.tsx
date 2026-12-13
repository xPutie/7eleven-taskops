"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Lock,
  UserCheck,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
  Camera,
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
      {/* Left 60% — Visual Product Showcase (Minimal Text, High Craft) */}
      <div className="hidden lg:flex lg:w-[60%] relative flex-col justify-between overflow-hidden bg-[#005943] p-12 text-white">
        {/* Top 7-Eleven tri-color accent bar */}
        <div className="absolute top-0 inset-x-0 h-1.5 seven-eleven-stripe z-20" />

        {/* Ambient radial glows for depth */}
        <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-emerald-400/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 right-0 h-[28rem] w-[28rem] rounded-full bg-brand-orange/20 blur-3xl pointer-events-none" />

        {/* Subtle grid pattern */}
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.7) 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />

        {/* Brand Mark */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-brand-green font-heading font-extrabold text-lg shadow-md">
            7-11
          </div>
          <span className="font-heading text-lg font-bold tracking-tight text-white">
            7-Eleven TaskOps
          </span>
        </div>

        {/* Center Visual Mockup Composition */}
        <div className="relative z-10 my-auto max-w-xl w-full mx-auto space-y-8">
          <h1 className="font-heading text-3xl xl:text-4xl font-extrabold leading-tight tracking-tight text-white">
            Điều hành ca làm việc
            <span className="block text-emerald-200">chuẩn xác &amp; trực quan.</span>
          </h1>

          {/* Layered UI Cards Showcase */}
          <div className="relative pt-2 pb-10">
            {/* Main Dashboard Card */}
            <div className="rounded-2xl bg-white text-slate-900 p-6 shadow-2xl border border-white/40">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Hiệu suất cửa hàng
                  </p>
                  <p className="font-heading text-2xl font-extrabold text-slate-900 mt-0.5">
                    94% Đúng Deadline
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-brand-green">
                  <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                  +12%
                </span>
              </div>

              {/* Mini Bar Visualization */}
              <div className="grid grid-cols-7 gap-2 items-end h-20 pt-2">
                {[58, 72, 65, 84, 79, 91, 96].map((val, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-1.5 h-full justify-end">
                    <div
                      className={`w-full rounded-t-md ${
                        idx === 6 ? "bg-brand-green" : "bg-emerald-100"
                      }`}
                      style={{ height: `${val}%` }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Overlapping Floating Photo Check-in Card */}
            <div className="absolute -bottom-2 -right-4 w-72 rounded-2xl bg-slate-900/95 backdrop-blur-md text-white p-4 shadow-2xl border border-white/15">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-orange text-white">
                  <Camera className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold truncate">
                    Vệ sinh máy Slurpee
                  </p>
                  <p className="text-[11px] text-slate-300 flex items-center gap-1 mt-0.5">
                    <CheckCircle2 className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                    Ảnh báo cáo đã duyệt
                  </p>
                </div>
                <span className="rounded-lg bg-emerald-500/20 px-2 py-1 text-[10px] font-bold text-emerald-300">
                  Đạt
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Minimal Footer */}
        <p className="relative z-10 text-xs font-medium text-emerald-100/70">
          7-Eleven Store Operations • Checklist, Photo Proof &amp; KPI
        </p>
      </div>

      {/* Right 40% — Clean Focused Login Form */}
      <div className="flex-1 lg:w-[40%] flex flex-col justify-center px-5 py-8 sm:px-10 lg:px-12 bg-white relative">
        <div className="lg:hidden absolute top-0 inset-x-0 h-1.5 seven-eleven-stripe" />

        <div className="mx-auto w-full max-w-sm space-y-6">
          <div className="flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-green text-white font-heading font-bold text-base shadow-sm">
              7-11
            </div>
            <span className="font-heading font-bold text-slate-900">
              7-Eleven TaskOps
            </span>
          </div>

          <div>
            <h2 className="font-heading text-2xl font-extrabold text-slate-900 tracking-tight">
              Đăng nhập
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Sử dụng mã nhân viên của bạn để bắt đầu ca.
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
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Mã nhân viên
              </label>
              <div className="relative">
                <UserCheck
                  className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="employeeCode"
                  type="text"
                  value={employeeCode}
                  onChange={(e) => setEmployeeCode(e.target.value.toUpperCase())}
                  placeholder="QL01, NV01..."
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-3 text-sm font-semibold text-slate-900 focus:bg-white focus:border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-green/20 transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Mật khẩu
              </label>
              <div className="relative">
                <Lock
                  className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-11 py-3 text-sm font-medium text-slate-900 focus:bg-white focus:border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-green/20 transition-colors"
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
              {loading ? "Đang xác thực..." : "Đăng nhập"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <div className="pt-5 border-t border-slate-100">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
              Truy cập nhanh (MK: 123456)
            </p>
            <div className="grid grid-cols-2 gap-2">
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
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5 text-left hover:bg-slate-50 hover:border-brand-green/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 truncate">
                      {acc.label}
                    </p>
                    <p className="text-[10px] font-medium text-slate-400">
                      {acc.roleLabel}
                    </p>
                  </div>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold shrink-0 ${
                      acc.role === "ADMIN"
                        ? "bg-brand-green-light text-brand-green"
                        : "bg-brand-orange-light text-brand-orange"
                    }`}
                  >
                    {acc.code}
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
