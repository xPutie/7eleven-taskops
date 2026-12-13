"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserCheck, Lock, Eye, EyeOff, AlertCircle } from "lucide-react";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { isManagementRole } from "@/lib/constants";

export default function LoginPage() {
  const router = useRouter();
  const [employeeCode, setEmployeeCode] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeCode, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Đăng nhập thất bại.");
        setLoading(false);
        return;
      }
      router.push(isManagementRole(data.user?.role) ? "/dashboard" : "/my-tasks");
      router.refresh();
    } catch {
      setError("Không thể kết nối máy chủ.");
      setLoading(false);
    }
  };

  return (
    <AuthSplitLayout
      title="Đăng nhập"
      subtitle="Nhập mã nhân viên hoặc email để bắt đầu ca làm việc"
      heroTitle="7-ELEVEN TASKOPS"
      heroSubtitle="QUẢN LÝ CA • CHỤP ẢNH BÁO CÁO • KPI"
    >
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-2xl bg-brand-red-light p-3 text-xs font-medium text-brand-red border border-red-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <UserCheck
            className="h-4 w-4 text-brand-green absolute left-4 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            id="employeeCode"
            aria-label="Mã nhân viên hoặc Email"
            type="text"
            value={employeeCode}
            onChange={(e) => setEmployeeCode(e.target.value)}
            placeholder="Mã NV, Email hoặc Tên đăng nhập"
            required
            className="w-full rounded-full bg-emerald-50/90 border border-emerald-100 pl-11 pr-4 py-3 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-green/20 transition-colors"
          />
        </div>

        <div className="relative">
          <Lock
            className="h-4 w-4 text-brand-green absolute left-4 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            id="password"
            aria-label="Mật khẩu"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mật khẩu"
            required
            className="w-full rounded-full bg-emerald-50/90 border border-emerald-100 pl-11 pr-11 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-green/20 transition-colors"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            className="absolute right-3 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:text-slate-600"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-brand-green px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-md hover:bg-brand-green-dark disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2"
        >
          {loading ? "Đang xác thực..." : "Đăng nhập"}
        </button>
      </form>

      <p className="text-center text-xs text-slate-500 pt-2">
        Nhân viên mới?{" "}
        <Link
          href="/register"
          className="font-bold text-brand-green hover:underline"
        >
          Đăng ký tài khoản
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
