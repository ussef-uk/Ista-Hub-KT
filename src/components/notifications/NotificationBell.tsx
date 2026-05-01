"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, BookOpen, CalendarDays, Info, Settings, Check } from "lucide-react";
import { useNotifications } from "@/hooks/useNotifications";
import { type NotificationType } from "@/lib/services/notifications.service";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const TYPE_CONFIG: Record<
  NotificationType,
  { icon: typeof Bell; bg: string; text: string }
> = {
  resource: {
    icon: BookOpen,
    bg: "bg-[#E0F2FE]",
    text: "text-[#0EA5E9]",
  },
  event: {
    icon: CalendarDays,
    bg: "bg-[#FEF3C7]",
    text: "text-[#D97706]",
  },
  announcement: {
    icon: Info,
    bg: "bg-[#E0E7FF]",
    text: "text-[#6366F1]",
  },
  system: {
    icon: Settings,
    bg: "bg-[#F1F5F9]",
    text: "text-[#64748B]",
  },
};

function getRelativeTime(date: string): string {
  const now = new Date();
  const then = new Date(date);
  const diffMs = now.getTime() - then.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "À l'instant";
  if (diffMins < 60) return `Il y a ${diffMins} min`;
  if (diffHours < 24) return `Il y a ${diffHours}h`;
  if (diffDays === 1) return "Hier";
  return `Il y a ${diffDays} jours`;
}

export function NotificationBell() {
  const router = useRouter();
  const { notifications, unreadCount, markAsRead, markAllAsRead } =
    useNotifications();

  const recentNotifications = notifications.slice(0, 5);

  const handleNotificationClick = (notification: (typeof notifications)[0]) => {
    if (!notification.read) {
      void markAsRead(notification.id);
    }
    if (notification.link) {
      router.push(notification.link);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="relative h-9 w-9 flex items-center justify-center rounded-xl text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors focus:outline-none"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1.5 min-w-[18px] h-[18px] px-1 bg-[#EF4444] text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white animate-in zoom-in duration-200">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-96 bg-white border border-[#E2E8F0] rounded-xl mt-2 shadow-lg text-[#0F172A] p-0 overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC]">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-sm text-[#0F172A]">
              Notifications
            </h3>
            {unreadCount > 0 && (
              <span className="text-[10px] bg-[#E0F2FE] text-[#0284C7] px-2 py-0.5 rounded-full font-bold">
                {unreadCount} non lue{unreadCount > 1 ? "s" : ""}
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                void markAllAsRead();
              }}
              className="text-xs text-[#38BDF8] font-semibold hover:text-[#0EA5E9] transition-colors flex items-center gap-1"
            >
              <Check className="h-3 w-3" />
              Tout lire
            </button>
          )}
        </div>

        {/* Notifications List */}
        <div className="max-h-[360px] overflow-y-auto">
          {recentNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-[#94A3B8]">
              <div className="h-10 w-10 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center mb-3">
                <Bell className="h-5 w-5 text-[#94A3B8]" />
              </div>
              <p className="text-sm font-medium text-[#64748B]">
                Aucune notification
              </p>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                Vous êtes à jour !
              </p>
            </div>
          ) : (
            <div className="flex flex-col">
              {recentNotifications.map((notification) => {
                const config = TYPE_CONFIG[notification.type];
                const Icon = config.icon;
                const isUnread = !notification.read;

                return (
                  <button
                    key={notification.id}
                    onClick={() => handleNotificationClick(notification)}
                    className={`flex items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[#F1F5F9] border-b border-[#F1F5F9] last:border-b-0 relative ${
                      isUnread ? "bg-[#F8FAFC]" : "bg-white"
                    }`}
                  >
                    {/* Icon */}
                    <div
                      className={`h-9 w-9 rounded-lg ${config.bg} flex items-center justify-center shrink-0 mt-0.5`}
                    >
                      <Icon className={`h-4 w-4 ${config.text}`} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={`text-sm leading-snug ${
                            isUnread
                              ? "font-semibold text-[#0F172A]"
                              : "font-medium text-[#475569]"
                          }`}
                        >
                          {notification.title}
                        </p>
                        {isUnread && (
                          <span className="h-2 w-2 bg-[#38BDF8] rounded-full shrink-0 mt-1.5" />
                        )}
                      </div>
                      <p className="text-xs text-[#64748B] mt-0.5 line-clamp-2">
                        {notification.message}
                      </p>
                      <p className="text-[10px] text-[#94A3B8] mt-1 font-medium">
                        {getRelativeTime(notification.created_at)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-[#E2E8F0] px-4 py-2.5 bg-[#F8FAFC]">
          <Link
            href="/dashboard/notifications"
            className="block text-center text-xs text-[#38BDF8] font-semibold hover:text-[#0EA5E9] transition-colors"
          >
            Voir toutes les notifications →
          </Link>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
