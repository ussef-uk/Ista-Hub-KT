import { createClient } from "@/lib/supabase/client";

export type NotificationType = "resource" | "event" | "announcement" | "system";

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  link: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface NotificationFilter {
  type?: NotificationType;
  read?: boolean;
}

export const notificationsService = {
  async getUserNotifications(
    userId: string,
    options: { limit?: number; filter?: NotificationFilter } = {}
  ): Promise<Notification[]> {
    const supabase = createClient();
    const { limit = 50, filter } = options;

    let query = supabase
      .from("notifications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (filter?.type) {
      query = query.eq("type", filter.type);
    }

    if (filter?.read !== undefined) {
      query = query.eq("read", filter.read);
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data as Notification[]) || [];
  },

  async getUnreadCount(userId: string): Promise<number> {
    const supabase = createClient();
    const { count, error } = await supabase
      .from("notifications")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("read", false);

    if (error) throw error;
    return count || 0;
  },

  async markAsRead(notificationId: string): Promise<void> {
    const supabase = createClient();
    const { error } = await supabase
      .from("notifications")
      .update({ read: true })
      .eq("id", notificationId);

    if (error) throw error;
  },

  async markAllAsRead(userId: string): Promise<void> {
    const supabase = createClient();
    const { error } = await supabase
      .from("notifications")
      .update({ read: true })
      .eq("user_id", userId)
      .eq("read", false);

    if (error) throw error;
  },
};
