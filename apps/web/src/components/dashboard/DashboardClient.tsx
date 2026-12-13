"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Clock,
  AlertTriangle,
  Camera,
  Trophy,
  RefreshCw,
  Download,
  Medal,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Sparkles,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import * as XLSX from "xlsx";
import { PhotoReviewModal } from "@/components/tasks/PhotoReviewModal";
import {
  SHIFT_SHORT_LABELS,
  ShiftType,
  getAvatarInitials,
} from "@/lib/constants";

interface DashboardData {
  summary: {
    totalTasks: number;
    completedCount: number;
    pendingReviewCount: number;
    overdueCount: number;
    dueSoonCount: number;
    completionRate: number;
    onTimeRate: number;
  };
  trend7Days: {
    date: string;
    onTime: number;
    late: number;
    total: number;
  }[];
  staffPerformance: {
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
  }[];
  pendingReviewTasks: {
    id: string;
    title: string;
    isLate: boolean;
    submittedAt: string | null;
    assignee?: { name: string; employeeCode: string } | null;
    photos: { id: string; imageUrl: string; caption: string | null }[];
  }[];
  overdueTasks: {
    id: string;
    title: string;
    deadline: string;
    assignee?: { name: string; employeeCode: string } | null;
  }[];
}

function CircularProgress({ value }: { value: number }) {
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const offset =
    circumference - (Math.min(100, Math.max(0, value)) / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center shrink-0">
      <svg className="h-14 w-14 -rotate-90" viewBox="0 0 52 52" aria-hidden="true">
        <circle
          cx="26"
          cy="26"
          r={radius}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="5"
        />
        <circle
          cx="26"
          cy="26"
          r={radius}
          fill="none"
          stroke="#008060"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute text-[11px] font-heading font-extrabold text-slate-700">
        {value}%
      </span>
    </div>
  );
}

