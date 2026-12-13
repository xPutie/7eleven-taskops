"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardCheck,
  CheckSquare,
  Users,
  Bell,
  LogOut,
  Store,
} from "lucide-react";
import { FeedbackWidget } from "@/components/feedback/FeedbackWidget";

export interface NavUser {
  id: string;
  employeeCode: string;
  name: string;
  role: string;
  shift: string;
  avatarColor: string;
}

export function AppShell({
  user,
  children,
}: {
  user: NavUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // Register service worker for Web Push PWA
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    let mounted = true;
    const fetchUnread = async () => {
      try {
        const res = await fetch("/api/notifications");
        if (res.ok && mounted) {
          const data = await res.json();
          setUnreadCount(data.unreadCount || 0);
        }
      } catch {
        // Ignore transient network errors
      }
    };

    fetchUnread();
    const timer = setInterval(fetchUnread, 30000);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, [pathname]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const isAdmin = user.role === "ADMIN";

  const navItems = isAdmin
    ? [
        { href: "/dashboard", label: "Tổng quan", icon: LayoutDashboard },
        { href: "/tasks", label: "Công việc", icon: ClipboardCheck },
        { href: "/team", label: "Nhân sự", icon: Users },
        { href: "/notifications", label: "Nhắc việc", icon: Bell },
      ]
    : [
        { href: "/my-tasks", label: "Việc của tôi", icon: CheckSquare },
        { href: "/tasks", label: "Bảng ca", icon: ClipboardCheck },
        { href: "/notifications", label: "Nhắc việc", icon: Bell },
        { href: "/team", label: "Xếp hạng", icon: Users },
      ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-surface-bg">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-white border-r border-surface-border z-30">
        <div className="h-1.5 w-full seven-eleven-stripe" />
        <div className="flex items-center gap-3 px-5 py-4 border-b border-surface-border">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-green text-white font-heading font-bold text-lg shadow-sm">
            7-11
          </div>
          <div className="min-w-0">
            <p className="font-heading font-bold text-slate-900 leading-tight truncate">
              7-Eleven TaskOps
            </p>
            <p className="text-xs text-slate-500 flex items-center gap-1 truncate">
              <Store className="h-3 w-3 text-brand-orange shrink-0" aria-hidden="true" />
              Cửa hàng vận hành
            </p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Menu chính">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green ${
                  active
                    ? "bg-brand-green text-white shadow-sm"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  {item.label}
                </span>
                {item.href === "/notifications" && unreadCount > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                      active
                        ? "bg-white text-brand-green"
                        : "bg-brand-red text-white"
                    }`}
                  >
                    {unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-surface-border p-4">
          <div className="flex items-center gap-3 mb-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white font-heading font-bold text-sm"
              style={{ backgroundColor: user.avatarColor }}
            >
              {user.employeeCode}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900 truncate">
                {user.name}
              </p>
              <p className="text-xs text-slate-500">
                {isAdmin ? "Quản lý cửa hàng" : "Nhân viên"}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-red-50 hover:text-brand-red hover:border-red-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="md:hidden sticky top-0 z-30 bg-white border-b border-surface-border">
        <div className="h-1 w-full seven-eleven-stripe" />
        <div className="flex items-center justify-between px-4 py-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-green text-white font-heading font-bold text-sm">
              7-11
            </div>
            <div className="min-w-0">
              <p className="font-heading font-bold text-sm text-slate-900 truncate">
                {user.name}
              </p>
              <p className="text-xs text-slate-500">
                {user.employeeCode} • {isAdmin ? "Quản lý" : "Nhân viên"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/notifications"
              aria-label="Thông báo nhắc việc"
              className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-red px-1 text-[11px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>
            <button
              onClick={handleLogout}
              aria-label="Đăng xuất"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-red-50 hover:text-brand-red focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green"
            >
              <LogOut className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 md:pl-64 pb-20 md:pb-8">
        <div className="mx-auto max-w-6xl px-4 py-5 md:px-8 md:py-7">
          {children}
        </div>
      </main>

      <FeedbackWidget defaultAuthor={user.name} />

      {/* Mobile Bottom Navigation (<= 4 items, 44x44px+ touch targets) */}
      <nav
        aria-label="Điều hướng di động"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-surface-border px-2 py-1.5"
      >
        <div className="grid grid-cols-4 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex flex-col items-center justify-center min-h-[48px] rounded-xl px-1 py-1 text-[11px] font-semibold transition-colors ${
                  active
                    ? "text-brand-green bg-brand-green-light"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-5 w-5 mb-0.5" aria-hidden="true" />
                <span className="truncate max-w-full">{item.label}</span>
                {item.href === "/notifications" && unreadCount > 0 && (
                  <span className="absolute top-1 right-3 h-2.5 w-2.5 rounded-full bg-brand-red" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
