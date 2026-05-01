"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import {
  notificationsService,
  type Notification,
  type NotificationFilter,
} from "@/lib/services/notifications.service";

export function useNotifications(filter?: NotificationFilter) {
  const { user } = useAuth();
  const userId = user?.id;

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // ================= FETCH =================
  const fetchNotifications = useCallback(async () => {
    if (!userId) return;

    setLoading(true);

    try {
      const data = await notificationsService.getUserNotifications(userId, {
        limit: 50,
        filter,
      });

      setNotifications(data);
      setUnreadCount(data.filter((n) => !n.read).length);
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    } finally {
      setLoading(false);
    }
  }, [userId, filter]);

  // ================= MARK ONE =================
  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      await notificationsService.markAsRead(notificationId);

      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notificationId ? { ...n, read: true } : n
        )
      );

      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error("Failed to mark as read:", err);
    }
  }, []);

  // ================= MARK ALL =================
  const markAllAsRead = useCallback(async () => {
    if (!userId) return;

    try {
      await notificationsService.markAllAsRead(userId);

      setNotifications((prev) =>
        prev.map((n) => ({ ...n, read: true }))
      );

      setUnreadCount(0);
    } catch (err) {
      console.error("Failed to mark all as read:", err);
    }
  }, [userId]);

  // ================= REALTIME =================
  useEffect(() => {
    if (!userId) return;

    const channelName = `notifications-${userId}`;

    supabase.getChannels().forEach((ch) => {
      if (ch.topic === `realtime:${channelName}`) {
        supabase.removeChannel(ch);
      }
    });

    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const newNotification = payload.new as Notification;

          setNotifications((prev) => {
            if (prev.some((n) => n.id === newNotification.id)) return prev;
            return [newNotification, ...prev];
          });

          setUnreadCount((prev) => prev + 1);
        }
      )
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await fetchNotifications();
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, fetchNotifications]);

  return {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    refetch: fetchNotifications,
  };
}