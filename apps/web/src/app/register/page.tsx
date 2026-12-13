"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  UserCheck,
  Phone,
  Lock,
  Clock,
  AlertCircle,
} from "lucide-react";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";

export default function RegisterPage() {
  const router = useRouter();
  const [employeeCode, setEmployeeCode] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [shift, setShift] = useState("MORNING");
  const [password, setPassword] = useState("");
  const [agree, setAgree] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agree) {
      setError("Vui lòng đồng ý với quy định làm việc của cửa hàng.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeCode,
          name,
          phone,
          shift,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Đăng ký thất bại.");
        setLoading(false);
        return;
      }
      router.push("/my-tasks");
      router.refresh();
    } catch {
      setError("Không thể kết nối máy chủ.");
      setLoading(false);
    }
  };

  return (
    <AuthSplitLayout
      title="Đăng ký"
      subtitle="Tạo tài khoản nhân viên cửa hàng 7-Eleven"
      heroTitle="GIA NHẬP ĐỘI NGŨ"
      heroSubtitle="NHẬN VIỆC NHANH • BÁO CÁO CHỈ 1 CHẠM"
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

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="relative">
          <UserCheck
            className="h-4 w-4 text-brand-green absolute left-4 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            aria-label="Mã nhân viên"
            type="text"
            required
            value={employeeCode}
            onChange={(e) => setEmployeeCode(e.target.value.toUpperCase())}
            placeholder="Mã nhân viên (VD: NV05)"
            className="w-full rounded-full bg-emerald-50/90 border border-emerald-100 pl-11 pr-4 py-2.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-green/20"
          />
        </div>

        <div className="relative">
          <User
            className="h-4 w-4 text-brand-green absolute left-4 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            aria-label="Họ và tên"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Họ và tên"
            className="w-full rounded-full bg-emerald-50/90 border border-emerald-100 pl-11 pr-4 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-green/20"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="relative">
            <Phone
              className="h-3.5 w-3.5 text-brand-green absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              aria-label="Số điện thoại"
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Số ĐT"
              className="w-full rounded-full bg-emerald-50/90 border border-emerald-100 pl-9 pr-3 py-2.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-brand-green focus:outline-none"
            />
          </div>

          <div className="relative">
            <Clock
              className="h-3.5 w-3.5 text-brand-green absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <select
              aria-label="Ca làm việc chính"
              value={shift}
              onChange={(e) => setShift(e.target.value)}
              className="w-full rounded-full bg-emerald-50/90 border border-emerald-100 pl-9 pr-3 py-2.5 text-xs font-semibold text-slate-800 focus:bg-white focus:border-brand-green focus:outline-none"
            >
              <option value="MORNING">Ca Sáng</option>
              <option value="AFTERNOON">Ca Chiều</option>
              <option value="NIGHT">Ca Đêm</option>
            </select>
          </div>
        </div>

        <div className="relative">
          <Lock
            className="h-4 w-4 text-brand-green absolute left-4 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            aria-label="Mật khẩu"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mật khẩu (tối thiểu 6 ký tự)"
            className="w-full rounded-full bg-emerald-50/90 border border-emerald-100 pl-11 pr-4 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-green/20"
          />
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={agree}
            onChange={(e) => setAgree(e.target.checked)}
            className="h-4 w-4 rounded accent-brand-green"
          />
          <span>Tôi đồng ý tuân thủ quy trình vận hành cửa hàng</span>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-brand-green px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-md hover:bg-brand-green-dark disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2"
        >
          {loading ? "Đang tạo tài khoản..." : "Đăng ký"}
        </button>
      </form>

      <p className="text-center text-xs text-slate-500 pt-1">
        Đã có tài khoản?{" "}
        <Link
          href="/login"
          className="font-bold text-brand-green hover:underline"
        >
          Đăng nhập ngay
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
