"use client";

import { useState } from "react";
import { Bell, BookOpen, CalendarDays, Info, Settings, Check } from "lucide-react";
import { useNotifications } from "@/hooks/useNotifications";
import { type NotificationType } from "@/lib/services/notifications.service";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

const TYPE_TABS: { label: string; value: NotificationType | "all" }[] = [
  { label: "Tous", value: "all" },
  { label: "Ressources", value: "resource" },
  { label: "Événements", value: "event" },
  { label: "Annonces", value: "announcement" },
];

const TYPE_CONFIG: Record<
  NotificationType,
  { icon: typeof Bell; bg: string; text: string; label: string }
> = {
  resource: {
    icon: BookOpen,
    bg: "bg-[#E0F2FE]",
    text: "text-[#0EA5E9]",
    label: "Ressource",
  },
  event: {
    icon: CalendarDays,
    bg: "bg-[#FEF3C7]",
    text: "text-[#D97706]",
    label: "Événement",
  },
  announcement: {
    icon: Info,
    bg: "bg-[#E0E7FF]",
    text: "text-[#6366F1]",
    label: "Annonce",
  },
  system: {
    icon: Settings,
    bg: "bg-[#F1F5F9]",
    text: "text-[#64748B]",
    label: "Système",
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
  if (diffDays < 7) return `Il y a ${diffDays} jours`;
  return then.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
  });
}

export default function NotificationsPage() {
  const [activeTab, setActiveTab] = useState<NotificationType | "all">("all");
  const filter = activeTab === "all" ? undefined : { type: activeTab };
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead } =
    useNotifications(filter);

  return (
    <div className="flex flex-col pb-12 w-full max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0F172A] tracking-tight">
            Notifications
          </h1>
          <p className="text-[#64748B] mt-1 text-sm font-medium">
            {unreadCount > 0
              ? `${unreadCount} notification${unreadCount > 1 ? "s" : ""} non lue${unreadCount > 1 ? "s" : ""}`
              : "Vous êtes à jour !"}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            onClick={() => markAllAsRead()}
            variant="outline"
            className="h-10 px-4 bg-white border-[#E2E8F0] text-[#64748B] rounded-xl hover:bg-[#F8FAFC] hover:text-[#0F172A] font-semibold text-sm shadow-sm"
          >
            <Check className="mr-2 h-4 w-4" />
            Tout marquer comme lu
          </Button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap mb-6">
        {TYPE_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={cn(
              "px-4 h-9 rounded-xl text-xs font-bold border transition-all duration-200",
              activeTab === tab.value
                ? "bg-[#1D4ED8] text-white border-[#1D4ED8] shadow-sm"
                : "bg-white text-[#64748B] border-[#E2E8F0] hover:border-[#1D4ED8] hover:text-[#1E293B]"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState />
      ) : (
        <ScrollArea className="h-[calc(100vh-280px)]">
          <div className="flex flex-col gap-3 pr-4">
            {notifications.map((notification) => {
              const config = TYPE_CONFIG[notification.type];
              const Icon = config.icon;
              const isUnread = !notification.read;

              return (
                <Card
                  key={notification.id}
                  className={cn(
                    "p-4 rounded-xl border transition-all duration-200 hover:shadow-md cursor-pointer group",
                    isUnread
                      ? "bg-[#EFF6FF] border-[#BFDBFE]"
                      : "bg-white border-[#E2E8F0] hover:border-[#1D4ED8]"
                  )}
                  onClick={() => {
                    if (isUnread) markAsRead(notification.id);
                  }}
                >
                  <div className="flex items-start gap-4">
                    {/* Icon */}
                    <div
                      className={cn(
                        "h-10 w-10 rounded-xl flex items-center justify-center shrink-0",
                        config.bg
                      )}
                    >
                      <Icon className={cn("h-5 w-5", config.text)} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span
                              className={cn(
                                "text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md",
                                config.bg,
                                config.text
                              )}
                            >
                              {config.label}
                            </span>
                            {isUnread && (
                              <span className="h-2 w-2 bg-[#1D4ED8] rounded-full" />
                            )}
                          </div>
                          <h3
                            className={cn(
                              "text-sm",
                              isUnread
                                ? "font-bold text-[#0F172A]"
                                : "font-medium text-[#475569]"
                            )}
                          >
                            {notification.title}
                          </h3>
                          <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                            {notification.message}
                          </p>
                          <p className="text-[10px] text-[#94A3B8] mt-2 font-medium">
                            {getRelativeTime(notification.created_at)}
                          </p>
                        </div>

                        {/* Mark as read button */}
                        {isUnread && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 w-8 p-0 rounded-lg text-[#94A3B8] hover:text-[#1D4ED8] hover:bg-[#EFF6FF] opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              markAsRead(notification.id);
                            }}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}

function SkeletonCard() {
  return (
    <Card className="p-4 rounded-xl border border-[#E2E8F0] bg-white">
      <div className="flex items-start gap-4">
        <div className="h-10 w-10 bg-[#F1F5F9] rounded-xl animate-pulse shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-16 bg-[#F1F5F9] rounded animate-pulse" />
          <div className="h-4 w-3/4 bg-[#F1F5F9] rounded animate-pulse" />
          <div className="h-3 w-full bg-[#F1F5F9] rounded animate-pulse" />
          <div className="h-3 w-20 bg-[#F1F5F9] rounded animate-pulse" />
        </div>
      </div>
    </Card>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-[#94A3B8]">
      <div className="h-16 w-16 rounded-2xl bg-[#EFF6FF] border border-[#E2E8F0] flex items-center justify-center mb-5">
        <Bell className="h-8 w-8 text-[#1D4ED8]" />
      </div>
      <p className="text-lg font-bold text-[#64748B] mb-1">
        Aucune notification
      </p>
      <p className="text-sm text-[#94A3B8] max-w-xs text-center">
        Les nouvelles notifications apparaîtront ici automatiquement.
      </p>
    </div>
  );
}