export function DashboardClient({ isAdmin }: { isAdmin: boolean }) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewingTask, setReviewingTask] = useState<
    DashboardData["pendingReviewTasks"][0] | null
  >(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/dashboard");
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading && !data) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-36 rounded-2xl bg-slate-200" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-32 rounded-2xl bg-slate-200" />
          ))}
        </div>
        <div className="h-72 rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (!data) return null;

  const {
    summary,
    trend7Days,
    staffPerformance,
    pendingReviewTasks,
    overdueTasks,
  } = data;

  const handleExportExcel = () => {
    const rows = staffPerformance.map((st, idx) => ({
      "Hạng": idx + 1,
      "Mã NV": st.employeeCode,
      "Họ và tên": st.name,
      "Ca chính": SHIFT_SHORT_LABELS[st.shift as ShiftType] || st.shift,
      "Tổng việc": st.totalAssigned,
      "Hoàn thành": st.completedCount,
      "Tỉ lệ hoàn thành (%)": st.completionRate,
      "Đúng deadline (%)": st.onTimeRate,
      "Số việc trễ/quá hạn": st.lateOrOverdueCount,
      "Số lần làm lại": st.redoCount,
      "Điểm KPI": st.score,
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    worksheet["!cols"] = [
      { wch: 6 },
      { wch: 16 },
      { wch: 24 },
      { wch: 12 },
      { wch: 12 },
      { wch: 12 },
      { wch: 20 },
      { wch: 18 },
      { wch: 20 },
      { wch: 16 },
      { wch: 12 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "KPI Nhân Viên");
    XLSX.writeFile(
      workbook,
      `7eleven-kpi-${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  };

  return (
    <div className="space-y-6">
      {/* Executive Store Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#022C22] via-[#044736] to-[#00664D] p-5 sm:p-7 text-white shadow-lg">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-400/15 blur-3xl pointer-events-none" />
        <div className="absolute right-32 -bottom-20 h-48 w-48 rounded-full bg-brand-orange/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-200">
              <Sparkles className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
              Trung tâm điều hành 7-Eleven
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Dashboard Hiệu Suất Cửa Hàng
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/85 max-w-xl">
              Theo dõi tỉ lệ hoàn thành đúng deadline, duyệt báo cáo ảnh tại quầy và xếp hạng KPI nhân viên theo thời gian thực.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {isAdmin && (
              <Link
                href="/tasks"
                className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-brand-orange px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-orange-600 shadow-md transition-colors"
              >
                <ClipboardList className="h-4 w-4" aria-hidden="true" />
                Giao việc / Checklist
              </Link>
            )}
            <button
              onClick={handleExportExcel}
              className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2 text-xs sm:text-sm font-bold text-[#022C22] hover:bg-emerald-50 shadow-md transition-colors"
            >
              <Download className="h-4 w-4 text-brand-green" aria-hidden="true" />
              Xuất Excel (.xlsx)
            </button>
            <button
              onClick={loadDashboard}
              aria-label="Làm mới số liệu"
              className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-white/20 backdrop-blur-sm transition-colors"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Làm mới</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bento KPI Summary Cards with Top Accent Strips */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Completion */}
        <div className="relative overflow-hidden rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
          <div className="absolute top-0 inset-x-0 h-1 bg-brand-green" />
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Tiến độ tổng
              </span>
              <p className="font-heading text-3xl font-extrabold text-slate-900 mt-1">
                {summary.completionRate}%
              </p>
              <p className="mt-1 text-xs font-medium text-slate-500">
                <strong className="text-slate-700">{summary.completedCount}</strong>/{summary.totalTasks} công việc
              </p>
            </div>
            <CircularProgress value={summary.completionRate} />
          </div>
        </div>

        {/* Card 2: On-time Rate */}
        <div className="relative overflow-hidden rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
          <div className="absolute top-0 inset-x-0 h-1 bg-emerald-500" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Đúng deadline
            </span>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-green">
              Mục tiêu 90%
            </span>
          </div>
          <p className="font-heading text-3xl font-extrabold text-brand-green mt-1">
            {summary.onTimeRate}%
          </p>
          <div className="mt-3 relative h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-brand-green transition-all"
              style={{ width: `${summary.onTimeRate}%` }}
            />
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-slate-900/50"
              style={{ left: "90%" }}
              title="Mục tiêu 90%"
            />
          </div>
        </div>

        {/* Card 3: Pending Photo Reviews */}
        <div
          className={`relative overflow-hidden rounded-2xl p-5 border shadow-sm hover:shadow-md transition-all flex flex-col justify-between ${
            summary.pendingReviewCount > 0
              ? "bg-gradient-to-br from-orange-50/90 to-white border-brand-orange/30"
              : "bg-white border-slate-200/80"
          }`}
        >
          <div className="absolute top-0 inset-x-0 h-1 bg-brand-orange" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Chờ duyệt ảnh
            </span>
            <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-brand-orange-light text-brand-orange">
              <Camera className="h-4 w-4" aria-hidden="true" />
              {summary.pendingReviewCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-brand-orange animate-ping" />
              )}
            </span>
          </div>
          <p className="font-heading text-3xl font-extrabold text-brand-orange mt-1">
            {summary.pendingReviewCount}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-500">
            {summary.pendingReviewCount > 0
              ? "Cần quản lý kiểm tra ngay"
              : "Đã duyệt sạch báo cáo"}
          </p>
        </div>

        {/* Card 4: Overdue / Due Soon */}
        <div
          className={`relative overflow-hidden rounded-2xl p-5 border shadow-sm hover:shadow-md transition-all flex flex-col justify-between ${
            summary.overdueCount > 0
              ? "bg-gradient-to-br from-red-50/90 to-white border-brand-red/30"
              : "bg-white border-slate-200/80"
          }`}
        >
          <div className="absolute top-0 inset-x-0 h-1 bg-brand-red" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Quá hạn
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-red-light text-brand-red">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="font-heading text-3xl font-extrabold text-brand-red mt-1">
            {summary.overdueCount}
          </p>
          <div className="mt-1 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">
              +{summary.dueSoonCount} việc sắp đến hạn
            </span>
            {summary.overdueCount > 0 && (
              <a
                href="#overdue-section"
                className="font-bold text-brand-red inline-flex items-center gap-0.5 hover:underline"
              >
                Xem <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Pending Photo Reviews + 7-Day Trend BarChart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Pending Photo Review Queue */}
        <section className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex flex-col">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h2 className="font-heading font-bold text-slate-900 flex items-center gap-2 text-base">
              <Camera className="h-5 w-5 text-brand-orange" aria-hidden="true" />
              Duyệt báo cáo ảnh ({pendingReviewTasks.length})
            </h2>
            <Link
              href="/tasks"
              className="text-xs font-bold text-brand-green hover:underline"
            >
              Xem tất cả
            </Link>
          </div>

          <div className="p-4 space-y-3 flex-1 flex flex-col justify-center">
            {pendingReviewTasks.length === 0 ? (
              <div className="rounded-2xl bg-emerald-50/50 border border-emerald-100 p-7 text-center space-y-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-brand-green mx-auto">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <p className="font-heading font-bold text-sm text-slate-900">
                  Mọi báo cáo ảnh đã được xử lý!
                </p>
                <p className="text-xs text-slate-500">
                  Khi nhân viên chụp ảnh nộp việc mới, báo cáo sẽ hiện ngay tại đây.
                </p>
              </div>
            ) : (
              pendingReviewTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3.5 rounded-xl border border-slate-200/90 p-3 hover:border-brand-green/50 hover:bg-slate-50/50 transition-all"
                >
                  {task.photos[0] ? (
                    <img
                      src={task.photos[0].imageUrl}
                      alt={task.title}
                      className="h-16 w-20 rounded-xl object-cover shrink-0 border border-slate-200"
                    />
                  ) : (
                    <div className="h-16 w-20 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                      <Camera className="h-5 w-5 text-slate-400" aria-hidden="true" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {task.title}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {task.assignee?.name} ({task.assignee?.employeeCode})
                    </p>
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-bold ${
                        task.isLate
                          ? "bg-red-50 text-brand-red"
                          : "bg-emerald-50 text-brand-green"
                      }`}
                    >
                      {task.isLate ? "Nộp trễ hạn" : "Đúng hạn"}
                    </span>
                  </div>

                  {isAdmin && (
                    <button
                      onClick={() => setReviewingTask(task)}
                      className="shrink-0 min-h-[40px] rounded-xl bg-brand-green px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-green-dark shadow-sm transition-colors"
                    >
                      Duyệt
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </section>

        {/* 7-Day Trend BarChart */}
        <section className="lg:col-span-7 rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-4">
            <div>
              <h2 className="font-heading font-bold text-slate-900 text-base">
                Xu hướng hoàn thành 7 ngày gần nhất
              </h2>
              <p className="text-xs text-slate-500">
                So sánh số việc hoàn thành đúng hạn và số việc bị trễ hạn theo ngày
              </p>
            </div>
          </div>
          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={trend7Days}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                barGap={4}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#64748B", fontWeight: 600 }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#64748B" }}
                />
                <Tooltip
                  cursor={{ fill: "#F1F5F9" }}
                  contentStyle={{
                    backgroundColor: "#0F172A",
                    border: "none",
                    borderRadius: "12px",
                    color: "#FFFFFF",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                <Bar
                  dataKey="onTime"
                  name="Đúng deadline"
                  fill="#008060"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={32}
                />
                <Bar
                  dataKey="late"
                  name="Trễ / Quá hạn"
                  fill="#EE2526"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Staff KPI Leaderboard */}
      <section className="rounded-2xl bg-white border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div>
            <h2 className="font-heading font-bold text-slate-900 flex items-center gap-2 text-base">
              <Trophy className="h-5 w-5 text-brand-orange" aria-hidden="true" />
              Bảng Xếp Hạng Hiệu Suất Nhân Viên
            </h2>
            <p className="text-xs text-slate-500">
              Đánh giá theo tỉ lệ đúng deadline (60%), hoàn thành (40%) và số lần làm lại
            </p>
          </div>
        </div>

        {/* Mobile Leaderboard Cards (< md) */}
        <div className="md:hidden divide-y divide-slate-100">
          {staffPerformance.map((st, idx) => (
            <div
              key={st.id}
              className="p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                    idx === 0
                      ? "bg-amber-100 text-amber-800"
                      : idx === 1
                      ? "bg-slate-200 text-slate-700"
                      : idx === 2
                      ? "bg-orange-100 text-orange-800"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {idx + 1}
                </span>
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full overflow-hidden text-xs font-bold text-white"
                  style={{ backgroundColor: st.avatarColor }}
                >
                  {getAvatarInitials(st.employeeCode, st.name)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">
                    {st.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {st.completedCount}/{st.totalAssigned} việc •{" "}
                    <span className="font-semibold text-brand-green">
                      {st.onTimeRate}% đúng hạn
                    </span>
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span
                  className={`inline-flex items-center rounded-xl px-2.5 py-1 text-sm font-heading font-extrabold ${
                    st.score >= 85
                      ? "bg-emerald-50 text-brand-green"
                      : st.score >= 65
                      ? "bg-orange-50 text-brand-orange"
                      : "bg-red-50 text-brand-red"
                  }`}
                >
                  {st.score}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Leaderboard Table (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-bold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3.5">Nhân viên</th>
                <th className="px-4 py-3.5">Ca chính</th>
                <th className="px-4 py-3.5">Hoàn thành</th>
                <th className="px-4 py-3.5">Đúng deadline</th>
                <th className="px-4 py-3.5">Trễ / Làm lại</th>
                <th className="px-5 py-3.5 text-right">Điểm KPI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {staffPerformance.map((st, idx) => (
                <tr
                  key={st.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                          idx === 0
                            ? "bg-amber-100 text-amber-800"
                            : idx === 1
                            ? "bg-slate-200 text-slate-700"
                            : idx === 2
                            ? "bg-orange-100 text-orange-800"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {idx < 3 ? (
                          <Medal className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          idx + 1
                        )}
                      </span>
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full overflow-hidden text-xs font-bold text-white"
                        style={{ backgroundColor: st.avatarColor }}
                      >
                        {getAvatarInitials(st.employeeCode, st.name)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{st.name}</p>
                        <p className="text-xs text-slate-500">
                          {st.employeeCode}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-slate-700 font-medium whitespace-nowrap">
                    {SHIFT_SHORT_LABELS[st.shift as ShiftType] || st.shift}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-24 h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-500 to-brand-green rounded-full"
                          style={{ width: `${st.completionRate}%` }}
                        />
                      </div>
                      <span className="font-semibold text-slate-800">
                        {st.completedCount}/{st.totalAssigned}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        st.onTimeRate >= 90
                          ? "bg-emerald-50 text-brand-green"
                          : st.onTimeRate >= 70
                          ? "bg-orange-50 text-brand-orange"
                          : "bg-red-50 text-brand-red"
                      }`}
                    >
                      {st.onTimeRate}%
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                    <span className="font-bold text-brand-red">
                      {st.lateOrOverdueCount} trễ
                    </span>{" "}
                    • {st.redoCount} làm lại
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <span
                      className={`inline-flex items-baseline gap-0.5 rounded-xl px-3 py-1 font-heading text-sm font-extrabold ${
                        st.score >= 85
                          ? "bg-emerald-50 text-brand-green"
                          : st.score >= 65
                          ? "bg-orange-50 text-brand-orange"
                          : "bg-red-50 text-brand-red"
                      }`}
                    >
                      {st.score}
                      <span className="text-[11px] font-medium opacity-70">
                        /100
                      </span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Overdue Alert List */}
      {overdueTasks.length > 0 && (
        <section
          id="overdue-section"
          className="rounded-2xl bg-brand-red-light border border-red-200 p-4 sm:p-5"
        >
          <h2 className="font-heading font-bold text-brand-red flex items-center gap-2 mb-3 text-base">
            <Clock className="h-5 w-5" aria-hidden="true" />
            Công việc đang quá hạn cần xử lý ngay ({overdueTasks.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {overdueTasks.map((ot) => (
              <div
                key={ot.id}
                className="flex items-center justify-between rounded-xl bg-white px-4 py-3 border border-red-200 shadow-sm"
              >
                <div className="min-w-0 pr-3">
                  <p className="text-sm font-bold text-slate-900 truncate">
                    {ot.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    Phụ trách: {ot.assignee?.name || "Chưa giao"} • Hạn:{" "}
                    {new Date(ot.deadline).toLocaleTimeString("vi-VN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <span className="shrink-0 rounded-lg bg-brand-red px-2.5 py-1 text-xs font-bold text-white">
                  Quá hạn
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {reviewingTask && (
        <PhotoReviewModal
          task={reviewingTask}
          onClose={() => setReviewingTask(null)}
          onReviewed={() => {
            setReviewingTask(null);
            loadDashboard();
          }}
        />
      )}
    </div>
  );
}
