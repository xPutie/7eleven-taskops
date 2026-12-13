"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Bell,
  BellRing,
  CheckCheck,
  AlertTriangle,
  Clock,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function NotificationsClient() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [pushStatus, setPushStatus] = useState<
    "idle" | "subscribed" | "unsupported" | "denied"
  >("idle");
  const [pushMsg, setPushMsg] = useState("");

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const json = await res.json();
        setNotifications(json.notifications || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();

    if (
      typeof window === "undefined" ||
      !("serviceWorker" in navigator) ||
      !("PushManager" in window)
    ) {
      setPushStatus("unsupported");
      return;
    }

    if (Notification.permission === "denied") {
      setPushStatus("denied");
      return;
    }

    navigator.serviceWorker.ready.then((reg) => {
      reg.pushManager.getSubscription().then((sub) => {
        if (sub) setPushStatus("subscribed");
      });
    });
  }, [loadNotifications]);

  const handleEnablePush = async () => {
    setPushMsg("");
    try {
      const vapidPublic = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!vapidPublic) {
        setPushMsg("Chưa cấu hình VAPID Key trên máy chủ.");
        return;
      }

      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setPushStatus("denied");
        setPushMsg("Bạn đã từ chối quyền thông báo trên trình duyệt.");
        return;
      }

      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublic),
      });

      const res = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sub.toJSON()),
      });

      if (res.ok) {
        setPushStatus("subscribed");
        setPushMsg("Đã bật thông báo đẩy nhắc deadline trên thiết bị này!");
      }
    } catch {
      setPushMsg("Không thể đăng ký Web Push trên trình duyệt hiện tại.");
    }
  };

  const handleMarkAllRead = async () => {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    loadNotifications();
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "OVERDUE":
        return <AlertTriangle className="h-5 w-5 text-brand-red" aria-hidden="true" />;
      case "REMINDER_15M":
      case "REMINDER_30M":
        return <Clock className="h-5 w-5 text-brand-orange" aria-hidden="true" />;
      case "PHOTO_APPROVED":
        return <CheckCircle2 className="h-5 w-5 text-brand-green" aria-hidden="true" />;
      case "PHOTO_REJECTED":
        return <RotateCcw className="h-5 w-5 text-brand-red" aria-hidden="true" />;
      default:
        return <Bell className="h-5 w-5 text-brand-green" aria-hidden="true" />;
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">
            Nhắc Việc &amp; Thông Báo
          </h1>
          <p className="text-sm text-slate-600">
            Cảnh báo tự động trước deadline 30 phút, 15 phút và khi có phản hồi duyệt ảnh
          </p>
        </div>

        <button
          onClick={handleMarkAllRead}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 self-start sm:self-auto"
        >
          <CheckCheck className="h-4 w-4 text-brand-green" aria-hidden="true" />
          Đánh dấu đã đọc tất cả
        </button>
      </div>

      {/* Web Push Opt-in Banner */}
      <div className="rounded-2xl bg-white border border-surface-border p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green-light text-brand-green">
            <BellRing className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-heading font-bold text-slate-900 text-sm sm:text-base">
              Thông báo đẩy trên điện thoại / trình duyệt (Web Push)
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Nhận nhắc nhở ngay cả khi bạn đang đóng tab ứng dụng tại quầy.
            </p>
            {pushMsg && (
              <p className="mt-1 text-xs font-semibold text-brand-green">
                {pushMsg}
              </p>
            )}
          </div>
        </div>

        {pushStatus === "subscribed" ? (
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-brand-green-light px-3.5 py-2 text-xs font-bold text-brand-green shrink-0">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Đã bật Web Push
          </span>
        ) : pushStatus === "unsupported" ? (
          <span className="text-xs font-semibold text-slate-500 shrink-0">
            Trình duyệt không hỗ trợ Push
          </span>
        ) : (
          <button
            onClick={handleEnablePush}
            className="rounded-xl bg-brand-green px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-green-dark shrink-0"
          >
            Bật thông báo đẩy
          </button>
        )}
      </div>

      {/* Notification List */}
      {loading && notifications.length === 0 ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-20 rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="rounded-2xl bg-white border border-surface-border p-8 text-center text-sm text-slate-500">
          Chưa có thông báo nhắc việc nào.
        </div>
      ) : (
        <div className="space-y-2.5">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`rounded-2xl border p-4 flex items-start gap-3.5 transition-colors ${
                n.isRead
                  ? "bg-white border-surface-border"
                  : "bg-emerald-50/40 border-brand-green/30"
              }`}
            >
              <div className="mt-0.5 shrink-0">{getIcon(n.type)}</div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-heading font-bold text-sm text-slate-900">
                    {n.title}
                  </p>
                  {!n.isRead && (
                    <span className="h-2.5 w-2.5 rounded-full bg-brand-green shrink-0" />
                  )}
                </div>
                <p className="text-sm text-slate-600 mt-0.5">{n.message}</p>
                <p className="text-xs text-slate-400 mt-1.5">
                  {new Date(n.createdAt).toLocaleString("vi-VN")}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
