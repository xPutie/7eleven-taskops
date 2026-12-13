"use client";

import React, { useEffect, useRef, useState } from "react";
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
  Clock,
  MessageSquareText,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Volume2,
  VolumeX,
} from "lucide-react";
import { FeedbackWidget } from "@/components/feedback/FeedbackWidget";
import { playNotificationChime } from "@/lib/sound";
import {
  isManagementRole,
  ROLE_LABELS,
  UserRole,
  getAvatarInitials,
} from "@/lib/constants";

export interface NavUser {
  id: string;
  employeeCode: string;
  name: string;
  role: string;
  shift: string;
  avatarColor: string;
}

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Tổng quan hiệu suất",
  "/tasks": "Bảng công việc cửa hàng",
  "/my-tasks": "Công việc của tôi",
  "/team": "Nhân sự & Xếp hạng KPI",
  "/notifications": "Nhắc việc & Thông báo",
  "/templates": "Mẫu Checklist theo ca",
  "/feedback": "Góp ý & Review Web",
};

function getCurrentShiftInfo() {
  const h = new Date().getHours();
  if (h >= 6 && h < 14) return { label: "Ca Sáng", range: "06:00 - 14:00" };
  if (h >= 14 && h < 22) return { label: "Ca Chiều", range: "14:00 - 22:00" };
  return { label: "Ca Đêm", range: "22:00 - 06:00" };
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
  const [shiftInfo, setShiftInfo] = useState(() => getCurrentShiftInfo());
  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const prevUnreadRef = useRef<number | null>(null);
  const soundEnabledRef = useRef(true);

  useEffect(() => {
    const savedCollapsed = localStorage.getItem("se_sidebar_collapsed");
    if (savedCollapsed === "true") setCollapsed(true);

    const savedSound = localStorage.getItem("se_sound_enabled");
    if (savedSound === "false") {
      setSoundEnabled(false);
      soundEnabledRef.current = false;
    }
  }, []);

  useEffect(() => {
    setMobileDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    let mounted = true;
    const fetchUnread = async () => {
      try {
        const res = await fetch("/api/notifications");
        if (res.ok && mounted) {
          const data = await res.json();
          const nextCount = Number(data.unreadCount || 0);

          if (
            prevUnreadRef.current !== null &&
            nextCount > prevUnreadRef.current &&
            soundEnabledRef.current
          ) {
            playNotificationChime();
          }
          prevUnreadRef.current = nextCount;
          setUnreadCount(nextCount);
        }
      } catch {
        // Ignore transient network errors
      }
    };

    fetchUnread();
    const timer = setInterval(() => {
      fetchUnread();
      setShiftInfo(getCurrentShiftInfo());
    }, 30000);

    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, [pathname]);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("se_sidebar_collapsed", String(next));
      return next;
    });
  };

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEnabledRef.current = next;
      localStorage.setItem("se_sound_enabled", String(next));
      if (next) {
        playNotificationChime();
      }
      return next;
    });
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const isAdmin = isManagementRole(user.role);
  const roleLabel = ROLE_LABELS[user.role as UserRole] || "Nhân viên";
  const pageTitle = PAGE_TITLES[pathname] || "7-Eleven TaskOps";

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
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F4F7F6] overflow-x-hidden">
      {/* Desktop Deep Emerald Sidebar (Collapsible w-64 <-> w-20) */}
      <aside
        className={`hidden md:flex md:flex-col md:fixed md:inset-y-0 bg-gradient-to-b from-[#022C22] via-[#033A2D] to-[#02241B] text-white z-30 shadow-xl transition-all duration-200 ${
          collapsed ? "md:w-20" : "md:w-64"
        }`}
      >
        <div className="h-1.5 w-full seven-eleven-stripe shrink-0" />

        {/* Brand Header + Collapse Toggle */}
        <div
          className={`flex items-center border-b border-white/10 py-4 ${
            collapsed ? "justify-center px-2" : "justify-between px-4"
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-sm">
              <img
                src="/brand-logo.png"
                alt="7-Eleven"
                className="h-full w-full object-contain"
              />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="font-heading font-bold text-white leading-tight truncate">
                  7-Eleven TaskOps
                </p>
                <p className="text-[11px] text-emerald-200/80 flex items-center gap-1 truncate mt-0.5">
                  <Store
                    className="h-3 w-3 text-brand-orange shrink-0"
                    aria-hidden="true"
                  />
                  Vận hành cửa hàng
                </p>
              </div>
            )}
          </div>

          {!collapsed && (
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label="Thu gọn thanh menu"
              title="Thu gọn thanh menu"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-emerald-200/80 hover:bg-white/10 hover:text-white transition-colors"
            >
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Expand button when collapsed */}
        {collapsed && (
          <div className="flex justify-center pt-3">
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label="Mở rộng thanh menu"
              title="Mở rộng thanh menu"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-emerald-100 hover:bg-white/20 transition-colors"
            >
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Live Shift Pill (expanded only) */}
        {!collapsed && (
          <div className="px-4 pt-4">
            <div className="rounded-xl bg-white/10 border border-white/10 px-3.5 py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-bold text-white">
                  {shiftInfo.label}
                </span>
              </div>
              <span className="text-[11px] font-medium text-emerald-200/80">
                {shiftInfo.range}
              </span>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1.5" aria-label="Menu chính">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={`relative flex items-center rounded-xl py-2.5 text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                  collapsed ? "justify-center px-2" : "justify-between px-3.5"
                } ${
                  active
                    ? "bg-white text-[#022C22] shadow-md"
                    : "text-emerald-100/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-5 w-5 shrink-0 ${
                      active ? "text-brand-green" : "text-emerald-300/80"
                    }`}
                    aria-hidden="true"
                  />
                  {!collapsed && item.label}
                </span>
                {item.href === "/notifications" && unreadCount > 0 && (
                  <span
                    className={`rounded-full font-bold ${
                      collapsed
                        ? "absolute top-1.5 right-2 h-2.5 w-2.5 bg-brand-red text-[0px]"
                        : `px-2 py-0.5 text-xs ${
                            active
                              ? "bg-brand-red text-white"
                              : "bg-brand-orange text-white"
                          }`
                    }`}
                  >
                    {collapsed ? "" : unreadCount}
                  </span>
                )}
              </Link>
            );
          })}

          <Link
            href="/feedback"
            title={collapsed ? "Góp ý Review" : undefined}
            className={`flex items-center rounded-xl py-2.5 text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
              collapsed ? "justify-center px-2" : "gap-3 px-3.5"
            } ${
              pathname === "/feedback"
                ? "bg-white text-[#022C22] shadow-md"
                : "text-emerald-100/70 hover:bg-white/10 hover:text-white"
            }`}
          >
            <MessageSquareText
              className={`h-5 w-5 shrink-0 ${
                pathname === "/feedback"
                  ? "text-brand-green"
                  : "text-emerald-300/70"
              }`}
              aria-hidden="true"
            />
            {!collapsed && "Góp ý Review"}
          </Link>
        </nav>

        {/* User Profile Footer */}
        <div className="border-t border-white/10 p-3 bg-black/15">
          {!collapsed ? (
            <>
              <div className="flex items-center gap-3 mb-3 px-1">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full overflow-hidden text-white font-heading font-bold text-xs ring-2 ring-white/20"
                  style={{ backgroundColor: user.avatarColor }}
                >
                  {getAvatarInitials(user.employeeCode, user.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-white truncate">
                    {user.name}
                  </p>
                  <p className="text-[11px] text-emerald-200/75">
                    {roleLabel}
                  </p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-emerald-100 hover:bg-red-500/20 hover:text-white hover:border-red-400/40 transition-colors"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Đăng xuất
              </button>
            </>
          ) : (
            <button
              onClick={handleLogout}
              title="Đăng xuất"
              aria-label="Đăng xuất"
              className="w-full flex items-center justify-center rounded-xl border border-white/15 bg-white/5 py-2.5 text-emerald-100 hover:bg-red-500/20 hover:text-white transition-colors"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Slide-Out Sidebar Drawer */}
      {mobileDrawerOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative w-72 max-w-[82vw] bg-gradient-to-b from-[#022C22] to-[#02241B] text-white h-full flex flex-col shadow-2xl z-10">
            <div className="h-1.5 w-full seven-eleven-stripe shrink-0" />
            <div className="flex items-center justify-between px-4 py-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white p-1">
                  <img
                    src="/brand-logo.png"
                    alt="7-Eleven"
                    className="h-full w-full object-contain"
                  />
                </div>
                <span className="font-heading font-bold text-white">
                  7-Eleven TaskOps
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Đóng menu"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-emerald-100 hover:bg-white/10"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-semibold ${
                      active
                        ? "bg-white text-[#022C22]"
                        : "text-emerald-100/85 hover:bg-white/10"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                      {item.label}
                    </span>
                    {item.href === "/notifications" && unreadCount > 0 && (
                      <span className="rounded-full bg-brand-red px-2 py-0.5 text-xs font-bold text-white">
                        {unreadCount}
                      </span>
                    )}
                  </Link>
                );
              })}

              <Link
                href="/feedback"
                className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold ${
                  pathname === "/feedback"
                    ? "bg-white text-[#022C22]"
                    : "text-emerald-100/85 hover:bg-white/10"
                }`}
              >
                <MessageSquareText className="h-5 w-5" aria-hidden="true" />
                Góp ý Review
              </Link>
            </nav>

            <div className="p-4 border-t border-white/10">
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm font-bold text-white"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Đăng xuất ({user.employeeCode})
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Mobile Top Bar */}
      <header className="md:hidden sticky top-0 z-30 bg-[#022C22] text-white shadow-md">
        <div className="h-1 w-full seven-eleven-stripe" />
        <div className="flex items-center justify-between px-3 py-2 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Mở menu điều hướng"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <p className="font-heading font-bold text-sm text-white truncate">
                {user.name}
              </p>
              <p className="text-[11px] text-emerald-200/85 truncate">
                {user.employeeCode} • {shiftInfo.label}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={
                soundEnabled ? "Tắt âm thanh thông báo" : "Bật âm thanh thông báo"
              }
              title={soundEnabled ? "Âm thanh thông báo: Bật" : "Âm thanh thông báo: Tắt"}
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors"
            >
              {soundEnabled ? (
                <Volume2 className="h-5 w-5 text-emerald-300" aria-hidden="true" />
              ) : (
                <VolumeX className="h-5 w-5 text-slate-300" aria-hidden="true" />
              )}
            </button>
            <Link
              href="/notifications"
              aria-label="Thông báo nhắc việc"
              className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-red px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Area + Desktop Glass Topbar */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
          collapsed ? "md:pl-20" : "md:pl-64"
        }`}
      >
        <header className="hidden md:flex sticky top-0 z-20 items-center justify-between px-8 py-3.5 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label={collapsed ? "Mở rộng menu" : "Thu gọn menu"}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-green bg-brand-green-light px-2.5 py-1 rounded-lg">
              7-Eleven
            </span>
            <span className="text-sm font-heading font-bold text-slate-800 truncate">
              {pageTitle}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
              <Clock className="h-3.5 w-3.5 text-brand-green" aria-hidden="true" />
              {shiftInfo.label} ({shiftInfo.range})
            </span>

            <button
              type="button"
              onClick={toggleSound}
              aria-label={
                soundEnabled ? "Tắt âm thanh thông báo" : "Bật âm thanh thông báo"
              }
              title={
                soundEnabled
                  ? "Âm thanh thông báo đang bật (bấm để tắt)"
                  : "Âm thanh thông báo đang tắt (bấm để bật & nghe thử)"
              }
              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
                soundEnabled
                  ? "border-emerald-200 bg-emerald-50 text-brand-green hover:bg-emerald-100"
                  : "border-slate-200 bg-white text-slate-400 hover:bg-slate-50"
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <Link
              href="/notifications"
              aria-label="Thông báo"
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-red px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 pb-24 md:pb-10">
          <div className="mx-auto max-w-6xl px-3.5 py-4 sm:px-6 md:px-8 md:py-7">
            {children}
          </div>
        </main>
      </div>

      <FeedbackWidget defaultAuthor={user.name} />

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Điều hướng di động"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1.5 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
      >
        <div className="grid grid-cols-4 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex flex-col items-center justify-center min-h-[48px] rounded-xl px-1 py-1 text-[11px] font-bold transition-colors ${
                  active
                    ? "text-brand-green bg-emerald-50"
                    : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-5 w-5 mb-0.5" aria-hidden="true" />
                <span className="truncate max-w-full">{item.label}</span>
                {item.href === "/notifications" && unreadCount > 0 && (
                  <span className="absolute top-1.5 right-3.5 h-2 w-2 rounded-full bg-brand-red" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
