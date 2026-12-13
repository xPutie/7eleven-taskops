"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  Camera,
  Trophy,
  TrendingUp,
  RefreshCw,
  Download,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { PhotoReviewModal } from "@/components/tasks/PhotoReviewModal";
import { SHIFT_SHORT_LABELS, ShiftType } from "@/lib/constants";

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
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-56 rounded-lg bg-slate-200" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-2xl bg-slate-200" />
          ))}
        </div>
        <div className="h-72 rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (!data) return null;

  const { summary, trend7Days, staffPerformance, pendingReviewTasks, overdueTasks } =
    data;

  const handleExportCsv = () => {
    const headers = [
      "Hạng",
      "Mã NV",
      "Họ và tên",
      "Ca chính",
      "Tổng việc",
      "Hoàn thành",
      "Tỉ lệ hoàn thành (%)",
      "Đúng deadline (%)",
      "Số việc trễ/quá hạn",
      "Số lần làm lại",
      "Điểm KPI",
    ];
    const rows = staffPerformance.map((st, idx) => [
      idx + 1,
      st.employeeCode,
      `"${st.name.replace(/"/g, '""')}"`,
      SHIFT_SHORT_LABELS[st.shift as ShiftType] || st.shift,
      st.totalAssigned,
      st.completedCount,
      st.completionRate,
      st.onTimeRate,
      st.lateOrOverdueCount,
      st.redoCount,
      st.score,
    ]);
    const csvContent =
      "\uFEFF" +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `7eleven-kpi-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">
            Dashboard Hiệu Suất Cửa Hàng
          </h1>
          <p className="text-sm text-slate-600">
            Tổng hợp tiến độ công việc, tỉ lệ đúng deadline và duyệt báo cáo ảnh
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-brand-green/30 bg-brand-green-light px-4 py-2.5 text-sm font-bold text-brand-green hover:bg-emerald-100 shadow-sm"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Xuất CSV KPI
          </button>
          <button
            onClick={loadDashboard}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 shadow-sm"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Làm mới số liệu
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-white p-4 sm:p-5 border border-surface-border shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs sm:text-sm font-semibold text-slate-500">
              Tỉ lệ hoàn thành
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-green-light text-brand-green">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
            {summary.completionRate}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {summary.completedCount}/{summary.totalTasks} công việc
          </p>
        </div>

        <div className="rounded-2xl bg-white p-4 sm:p-5 border border-surface-border shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs sm:text-sm font-semibold text-slate-500">
              Đúng deadline
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="font-heading text-2xl sm:text-3xl font-bold text-brand-green">
            {summary.onTimeRate}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Mục tiêu cửa hàng: &ge; 90%
          </p>
        </div>

        <div className="rounded-2xl bg-white p-4 sm:p-5 border border-surface-border shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs sm:text-sm font-semibold text-slate-500">
              Chờ duyệt ảnh
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-orange-light text-brand-orange">
              <Camera className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="font-heading text-2xl sm:text-3xl font-bold text-brand-orange">
            {summary.pendingReviewCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Báo cáo cần kiểm tra
          </p>
        </div>

        <div className="rounded-2xl bg-white p-4 sm:p-5 border border-surface-border shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs sm:text-sm font-semibold text-slate-500">
              Quá hạn / Sắp trễ
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-red-light text-brand-red">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="font-heading text-2xl sm:text-3xl font-bold text-brand-red">
            {summary.overdueCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            +{summary.dueSoonCount} việc sắp đến hạn (30p)
          </p>
        </div>
      </div>

      {/* Pending Photo Reviews + 7-Day Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Pending Photo Review Queue */}
        <section className="lg:col-span-5 rounded-2xl bg-white border border-surface-border shadow-sm flex flex-col">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h2 className="font-heading font-bold text-slate-900 flex items-center gap-2">
              <Camera className="h-5 w-5 text-brand-orange" aria-hidden="true" />
              Báo cáo ảnh chờ duyệt ({pendingReviewTasks.length})
            </h2>
          </div>

          <div className="p-4 space-y-3 flex-1">
            {pendingReviewTasks.length === 0 ? (
              <div className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
                Hiện không có báo cáo nào đang chờ duyệt.
              </div>
            ) : (
              pendingReviewTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 hover:border-brand-green/50 transition-colors"
                >
                  {task.photos[0] ? (
                    <img
                      src={task.photos[0].imageUrl}
                      alt={task.title}
                      className="h-14 w-14 rounded-lg object-cover shrink-0 border border-slate-200"
                    />
                  ) : (
                    <div className="h-14 w-14 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                      <Camera className="h-5 w-5 text-slate-400" aria-hidden="true" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {task.title}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {task.assignee?.name} ({task.assignee?.employeeCode})
                      {task.isLate && (
                        <span className="ml-1.5 font-semibold text-brand-red">
                          • Trễ hạn
                        </span>
                      )}
                    </p>
                  </div>

                  {isAdmin && (
                    <button
                      onClick={() => setReviewingTask(task)}
                      className="shrink-0 rounded-lg bg-brand-green px-3 py-2 text-xs font-bold text-white hover:bg-brand-green-dark"
                    >
                      Duyệt
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </section>

        {/* 7-Day Trend Chart */}
        <section className="lg:col-span-7 rounded-2xl bg-white border border-surface-border shadow-sm p-5 min-w-0">
          <div className="mb-4">
            <h2 className="font-heading font-bold text-slate-900">
              Xu hướng hoàn thành 7 ngày gần nhất
            </h2>
            <p className="text-xs text-slate-500">
              So sánh số việc hoàn thành đúng hạn và số việc bị trễ hạn
            </p>
          </div>
          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={trend7Days}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="onTimeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#008060" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#008060" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="lateGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EE2526" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#EE2526" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: "#475569" }} />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: "#475569" }}
                />
                <Tooltip />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="onTime"
                  name="Đúng deadline"
                  stroke="#008060"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#onTimeGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="late"
                  name="Trễ / Quá hạn"
                  stroke="#EE2526"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  fillOpacity={1}
                  fill="url(#lateGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Staff KPI Leaderboard */}
      <section className="rounded-2xl bg-white border border-surface-border shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div>
            <h2 className="font-heading font-bold text-slate-900 flex items-center gap-2">
              <Trophy className="h-5 w-5 text-brand-orange" aria-hidden="true" />
              Bảng Xếp Hạng Hiệu Suất Nhân Viên
            </h2>
            <p className="text-xs text-slate-500">
              Đánh giá theo tỉ lệ đúng deadline (60%), tỉ lệ hoàn thành (40%) và số lần làm lại
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3">Nhân viên</th>
                <th className="px-4 py-3">Ca chính</th>
                <th className="px-4 py-3">Hoàn thành</th>
                <th className="px-4 py-3">Đúng deadline</th>
                <th className="px-4 py-3">Trễ / Làm lại</th>
                <th className="px-5 py-3 text-right">Điểm KPI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {staffPerformance.map((st, idx) => (
                <tr key={st.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          idx === 0
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                        style={{ backgroundColor: st.avatarColor }}
                      >
                        {st.employeeCode}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{st.name}</p>
                        <p className="text-xs text-slate-500">{st.employeeCode}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-slate-700 font-medium whitespace-nowrap">
                    {SHIFT_SHORT_LABELS[st.shift as ShiftType] || st.shift}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-brand-green rounded-full"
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
                    <span className="font-semibold text-brand-red">
                      {st.lateOrOverdueCount} trễ
                    </span>{" "}
                    • {st.redoCount} làm lại
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <span className="font-heading text-base font-bold text-slate-900">
                      {st.score}
                    </span>
                    <span className="text-xs text-slate-400">/100</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Overdue Alert List */}
      {overdueTasks.length > 0 && (
        <section className="rounded-2xl bg-brand-red-light border border-red-200 p-5">
          <h2 className="font-heading font-bold text-brand-red flex items-center gap-2 mb-3">
            <Clock className="h-5 w-5" aria-hidden="true" />
            Công việc đang quá hạn cần xử lý ngay ({overdueTasks.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {overdueTasks.map((ot) => (
              <div
                key={ot.id}
                className="flex items-center justify-between rounded-xl bg-white px-4 py-3 border border-red-200"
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
                <span className="shrink-0 rounded-md bg-brand-red px-2 py-1 text-xs font-bold text-white">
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
