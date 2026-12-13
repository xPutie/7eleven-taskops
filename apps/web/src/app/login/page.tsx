"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, UserCheck, ArrowRight, Store, AlertCircle } from "lucide-react";

const DEMO_ACCOUNTS = [
  { code: "QL01", label: "Quản lý (Minh Quân)", role: "ADMIN" },
  { code: "NV01", label: "Nhân viên Ca Sáng (Lan Anh)", role: "STAFF" },
  { code: "NV02", label: "Nhân viên Ca Sáng (Hoàng Nam)", role: "STAFF" },
  { code: "NV03", label: "Nhân viên Ca Chiều (Thảo Vy)", role: "STAFF" },
];

export default function LoginPage() {
  const router = useRouter();
  const [employeeCode, setEmployeeCode] = useState("QL01");
  const [password, setPassword] = useState("123456");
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
    <div className="min-h-screen flex flex-col justify-center bg-surface-bg px-4 py-8">
      <div className="mx-auto w-full max-w-md bg-white rounded-2xl border border-surface-border shadow-sm overflow-hidden">
        <div className="h-2 w-full seven-eleven-stripe" />

        <div className="p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-green text-white font-heading font-bold text-xl shadow-sm">
              7-11
            </div>
            <div>
              <h1 className="font-heading text-xl font-bold text-slate-900">
                7-Eleven TaskOps
              </h1>
              <p className="text-sm text-slate-500 flex items-center gap-1.5">
                <Store className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                Quản lý ca &amp; báo cáo công việc
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-xl bg-brand-red-light p-3.5 text-sm font-medium text-brand-red border border-red-200"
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
                  className="w-full rounded-xl border border-slate-300 pl-11 pr-4 py-3 text-sm font-medium text-slate-900 focus:border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-green/20"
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
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  required
                  className="w-full rounded-xl border border-slate-300 pl-11 pr-4 py-3 text-sm font-medium text-slate-900 focus:border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-green/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-brand-green px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-brand-green-dark disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2"
            >
              {loading ? "Đang đăng nhập..." : "Đăng nhập vào hệ thống"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-200">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Đăng nhập nhanh (Tài khoản mẫu • MK: 123456)
            </p>
            <div className="grid grid-cols-1 gap-2">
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
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-left text-sm hover:bg-slate-50 hover:border-brand-green/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green"
                >
                  <span className="font-semibold text-slate-800">
                    {acc.label}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-xs font-bold ${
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
