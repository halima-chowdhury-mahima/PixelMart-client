
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

interface Notification {
  _id: string;
  title: string;
  message: string;
  type: "product_update" | "order" | "seller" | "system";
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationBell() {
  const { data: session, isPending } = authClient.useSession();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadNotifications = useCallback(async () => {
    if (!session) return;

    try {
      setLoading(true);
      setError("");

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Authentication token unavailable.");
      }

      const response = await fetch(
        `${API_URL}/api/notifications`,
        {
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load notifications.");
      }

      setNotifications(Array.isArray(result.data) ? result.data : []);
      setUnreadCount(Number(result.unreadCount || 0));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
  let cancelled = false;

  const run = async () => {
    if (!session) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    await loadNotifications();
  };

  void run();

  return () => {
    cancelled = true;
  };
}, [session, loadNotifications]);
  const markAllAsRead = async () => {
    try {
      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Authentication required.");
      }

      const response = await fetch(
        `${API_URL}/api/notifications/read-all`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update notifications.");
      }

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true }))
      );
      setUnreadCount(0);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Update failed."
      );
    }
  };

  const markAsRead = async (notification: Notification) => {
    if (notification.isRead) return;

    try {
      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Authentication required.");
      }

      const response = await fetch(
        `${API_URL}/api/notifications/${notification._id}/read`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to mark as read.");
      }

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === notification._id
            ? { ...item, isRead: true }
            : item
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Update failed."
      );
    }
  };

  if (isPending || !session) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((previous) => !previous);
          if (!open) void loadNotifications();
        }}
        className="relative flex h-10 w-10 items-center justify-center border border-[#E8E2D7] transition hover:border-[#A58B65] hover:text-[#A58B65]"
        aria-label="Notifications"
        aria-expanded={open}
      >
        <Bell size={18} />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#A58B65] px-1 text-[9px] text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-14 z-[100] w-[340px] max-w-[90vw] border border-[#E8E2D7] bg-[#F8F6F1] shadow-xl">
          <div className="flex items-center justify-between border-b border-[#E8E2D7] px-5 py-4">
            <div>
              <h3 className="font-serif text-xl">Notifications</h3>
              <p className="mt-1 text-[10px] text-[#898478]">
                {unreadCount} unread notifications
              </p>
            </div>

            <button
              type="button"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
              className="flex items-center gap-1 text-[10px] text-[#A58B65] disabled:opacity-40"
            >
              <CheckCheck size={14} />
              Mark all read
            </button>
          </div>

          <div className="max-h-[380px] overflow-y-auto">
            {loading ? (
              <div className="flex justify-center py-10">
                <Loader2 className="animate-spin text-[#A58B65]" />
              </div>
            ) : error ? (
              <div className="px-5 py-8 text-center">
                <p className="text-xs text-red-600">{error}</p>
                <button
                  onClick={() => void loadNotifications()}
                  className="mt-3 text-xs text-[#A58B65]"
                >
                  Try again
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <Bell
                  size={25}
                  className="mx-auto text-[#A58B65]"
                />
                <p className="mt-3 font-serif text-lg">
                  All caught up.
                </p>
                <p className="mt-1 text-[11px] text-[#898478]">
                  You have no notifications yet.
                </p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`border-b border-[#E8E2D7] px-5 py-4 ${
                    notification.isRead ? "" : "bg-[#EEE7D9]"
                  }`}
                >
                  {notification.link ? (
                    <Link
                      href={notification.link}
                      onClick={() => {
                        void markAsRead(notification);
                        setOpen(false);
                      }}
                      className="block"
                    >
                      <NotificationContent notification={notification} />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void markAsRead(notification)}
                      className="block w-full text-left"
                    >
                      <NotificationContent notification={notification} />
                    </button>
                  )}

                  <p className="mt-2 text-[9px] text-[#898478]">
                    {new Date(notification.createdAt).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function NotificationContent({
  notification,
}: {
  notification: Notification;
}) {
  return (
    <div className="flex items-start gap-3">
      {!notification.isRead && (
        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#A58B65]" />
      )}

      <div>
        <p className="text-xs font-semibold text-[#292821]">
          {notification.title}
        </p>
        <p className="mt-1 text-[11px] leading-5 text-[#77746B]">
          {notification.message}
        </p>
      </div>
    </div>
  );
}
